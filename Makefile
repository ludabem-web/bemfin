# Проверки и выкладка лендинга. Нужны: python3, tidy, gitleaks (sudo apt install tidy gitleaks).
# Вывод тихий: одна строка на шаг; полный лог провала — в .logs/.
.PHONY: check deploy

LOGS := .logs

check:
	@mkdir -p $(LOGS)
	@python3 -I checks/check_site.py
	@if tidy -q -e index.html > $(LOGS)/tidy.log 2>&1 && tidy -q -e 404.html > $(LOGS)/tidy.log 2>&1; then echo "OK   html: tidy без ошибок и предупреждений"; \
	  else rc=$$?; if [ $$rc -eq 1 ]; then echo "FAIL html: предупреждения tidy, см. $(LOGS)/tidy.log"; head -3 $(LOGS)/tidy.log; exit 1; \
	  else echo "FAIL html: ошибки tidy, см. $(LOGS)/tidy.log"; head -3 $(LOGS)/tidy.log; exit 1; fi; fi
	@if gitleaks detect --no-banner --redact -l warn > $(LOGS)/gitleaks.log 2>&1; then echo "OK   secrets: gitleaks, утечек нет"; \
	  else echo "FAIL secrets: gitleaks нашёл секреты, см. $(LOGS)/gitleaks.log"; head -3 $(LOGS)/gitleaks.log; exit 1; fi

# Выкладка на https://bemfin.ru — только после явного «да» человека (AGENTS.md).
# Сначала проверки, потом deploy/deploy.sh (выкладывает origin/main — не забудь git push).
deploy: check
	@deploy/deploy.sh
