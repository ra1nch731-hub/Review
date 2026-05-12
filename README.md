# Review

Сервис для сбора отзывов через QR-код. Клиент оставляет оценку и комментарий, а администратор видит отзывы, среднюю оценку, фильтры и статистику.

## Стек

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL
- Auth: JWT
- Docker Compose

## Запуск через Docker

```bash
docker compose -p reviewbridge up -d --build
```

После запуска:

- сайт: http://localhost:5175
- API: http://localhost:4000/api/health
- PostgreSQL: `localhost:55432`

## Админ

```text
Email: admin@reviewbridge.local
Password: admin12345
```

## Локальный запуск

```bash
npm install
npm run dev
```

Для backend можно взять пример настроек из `backend/.env.example`.

## Структура

```text
backend/   API, авторизация, работа с PostgreSQL
frontend/  React-интерфейс клиента и админ-панели
```
