from dataclasses import asdict, dataclass


@dataclass(frozen=True)
class FieldContext:
    temperature_c: float = 29.0
    weather_summary: str = "cerah berawan"
    weather_source: str = "fallback"
    soil_moisture: str = "lembap"
    soil_condition: str = "gembur"
    growth_stage: str = "vegetatif"
    organic_source: str = "pupuk_kwt"
    prefer_fish_pond_water: bool | None = None


class FertilizerService:
    def recommend(self, vision_result: dict, ctx: FieldContext) -> dict:
        context_used = asdict(ctx)
        label = vision_result["label"]
        adjustments = []
        is_healthy = vision_result.get("is_healthy", False)

        if vision_result["needs_retake"]:
            status = "needs_retake"
            primary_source = "Tunda pilihan pupuk sampai foto tanaman dapat dikenali dengan lebih jelas."
            circular_note = (
                "Setelah kondisi tanaman teridentifikasi, dahulukan kompos matang KWT "
                "dan air kolam lele yang terkelola bila sesuai."
            )
            action_summary = (
                "Ambil ulang foto satu daun dengan cahaya merata dan fokus yang jelas; "
                "jangan menambah pupuk berdasarkan hasil deteksi yang belum meyakinkan."
            )
            adjustments.extend(
                [
                    "Hindari bayangan gelap atau pantulan cahaya berlebih pada daun.",
                    "Dekatkan kamera agar bercak dan tekstur daun terlihat jelas.",
                ]
            )
        elif is_healthy:
            status = "ok"
            primary_source = (
                "Kompos matang dari kotoran ayam atau kambing KWT sebagai sumber utama."
            )
            if ctx.prefer_fish_pond_water is False:
                circular_note = (
                    "Utamakan kompos matang hasil pengolahan KWT; jangan gunakan kotoran ternak segar."
                )
            elif ctx.prefer_fish_pond_water is True:
                circular_note = (
                    "Air kolam lele KWT yang terkelola dapat menjadi pendamping setelah diencerkan; "
                    "hentikan bila berbau menyengat."
                )
            else:
                circular_note = (
                    "Dahulukan sumber internal KWT: kompos kotoran ternak yang matang; "
                    "air kolam lele terkelola dapat menjadi pendamping setelah diencerkan."
                )
            stage = ctx.growth_stage.lower()
            phase = "fase berbunga atau berbuah" if stage in {"generatif", "berbunga", "berbuah"} else "fase tumbuh"
            action_summary = (
                f"Untuk {phase}, berikan kompos matang tipis di sekitar akar. "
                "Gunakan air kolam lele hanya sebagai pendamping yang sudah diencerkan; "
                "hindari pupuk berlebihan."
            )
            adjustments.append("Lanjutkan perawatan sederhana dan cek kembali pada piket rutin berikutnya.")
        else:
            status = "ok"
            primary_source = (
                "Belum perlu pupuk tambahan. Setelah gejala terkendali, gunakan kompos matang "
                "dari kotoran ternak KWT secara bertahap."
            )
            circular_note = (
                "Manfaatkan kompos matang dari ekosistem ayam/kambing KWT, termasuk kolaborasi "
                "Kelompok Tani dan Ternak Waras Barokah; jangan gunakan kotoran segar."
            )
            action_summary = (
                "Tahan pemupukan berlebih saat tanaman sakit atau stres. Pisahkan daun yang "
                "bergejala berat, jaga kebersihan kebun, lalu pulihkan dengan kompos matang "
                "sedikit demi sedikit setelah kondisi membaik."
            )
            adjustments.append("Pantau kembali pada piket rutin; verifikasi lebih cepat bila gejala meluas.")

        soil_condition = ctx.soil_condition.lower()
        soil_moisture = ctx.soil_moisture.lower()
        if (
            ctx.temperature_c >= 33
            or soil_condition in {"kering", "dry"}
            or soil_moisture in {"kering", "dry"}
        ):
            adjustments.append(
                "Jika suhu tinggi atau tanah kering, siram dan beri pupuk pagi atau sore; "
                "hindari terik siang dan jaga kelembapan tanah."
            )
        elif soil_condition in {"lembap", "basah", "wet"} or soil_moisture in {"lembap", "basah", "wet"}:
            adjustments.append("Kurangi penyiraman dan cairan tambahan agar akar tidak tergenang.")
        if soil_condition in {"padat", "keras"}:
            adjustments.append("Gemburkan permukaan tanah secukupnya tanpa mengganggu akar tanaman.")
        if "hujan" in ctx.weather_summary.lower():
            adjustments.append("Tunda pemberian air kolam atau pupuk cair sebelum hujan lebat agar tidak hanyut.")

        label_lower = label.lower()
        horticulture_terms = ("tomato", "tomat", "bell_pepper", "pepper", "cabai", "chili", "terong", "eggplant")
        if any(term in label_lower for term in horticulture_terms):
            adjustments.append(
                "Untuk tanaman kebun seperti tomat, cabai, atau terong, jaga jarak dan sirkulasi "
                "udara bedengan; hindari membasahi daun dan pantau bercak."
            )

        return {
            "status": status,
            "detected_crop_or_leaf": label,
            "confidence": vision_result["confidence"],
            "recommended_fertilizer": {
                "primary_source": primary_source,
                "circular_note": circular_note,
                "action_summary": action_summary,
            },
            "field_adjustments": adjustments,
            "disclaimer": (
                "Rekomendasi awal berbasis deteksi gambar dan kondisi umum tanpa sensor IoT; "
                "bukan pengganti analisis laboratorium tanah atau saran penyuluh. "
                "Verifikasi langsung bila gejala meluas."
            ),
            "context_used": context_used,
        }