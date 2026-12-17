#!/usr/bin/env bash
# curl-tests.sh — перевірка всіх маршрутів API через curl.
# Спочатку запустіть сервер: npm start (або npm run dev)
# Запуск: bash tests/curl-tests.sh
# Тіла запитів читаються з файлів у папці tests/ (UTF-8), щоб кирилиця не псувалась у командному рядку.

B=${BASE_URL:-http://localhost:3000}
D=tests
JSON="Content-Type: application/json"

echo "### 1. GET /api/users — список";            curl -s -i "$B/api/users"; echo
echo "### 2. GET /api/users/1 — один користувач"; curl -s -i "$B/api/users/1"; echo
echo "### 3. GET /api/users/999 — 404";           curl -s -i "$B/api/users/999"; echo
echo "### 4. GET /api/users/abc — 400";           curl -s -i "$B/api/users/abc"; echo
echo "### 5. POST /api/users — валідні дані (201)"
curl -s -i -X POST "$B/api/users" -H "$JSON" --data-binary @$D/user-valid.json; echo
echo "### 6. POST /api/users — невалідні дані (400)"
curl -s -i -X POST "$B/api/users" -H "$JSON" --data-binary @$D/user-invalid.json; echo
echo "### 7. POST /api/users — немає полів (400)"
curl -s -i -X POST "$B/api/users" -H "$JSON" --data-binary @$D/user-missing.json; echo
echo "### 8. POST /api/users — некоректний JSON (400)"
curl -s -i -X POST "$B/api/users" -H "$JSON" --data-binary @$D/user-broken.json; echo
echo "### 9. PUT /api/users/3 — оновлення (200)"
curl -s -i -X PUT "$B/api/users/3" -H "$JSON" --data-binary @$D/user-update.json; echo
echo "### 10. PUT /api/users/999 — 404"
curl -s -i -X PUT "$B/api/users/999" -H "$JSON" --data-binary @$D/user-update.json; echo
echo "### 11. PUT /api/users/3 — невалідні дані (400)"
curl -s -i -X PUT "$B/api/users/3" -H "$JSON" --data-binary @$D/user-invalid.json; echo
echo "### 12. DELETE /api/users/3 — видалення (200)"; curl -s -i -X DELETE "$B/api/users/3"; echo
echo "### 13. DELETE /api/users/3 — повторно (404)";   curl -s -i -X DELETE "$B/api/users/3"; echo
echo "### 14. GET /api/unknown — 404 JSON";          curl -s -i "$B/api/unknown"; echo
echo "### 15. GET /api/users — підсумок";             curl -s "$B/api/users"; echo

# ---- Аватар (multipart/form-data) ----
echo "### 16. POST /api/users/3/avatar — png (201)"
curl -s -i -X POST "$B/api/users/3/avatar" -F "avatar=@tests/avatar.png;type=image/png"; echo
echo "### 17. POST /api/users/3/avatar — текстовий файл (400)"
printf 'hello' > tests/fake.txt
curl -s -i -X POST "$B/api/users/3/avatar" -F "avatar=@tests/fake.txt;type=text/plain"; echo
