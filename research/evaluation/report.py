import csv
import json
from collections import defaultdict
from pathlib import Path
from statistics import mean

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

RESULTS_DIR = Path(__file__).resolve().parents[1] / "results"
SUMMARY_FIELDS = [
    "experiment",
    "description",
    "documents",
    "success_rate",
    "mean_cer",
    "median_cer",
    "mean_wer",
    "mean_processing_ms",
]


def load_summaries(results_dir: Path) -> list[dict[str, object]]:
    summaries = []
    for path in sorted(results_dir.glob("E*/summary.json")):
        payload = json.loads(path.read_text(encoding="utf-8"))
        summaries.append(payload["summary"])
    return summaries


def load_rows(results_dir: Path) -> list[dict[str, str]]:
    rows: list[dict[str, str]] = []
    for path in sorted(results_dir.glob("E*/per_image.csv")):
        with path.open(encoding="utf-8") as handle:
            rows.extend(csv.DictReader(handle))
    return rows


def condition_table(rows: list[dict[str, str]]) -> dict[tuple[str, str], dict[str, float]]:
    grouped: dict[tuple[str, str], list[dict[str, str]]] = defaultdict(list)
    for row in rows:
        grouped[(row["experiment"], row["condition"])].append(row)
    table: dict[tuple[str, str], dict[str, float]] = {}
    for key, items in grouped.items():
        table[key] = {
            "documents": float(len(items)),
            "mean_cer": round(mean(float(item["cer"]) for item in items), 4),
            "mean_wer": round(mean(float(item["wer"]) for item in items), 4),
        }
    return table


def write_csv(path: Path, fields: list[str], rows: list[dict[str, object]]) -> None:
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def plot_by_experiment(summaries: list[dict[str, object]], path: Path) -> None:
    labels = [str(item["experiment"]) for item in summaries]
    cer_values = [float(item["mean_cer"]) for item in summaries]
    figure, axis = plt.subplots(figsize=(7, 4))
    axis.bar(labels, cer_values, color="#3b5b92")
    axis.set_ylabel("Mean CER (%)")
    axis.set_title("Rata-rata CER per konfigurasi preprocessing")
    for index, value in enumerate(cer_values):
        axis.text(index, value, f"{value:.1f}", ha="center", va="bottom")
    figure.tight_layout()
    figure.savefig(path, dpi=150)
    plt.close(figure)


def plot_by_condition(
    summaries: list[dict[str, object]],
    table: dict[tuple[str, str], dict[str, float]],
    path: Path,
) -> None:
    conditions = sorted({condition for _, condition in table})
    experiments = [str(item["experiment"]) for item in summaries]
    width = 0.8 / max(len(experiments), 1)
    figure, axis = plt.subplots(figsize=(11, 4.5))
    for offset, experiment in enumerate(experiments):
        values = [
            table.get((experiment, condition), {}).get("mean_cer", 0.0) for condition in conditions
        ]
        positions = [index + offset * width for index in range(len(conditions))]
        axis.bar(positions, values, width=width, label=experiment)
    axis.set_xticks(
        [index + width * (len(experiments) - 1) / 2 for index in range(len(conditions))]
    )
    axis.set_xticklabels(conditions, rotation=20)
    axis.set_ylabel("Mean CER (%)")
    axis.set_title("Rata-rata CER per kondisi gambar")
    axis.legend()
    figure.tight_layout()
    figure.savefig(path, dpi=150)
    plt.close(figure)


def main() -> None:
    summaries = load_summaries(RESULTS_DIR)
    if not summaries:
        raise SystemExit("Belum ada hasil eksperimen di research/results")
    rows = load_rows(RESULTS_DIR)
    table = condition_table(rows)

    write_csv(RESULTS_DIR / "summary.csv", SUMMARY_FIELDS, summaries)

    condition_rows: list[dict[str, object]] = [
        {
            "experiment": experiment,
            "condition": condition,
            "documents": int(values["documents"]),
            "mean_cer": values["mean_cer"],
            "mean_wer": values["mean_wer"],
        }
        for (experiment, condition), values in sorted(table.items())
    ]
    write_csv(
        RESULTS_DIR / "by_condition.csv",
        ["experiment", "condition", "documents", "mean_cer", "mean_wer"],
        condition_rows,
    )

    plot_by_experiment(summaries, RESULTS_DIR / "cer_by_experiment.png")
    plot_by_condition(summaries, table, RESULTS_DIR / "cer_by_condition.png")
    print(f"Ringkasan ditulis untuk {len(summaries)} eksperimen")


if __name__ == "__main__":
    main()
