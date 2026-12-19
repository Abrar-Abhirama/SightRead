import re


def normalize_text(text: str) -> str:
    lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    cleaned = [re.sub(r"[ \t]+", " ", line).strip() for line in lines]
    joined = "\n".join(cleaned)
    return re.sub(r"\n{3,}", "\n\n", joined).strip()
