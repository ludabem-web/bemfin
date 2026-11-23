#!/usr/bin/env bash
# Выкладывает лендинг на https://bemfin.ru.
# Берёт то, что лежит на GitHub в ветке main (origin/main), — рабочую папку не трогает.
# Публикуются только файлы сайта (html/css/js/картинки/шрифты): .md-заметки и папка deploy/ не попадают.
# Использование: deploy/deploy.sh   (из любой папки)
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
HOST="claude@62.76.72.167"
KEY="$HOME/.ssh/bemfin_ed25519"
WEBROOT="/srv/www/bemfin.ru"
REF="origin/main"

git -C "$REPO_DIR" fetch -q origin main
REV=$(git -C "$REPO_DIR" rev-parse --short "$REF")

# Предупредить, если есть локальные коммиты, которые ещё не отправлены на GitHub
AHEAD=$(git -C "$REPO_DIR" rev-list --count "$REF"..main 2>/dev/null || echo 0)
[ "$AHEAD" = 0 ] || echo "Внимание: $AHEAD локальных коммитов не отправлены на GitHub (git push) — они НЕ попадут на сайт"

mapfile -t FILES < <(git -C "$REPO_DIR" ls-tree -r --name-only "$REF" \
  | grep -v '^deploy/' \
  | grep -iE '\.(html|css|js|webp|jpe?g|png|gif|svg|ico|woff2?|txt|xml|webmanifest)$')
[[ " ${FILES[*]} " == *" index.html "* ]] || { echo "index.html не найден в $REF — отмена"; exit 1; }
echo "Выкладываю $REV: ${#FILES[@]} файлов"

# Заливаем во временный каталог и подменяем разом — посетитель не увидит полуобновлённый сайт
git -C "$REPO_DIR" archive --format=tar "$REF" -- "${FILES[@]}" | gzip | \
ssh -i "$KEY" -o BatchMode=yes "$HOST" "set -e
NEW=\$(mktemp -d /srv/www/.bemfin.ru.new.XXXX)
tar -xzf - -C \"\$NEW\"
echo $REV > \"\$NEW/.release\"
chmod -R a+rX \"\$NEW\"; chmod 755 \"\$NEW\"
OLD=/srv/www/.bemfin.ru.old
rm -rf \"\$OLD\"
mv $WEBROOT \"\$OLD\"
mv \"\$NEW\" $WEBROOT
rm -rf \"\$OLD\""

# Проверяем именно наш сервер, не завися от DNS-кэша на этом компьютере
code=$(curl -s -o /dev/null -w '%{http_code}' --resolve bemfin.ru:443:62.76.72.167 https://bemfin.ru/ || true)
echo "https://bemfin.ru → HTTP $code (версия $REV)"
[ "$code" = 200 ]
