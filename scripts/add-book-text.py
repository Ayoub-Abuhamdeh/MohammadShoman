"""Add books' OCR text to public/text/books.json: python3 scripts/add-book-text.py pages.json   ({slug: [page 1 text, page 2 text, ...]})
Letters are kept one for one (see src/lib/textSearch.ts), so tashkeel, tatweel and direction marks are taken out here."""
import json, re, sys

FILE = 'public/text/books.json'
STRIP = re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]')
data = json.load(open(FILE, encoding='utf-8'))
new = {s: [' '.join(STRIP.sub('', p).split()) for p in pages] for s, pages in json.load(open(sys.argv[1], encoding='utf-8')).items()}
data['books'] = [b for b in data['books'] if b['s'] not in new] + [{'s': s, 'p': p} for s, p in new.items()]
json.dump(data, open(FILE, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(data['books']), 'books')
