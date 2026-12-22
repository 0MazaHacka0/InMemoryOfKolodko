#!/usr/bin/env python3
"""Обновляет photos/list.js (по содержимому папки photos) и quotes.js (из файла quotes).

Запуск:  python3 update.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
IMAGE_EXT = {'.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif'}

photos = sorted(
    p.name for p in (ROOT / 'photos').iterdir()
    if p.is_file() and p.suffix.lower() in IMAGE_EXT
)
(ROOT / 'photos' / 'list.js').write_text(
    '// Сгенерировано update.py — не редактируйте вручную.\n'
    'window.PHOTOS = ' + json.dumps(['photos/' + n for n in photos], ensure_ascii=False, indent=0) + ';\n',
    encoding='utf-8',
)
print(f'photos/list.js: {len(photos)} фото')

src = (ROOT / 'quotes').read_text(encoding='utf-8').strip()
if src.startswith('{') and src.endswith('}'):
    src = src[1:-1]
quotes = list(dict.fromkeys(json.loads('[' + src + ']')))
(ROOT / 'quotes.js').write_text(
    '// Сгенерировано update.py из файла quotes.\n'
    'window.QUOTES = ' + json.dumps(quotes, ensure_ascii=False, indent=0) + ';\n',
    encoding='utf-8',
)
print(f'quotes.js: {len(quotes)} цитат')
