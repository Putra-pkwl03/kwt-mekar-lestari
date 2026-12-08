import asyncio
from contextlib import asynccontextmanager
from pathlib import Path
from uuid import uuid4

from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.exc import SQLAlchemyError

from app.database import SessionLocal, initialize_database
from app.db_models import PlantAnalysis, SoilProfile
from app.services.cv_service import PlantVisionService
from app.services.fertilizer_service import FieldContext, FertilizerService
from app.services.weather_service import WeatherService
from app.routers.visits import require_admin, router as visits_router

APP_DIR = Path(__file__).resolve().parent
MODEL_DIR = APP_DIR / "models" / "plantdoc_effnet"
UPLOAD_DIR = APP_DIR / "uploads"
MAX_IMAGE_BYTES = 10 * 1024 * 1024
vision_service: PlantVisionService | None = None
fertilizer_service = FertilizerService()
weather_service = WeatherService()


@asynccontextmanager
async def lifespan(_: FastAPI):
	global vision_service
	initialize_database()
	vision_service = PlantVisionService(MODEL_DIR)
	yield
	vision_service = None


app = FastAPI(title="KWT Mekar Lestari API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
	CORSMiddleware,
	allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")
app.include_router(visits_router)


@app.get("/health")
def health_check():
	return {"status": "ok", "database_configured": SessionLocal is not None}


@app.post("/api/v1/plant-check", dependencies=[Depends(require_admin)])
async def plant_check(
	image: UploadFile = File(...),
	policy: str = Form("80%"),
	soil_moisture: str | None = Form(None, max_length=40),
	soil_condition: str | None = Form(None, max_length=40),
	growth_stage: str | None = Form(None, max_length=40),
	plant_phase: str | None = Form(None, max_length=40),
	organic_source: str | None = Form(None, max_length=80),
	temperature_c: float | None = Form(None),
	weather_summary: str | None = Form(None, max_length=500),
	weather_condition: str | None = Form(None, max_length=500),
	prefer_fish_pond_water: bool | None = Form(None),
):
	if vision_service is None:
		raise HTTPException(status_code=503, detail="Model belum siap")
	if SessionLocal is None:
		raise HTTPException(status_code=503, detail="DATABASE_URL belum dikonfigurasi")
	if image.content_type not in {"image/jpeg", "image/png", "image/webp"}:
		raise HTTPException(status_code=415, detail="Format gambar harus JPEG, PNG, atau WebP")

	image_bytes = await image.read(MAX_IMAGE_BYTES + 1)
	if not image_bytes:
		raise HTTPException(status_code=400, detail="File gambar kosong")
	if len(image_bytes) > MAX_IMAGE_BYTES:
		raise HTTPException(status_code=413, detail="Ukuran gambar maksimal 10 MB")

	try:
		prediction = vision_service.predict(image_bytes, policy=policy)
	except ValueError as exc:
		raise HTTPException(status_code=400, detail=str(exc)) from exc
	except Exception as exc:
		raise HTTPException(status_code=422, detail="Gambar tidak dapat diproses") from exc

	try:
		with SessionLocal() as session:
			profile = session.get(SoilProfile, 1) or SoilProfile()
	except SQLAlchemyError as exc:
		raise HTTPException(status_code=503, detail="Gagal membaca profil lahan") from exc

	manual_weather_summary = weather_condition or weather_summary
	weather = {}
	if temperature_c is None or manual_weather_summary is None:
		weather = await asyncio.to_thread(weather_service.get_current)
	context = FieldContext(
		temperature_c=temperature_c if temperature_c is not None else weather["temperature_c"],
		weather_summary=manual_weather_summary or weather["weather_summary"],
		weather_source="manual" if manual_weather_summary or temperature_c is not None else weather["source"],
		soil_moisture=soil_moisture or profile.soil_moisture,
		soil_condition=soil_condition or profile.soil_condition,
		growth_stage=growth_stage or plant_phase or profile.growth_stage,
		organic_source=organic_source or profile.organic_preference,
		prefer_fish_pond_water=prefer_fish_pond_water,
	)
	recommendation = fertilizer_service.recommend(prediction, context)

	extension = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}[image.content_type]
	image_name = f"{uuid4().hex}{extension}"
	image_path = UPLOAD_DIR / image_name
	image_path.write_bytes(image_bytes)
	image_url = f"/uploads/{image_name}"

	try:
		with SessionLocal() as session:
			analysis = PlantAnalysis(
				image_url=image_url,
				detected_label=prediction["label"],
				confidence=prediction["confidence"],
				weather_summary=context.weather_summary,
				fertilizer_recommendation=recommendation,
				notes=(
					f"Fase: {context.growth_stage}; kondisi tanah: {context.soil_condition}; "
					f"kelembapan: {context.soil_moisture}; suhu: {context.temperature_c} C"
				),
			)
			session.add(analysis)
			session.commit()
			session.refresh(analysis)
			analysis_id = analysis.id
	except SQLAlchemyError as exc:
		image_path.unlink(missing_ok=True)
		raise HTTPException(status_code=503, detail="Gagal menyimpan analisis ke database") from exc

	return {
		"id": analysis_id,
		"image_url": image_url,
		"prediction": prediction,
		**recommendation,
	}
