#!/usr/bin/env python3
"""Дополняет публичный каталог переводами RU/EN на локальной CPU-модели Argos.

Ранее заполненные переводы с тем же исходником переиспользуются. Описания
репозиториев обрабатываются только как текст, без исполнения и внешнего API.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Callable

OWNER = "slipcast-dev"
MODEL_VERSION = "1.9"
MAX_TEXT = 2000
MARKER = re.compile(
    r"(?:^|[|;·\n]\s*|\s+(?=\[))(?:\[(ru|en|русский|english)\]\s*:?|\b(ru|en|english)\s*:|русский\s*:)\s*",
    re.IGNORECASE,
)
CYRILLIC = re.compile(r"[А-Яа-яЁё]")
LATIN = re.compile(r"[A-Za-z]")
Translator = Callable[[str, str, str], str]


def valid_text(value: object) -> str | None:
    """Ограничивает объём и исключает управляющие символы из текста."""
    if not isinstance(value, str):
        return None
    value = value.strip()
    if not value or len(value) > MAX_TEXT:
        return None
    if any(ord(char) < 32 and char not in "\n\t\r" for char in value):
        return None
    return value


def public_repo(repo: object) -> bool:
    if not isinstance(repo, dict):
        return False
    owner = repo.get("owner")
    return (
        repo.get("private") is False
        and repo.get("visibility") == "public"
        and isinstance(owner, dict)
        and str(owner.get("login", "")).lower() == OWNER
        and type(repo.get("id")) is int
        and repo["id"] > 0
        and isinstance(repo.get("name"), str)
        and re.fullmatch(r"[A-Za-z0-9_.-]{1,100}", repo["name"]) is not None
        and repo["name"] not in (".", "..")
        and repo["name"].lower() not in (OWNER, f"{OWNER}.github.io")
    )


def parse_explicit(text: str) -> dict[str, str]:
    matches = list(MARKER.finditer(text.strip()))
    if not matches or matches[0].start() != 0:
        return {}
    text = text.strip()
    result: dict[str, str] = {}
    for index, match in enumerate(matches):
        label = (match.group(1) or match.group(2) or "ru").lower()
        lang = "ru" if label in ("ru", "русский") else "en"
        end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
        value = valid_text(text[match.end():end])
        if value is not None:
            result[lang] = value
    return result


def valid_pair(value: object, source: str) -> dict[str, str]:
    if not isinstance(value, dict) or value.get("source") != source:
        return {}
    result = {}
    for lang in ("ru", "en"):
        text = valid_text(value.get(lang))
        if text:
            result[lang] = text
    return result


def source_text(repo: dict) -> str:
    return repo.get("description") if isinstance(repo.get("description"), str) else ""


def base_pair(repo: dict, previous: dict[int, dict]) -> dict[str, str]:
    source = source_text(repo)
    text = valid_text(source)
    if not text:
        name = repo["name"]
        return {"ru": f"Публичный репозиторий {name}.", "en": f"Public repository {name}."}
    # Текущие проверенные переводы приоритетнее прежней опубликованной копии.
    pair = valid_pair(previous.get(repo["id"], {}).get("translations"), source)
    pair.update(valid_pair(repo.get("translations"), source))
    explicit = parse_explicit(text)
    if explicit:
        pair.update(explicit)
    elif not pair:
        # Репозитории этого каталога описаны на русском или английском.
        # Названия библиотек и технологий на латинице не меняют выбор русского.
        lang = "ru" if CYRILLIC.search(text) else "en"
        pair[lang] = text
    return pair


class OfflineTranslator:
    """Загружает только требуемую пару моделей официального каталога Argos."""

    def __init__(self) -> None:
        self.ready: set[tuple[str, str]] = set()
        self.available = None

    def __call__(self, text: str, source: str, target: str) -> str:
        # Импорт отложен до первого запроса: готовые переводы не требуют Argos.
        import argostranslate.package
        import argostranslate.translate

        direction = (source, target)
        if direction not in self.ready:
            installed = argostranslate.package.get_installed_packages()
            if not any((p.from_code, p.to_code) == direction and
                       p.package_version == MODEL_VERSION for p in installed):
                if self.available is None:
                    argostranslate.package.update_package_index()
                    self.available = argostranslate.package.get_available_packages()
                model = next((p for p in self.available
                              if (p.from_code, p.to_code) == direction
                              and p.package_version == MODEL_VERSION), None)
                if model is None:
                    raise RuntimeError("В каталоге Argos отсутствует закреплённая модель")
                argostranslate.package.install_from_path(model.download())
            self.ready.add(direction)
        result = valid_text(argostranslate.translate.translate(text, source, target))
        if not result:
            raise RuntimeError("Переводчик вернул пустой или некорректный результат")
        # Случай неизменённого исходника с осмысленным текстом требует повторной
        # попытки при следующей сборке, а не кеширования неправильного языка.
        if result == text and (CYRILLIC.search(text) if source == "ru" else LATIN.search(text)):
            raise RuntimeError("Переводчик вернул исходный текст")
        return result


def enrich(catalog: dict, previous: dict[int, dict], translator: Translator) -> tuple[int, int]:
    translated = 0
    failed = 0
    unavailable: set[tuple[str, str]] = set()
    for repo in catalog["repos"]:
        if not public_repo(repo):
            continue
        pair = base_pair(repo, previous)
        if len(pair) == 1:
            source = next(iter(pair))
            target = "en" if source == "ru" else "ru"
            direction = (source, target)
            try:
                if direction in unavailable:
                    raise RuntimeError("направление перевода недоступно в этой сборке")
                result = valid_text(translator(pair[source], source, target))
                if result is None:
                    raise RuntimeError("пустой ответ переводчика")
                pair[target] = result
                translated += 1
            except Exception as error:
                # Не кешируем непереведённый текст под другим языком.
                # Ошибки импорта/сети не срывают штатную публикацию сайта.
                unavailable.add(direction)
                failed += 1
                print(f"WARNING: не удалось перевести репозиторий {repo['id']} "
                      f"{source}->{target} ({type(error).__name__})", file=sys.stderr)
        repo["translations"] = {"source": source_text(repo), **pair}
    return translated, failed


def load_catalog(path: Path) -> dict:
    result = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(result, dict) or not isinstance(result.get("repos"), list):
        raise ValueError(f"Некорректный каталог: {path}")
    return result


def load_previous(path: Path | None) -> dict[int, dict]:
    if path is None:
        return {}
    try:
        return {repo["id"]: repo for repo in load_catalog(path)["repos"] if public_repo(repo)}
    except (OSError, ValueError):
        print("WARNING: прежний каталог недоступен, перевод будет создан заново", file=sys.stderr)
        return {}


def smoke_test() -> None:
    translator = OfflineTranslator()
    russian = translator("A local application for editing documents.", "en", "ru")
    english = translator("Приложение для резервного копирования файлов.", "ru", "en")
    if not CYRILLIC.search(russian) or not LATIN.search(english) or CYRILLIC.search(english):
        raise RuntimeError("Проверка языков перевода не пройдена")
    print("PASS: локальный перевод EN→RU и RU→EN")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("catalog", type=Path, nargs="?")
    parser.add_argument("previous", type=Path, nargs="?")
    parser.add_argument("--needs-translation", action="store_true")
    parser.add_argument("--smoke-test", action="store_true")
    args = parser.parse_args()
    if args.smoke_test:
        smoke_test()
        return
    if args.catalog is None:
        parser.error("укажите JSON-каталог")
    catalog = load_catalog(args.catalog)
    previous = load_previous(args.previous)
    if args.needs_translation:
        needed = any(public_repo(repo) and len(base_pair(repo, previous)) < 2
                     for repo in catalog["repos"])
        print("yes" if needed else "no")
        return
    translated, failed = enrich(catalog, previous, OfflineTranslator())
    temp = args.catalog.with_suffix(".translations.tmp")
    temp.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(args.catalog)
    print(f"Переводы: {translated} новых, {failed} отложено")


if __name__ == "__main__":
    main()
