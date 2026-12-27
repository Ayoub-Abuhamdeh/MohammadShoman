#!/usr/bin/env bash
# Keeps the books in the "books" release of this repository: a permanent copy that does not depend on Drive.
# Adds what is missing. Never replaces or deletes a PDF that is already there.
set -euo pipefail
gh release view books >/dev/null 2>&1 || gh release create books --latest=false --title "كتب الشيخ محمد شومان الرملي" \
  --notes "نسخة احتياطية دائمة من ملفات الكتب. الموقع يقرأ منها. لا تحذفها. لتنزيل كل الكتب دفعة واحدة بأسمائها: all-books.zip"

gh release view books --json assets --jq '.assets[].name' > /tmp/have.txt
for f in .pdf-cache/1*.pdf; do
  grep -qx "$(basename "$f")" /tmp/have.txt || gh release upload books "$f"
done

# one file with every book under its Arabic title, for keeping at home
node scripts/book-names.mjs > /tmp/names.json
python3 - <<'PY'
import json, os, zipfile
names = json.load(open('/tmp/names.json'))
used = set()
with zipfile.ZipFile('/tmp/all-books.zip', 'w', zipfile.ZIP_STORED) as z:
    for f in sorted(os.listdir('.pdf-cache')):
        if not f.endswith('.pdf'): continue
        name = names.get(f[:-4], f[:-4])
        while name in used: name += ' (2)'
        used.add(name)
        z.write('.pdf-cache/' + f, name + '.pdf')
print(len(used), 'books in the zip')
PY
gh release upload books /tmp/all-books.zip /tmp/names.json --clobber
