# KWT Mekar Lestari API

Backend FastAPI untuk inferensi ensemble PlantDoc EfficientNet-B0 dan rekomendasi pupuk berbasis aturan.

## Menjalankan

Gunakan Python 3.10 atau lebih baru. Buat database PostgreSQL `kwt_mekar_lestari`, salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL` dengan kredensial lokal. Dari root repository, jalankan di PowerShell:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Dokumentasi interaktif tersedia di `http://127.0.0.1:8000/docs`. Tabel `plant_analyses` dan `soil_profiles` dibuat otomatis saat aplikasi mulai. Profil default hanya ditambahkan jika tabel belum memiliki profil; override request tidak mengubah profil tersimpan. Gambar yang berhasil dianalisis disimpan di `app/uploads` dan tersedia melalui `/uploads/<nama-file>`.

Endpoint `POST /api/v1/plant-check` menerima `image` (JPEG/PNG/WebP), `policy` (`70%`, `80%`, atau `90%`), serta override opsional `temperature_c`, `weather_summary` atau `weather_condition`, `soil_moisture`, `soil_condition`, `growth_stage` (atau `plant_phase`), `organic_source`, dan `prefer_fish_pond_water` sebagai multipart form. Suhu dan kondisi cuaca yang tidak dioverride diambil dari Open-Meteo untuk Nogotirto, Gamping, Sleman, dengan cache 20 menit dan fallback 29 C/cerah berawan jika API tidak tersedia. Profil default lahan memakai tanah lembap dan gembur, fase vegetatif, serta preferensi pupuk KWT.

Respons rekomendasi menempatkan `status`, `detected_crop_or_leaf`, `confidence`, `recommended_fertilizer`, `field_adjustments`, dan `disclaimer` di tingkat atas. Aturan mendahulukan kompos matang dan pemanfaatan air kolam lele KWT secara aman; rekomendasi pupuk luar tidak dipaksakan.

## Pengajuan Kunjungan

POST `/api/v1/visits` menerima JSON berisi `visitor_name`, `institution`, `visit_type` (`education`, `institution`, atau `general`), `participant_count`, `phone`, `preferred_date` (`YYYY-MM-DD`), dan `preferred_slot` (`morning`/`afternoon`, atau `pagi`/`siang`). Pengajuan selalu berstatus `pending`; scheduler memberi `booking_code`, `queue_order`, `priority_score`, `recommended_date`, `recommended_slot`, dan catatan benturan. Slot rekomendasi tidak mengunci jadwal sampai admin menyetujui.

Kapasitas default adalah maksimal 2 rombongan per hari, 1 rombongan per sesi, 40 peserta per sesi, dengan pencarian slot 30 hari. Sesuaikan `KWT_VISIT_MAX_PER_DAY`, `KWT_VISIT_MAX_PER_SLOT`, `KWT_VISIT_MAX_PARTICIPANTS_PER_SLOT`, dan `KWT_VISIT_SEARCH_DAYS` di `.env` dengan kapasitas nyata KWT. Nilai ini adalah batas operasional awal, bukan hasil pengukuran lahan.

`GET /api/v1/visits/availability` menampilkan sesi tersedia. Admin memakai `GET /api/v1/visits`, `PATCH /api/v1/visits/{id}/decision` dengan `decision: approve | postpone | reject`, serta `POST` dan `DELETE /api/v1/visit-blocks` untuk mengelola piket/libur/kegiatan internal. Semua endpoint admin memerlukan header `X-Admin-Token` yang cocok dengan `ADMIN_API_TOKEN`. Keputusan approve memeriksa ulang kapasitas dan blokir.

Webhook perintah awal tersedia di `POST /api/v1/webhooks/whatsapp`. Kirim `message` seperti `YA KWT-014`, `TUNDA 14`, atau `TOLAK KWT-014` dengan header `X-Webhook-Token` yang cocok dengan `WHATSAPP_WEBHOOK_TOKEN`. Ini hanya parser perintah dan endpoint penerima; pengiriman pesan Fonnte dan LLM belum diaktifkan.

Model saat ini memakai kelas yang tercantum di `app/models/plantdoc_effnet/config.json`. Labelnya mencakup beberapa tanaman seperti tomat, apel, dan anggur, tetapi belum mencakup cabai atau terong. Rekomendasi pupuk adalah aturan awal, bukan diagnosis agronomi.