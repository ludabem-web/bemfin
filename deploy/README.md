# Публикация лендинга на bemfin.ru

Сайт живёт на собственном сервере `62.76.72.167` (Nginx), а не на Netlify или другом хостинге.

## Как обновить сайт
1. Внести изменения и отправить их на GitHub в ветку `main` (`git push`).
2. Запустить `make deploy` — сначала `make check`, потом `deploy/deploy.sh`. Если проверки красные, выкладки не будет.

Скрипт берёт версию из GitHub (`origin/main`) и выкладывает на сервер только файлы сайта: `.html`, `.css`, `.js`, картинки и шрифты. Заметки `.md` и папка `deploy/` на сайт не попадают. Старая версия подменяется новой разом. Какая версия сейчас на сайте, записано на сервере в `/srv/www/bemfin.ru/.release`.

## Где что
- **Сервер:** файлы сайта лежат в `/srv/www/bemfin.ru`, их отдаёт Nginx на хосте, HTTPS от Let's Encrypt.
- **`deploy/nginx-bemfin.ru.conf`:** конфиг Nginx для `bemfin.ru` и `www.bemfin.ru`. На сервере это `/etc/nginx/sites-available/bemfin.ru`, строки `# managed by Certbot` дописал certbot.
  `make deploy` конфиг не трогает: поправил — скопируй на сервер, затем `sudo nginx -t && sudo systemctl reload nginx`.
- **Доступ:** SSH-ключ `~/.ssh/bemfin_ed25519` (учётка `claude`), GitHub по ключу `~/.ssh/github_ed25519`.
- **Сервер в целом** (учётки, защита, сертификаты, другие приложения): `../it-infrastructure/README.md`.
