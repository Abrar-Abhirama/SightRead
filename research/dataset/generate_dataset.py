import argparse
import csv
import random
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SEED = 20261219
FONT_PATH = "/System/Library/Fonts/Supplemental/Arial.ttf"
PAPER_COLOR = 250
INK_COLOR = 15
MARGIN = 70

MEDICINE_NAMES = [
    "PARAVEX",
    "KALMINOR",
    "DEMOFEN",
    "LUMIDOL",
    "SANOTRIN",
    "NEVRAMIN",
    "RELAKTA",
    "TUSINEX",
]
GENERIC_NAMES = [
    "Paracetamol",
    "Amoxicillin",
    "Ibuprofen",
    "Cetirizine",
    "Vitamin C",
    "Dexamethasone",
]
CITIES = ["Jakarta", "Bandung", "Surabaya", "Medan", "Yogyakarta", "Makassar"]
MONTHS = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
]
LETTER_SENTENCES = [
    "Dengan hormat, bersama surat ini kami sampaikan jadwal kegiatan bulanan.",
    "Mohon kehadiran seluruh anggota pada hari yang telah ditentukan.",
    "Apabila terdapat pertanyaan, silakan menghubungi sekretariat kami.",
    "Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.",
    "Pelaksanaan kegiatan mengikuti ketentuan yang berlaku di lingkungan kami.",
]
BROCHURE_SENTENCES = [
    "Periksakan kesehatan Anda secara rutin.",
    "Jaga pola makan seimbang dan cukup istirahat.",
    "Cuci tangan dengan sabun sebelum makan.",
    "Konsultasikan keluhan Anda kepada tenaga kesehatan.",
    "Layanan tersedia setiap hari kerja.",
]


@dataclass(frozen=True)
class Condition:
    name: str
    font_size: int
    rotation: float
    brightness_low: float
    contrast_low: int
    noise_sigma: float
    blur_radius: float


CONDITIONS = [
    Condition("normal", 46, 0.0, 1.0, 255, 0.0, 0.0),
    Condition("low_light", 46, 0.0, 0.55, 255, 0.0, 0.0),
    Condition("small_text", 26, 0.0, 1.0, 255, 0.0, 0.0),
    Condition("large_text", 74, 0.0, 1.0, 255, 0.0, 0.0),
    Condition("rotated", 46, 7.0, 1.0, 255, 0.0, 0.0),
    Condition("noisy", 46, 0.0, 1.0, 255, 28.0, 0.0),
    Condition("blurred", 46, 0.0, 1.0, 255, 0.0, 2.2),
    Condition("low_contrast", 46, 0.0, 1.0, 150, 0.0, 0.0),
    Condition("mixed", 40, -5.0, 0.7, 200, 18.0, 1.2),
]

CATEGORIES = ["kemasan_obat", "resep", "brosur", "dokumen"]


def _date(rng: random.Random) -> str:
    return f"{rng.randint(1, 28)} {rng.choice(MONTHS)} 2026"


def build_lines(category: str, rng: random.Random) -> list[str]:
    if category == "kemasan_obat":
        name = rng.choice(MEDICINE_NAMES)
        generic = rng.choice(GENERIC_NAMES)
        dose = rng.choice([100, 250, 500])
        return [
            f"{name} {dose} MG",
            f"Komposisi: {generic} {dose} mg",
            f"Aturan pakai: {rng.randint(1, 3)} x sehari {rng.randint(1, 2)} tablet",
            "Simpan di suhu ruang, jauhkan dari anak",
            f"Isi {rng.choice([10, 16, 20])} tablet",
            f"No. Reg. DKL{rng.randint(1000000, 9999999)}A1",
        ]
    if category == "resep":
        name = rng.choice(MEDICINE_NAMES)
        dose = rng.choice([100, 250, 500])
        return [
            "RESEP DOKTER (CONTOH)",
            f"R/ {name} {dose} mg No. {rng.choice([6, 10, 12])}",
            f"S 3 dd tab {rng.choice(['I', 'II'])}",
            f"Pasien: Contoh {rng.choice(['A', 'B', 'C'])}",
            f"Tanggal: {_date(rng)}",
        ]
    if category == "brosur":
        return [
            f"Layanan Kesehatan {rng.choice(CITIES)}",
            f"Jadwal buka: {rng.choice(['07.00', '08.00'])} - {rng.choice(['16.00', '20.00'])}",
            f"Hubungi: 0800-{rng.randint(100, 999)}-{rng.randint(1000, 9999)}",
            rng.choice(BROCHURE_SENTENCES),
            rng.choice(BROCHURE_SENTENCES),
        ]
    return [
        f"Surat Pemberitahuan Nomor {rng.randint(1, 99)}/SP/2026",
        rng.choice(LETTER_SENTENCES),
        rng.choice(LETTER_SENTENCES),
        f"{rng.choice(CITIES)}, {_date(rng)}",
    ]


def render_document(lines: list[str], condition: Condition, font_dir: Path) -> Image.Image:
    font = ImageFont.truetype(str(font_dir), condition.font_size)
    line_height = int(condition.font_size * 1.55)
    text_width = max(int(font.getlength(line)) for line in lines)
    width = max(1000, text_width + 2 * MARGIN)
    height = line_height * len(lines) + 2 * MARGIN

    canvas = Image.new("L", (width, height), PAPER_COLOR)
    draw = ImageDraw.Draw(canvas)
    for index, line in enumerate(lines):
        draw.text((MARGIN, MARGIN + index * line_height), line, fill=INK_COLOR, font=font)

    if condition.rotation:
        canvas = canvas.rotate(
            condition.rotation,
            resample=Image.Resampling.BICUBIC,
            fillcolor=PAPER_COLOR,
            expand=True,
        )

    if condition.blur_radius:
        canvas = canvas.filter(ImageFilter.GaussianBlur(condition.blur_radius))

    pixels = np.asarray(canvas, dtype=np.float32)
    if condition.contrast_low < 255:
        low = float(condition.contrast_low)
        pixels = low + (pixels / 255.0) * (255.0 - low)

    if condition.brightness_low < 1.0:
        rows = np.linspace(condition.brightness_low, 1.0, pixels.shape[1], dtype=np.float32)
        pixels = pixels * rows[np.newaxis, :]

    if condition.noise_sigma:
        generator = np.random.default_rng(SEED)
        pixels = pixels + generator.normal(0.0, condition.noise_sigma, pixels.shape)

    return Image.fromarray(np.clip(pixels, 0, 255).astype(np.uint8), mode="L").convert("RGB")


def generate(
    output_dir: Path, ground_truth_dir: Path, font_dir: Path, count: int
) -> list[dict[str, str]]:
    output_dir.mkdir(parents=True, exist_ok=True)
    ground_truth_dir.mkdir(parents=True, exist_ok=True)
    rng = random.Random(SEED)
    manifest: list[dict[str, str]] = []

    for index in range(count):
        category = CATEGORIES[index % len(CATEGORIES)]
        condition = CONDITIONS[(index // len(CATEGORIES)) % len(CONDITIONS)]
        identifier = f"doc_{index + 1:03d}"

        lines = build_lines(category, rng)
        image = render_document(lines, condition, font_dir)
        image.save(output_dir / f"{identifier}.png", format="PNG")
        (ground_truth_dir / f"{identifier}.txt").write_text(
            "\n".join(lines) + "\n", encoding="utf-8"
        )

        manifest.append(
            {
                "id": identifier,
                "category": category,
                "condition": condition.name,
                "font_size": str(condition.font_size),
                "rotation_deg": str(condition.rotation),
                "width": str(image.width),
                "height": str(image.height),
            }
        )

    with (output_dir / "manifest.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(manifest[0].keys()))
        writer.writeheader()
        writer.writerows(manifest)
    return manifest


def main() -> None:
    root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(description="Generate the synthetic SightRead OCR dataset.")
    parser.add_argument("--count", type=int, default=60)
    parser.add_argument("--images", type=Path, default=root / "research" / "dataset")
    parser.add_argument("--ground-truth", type=Path, default=root / "research" / "ground_truth")
    parser.add_argument("--font", type=Path, default=Path(FONT_PATH))
    arguments = parser.parse_args()

    manifest = generate(arguments.images, arguments.ground_truth, arguments.font, arguments.count)
    print(f"Generated {len(manifest)} documents")


if __name__ == "__main__":
    main()
