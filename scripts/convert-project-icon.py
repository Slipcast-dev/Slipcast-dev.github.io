"""Растеризация ограниченной по размеру публичной иконки репозитория."""
from io import BytesIO
from pathlib import Path
import sys
import warnings

from PIL import Image

MAX_BYTES = 8 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 20_000_000
warnings.simplefilter("error", Image.DecompressionBombWarning)


def convert(destination: Path) -> None:
    """Читаем только растровый формат и записываем собственный PNG без метаданных."""
    data = sys.stdin.buffer.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError("Слишком большой файл иконки")
    with Image.open(BytesIO(data), formats=["PNG", "JPEG", "WEBP", "ICO", "ICNS"]) as source:
        if source.width < 16 or source.height < 16:
            raise ValueError("Слишком маленькая иконка")
        source.load()
        image = source.convert("RGBA")
        image.thumbnail((192, 192), Image.Resampling.LANCZOS)
        image.info.clear()
        image.save(destination, format="PNG", optimize=True)


if __name__ == "__main__":
    convert(Path(sys.argv[1]))
