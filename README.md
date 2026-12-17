# Библиотека

Приложение для практической части экзамена №1: авторизация через Firebase Authentication, контроль роли `admin` в Cloud Firestore и CRUD книг в админ-панели. Стек: Express, Firebase, Vite, Tailwind CSS.

## Структура

- `src/` — исходники фронтенда (HTML, CSS, JS)
- `public/` — готовая сборка Vite, раздаётся Express (в Git не попадает)
- `server.js` — Express-сервер статики
- `firestore.rules` — правила безопасности Firestore

## Установка

```bash
npm install
cp .env.example .env
```

Заполните `.env` реальными ключами Firebase (`VITE_FIREBASE_*`).

## Запуск

```bash
npm run dev      # dev-сервер Vite
npm run build    # сборка в public/
npm start        # Express на PORT (по умолчанию 3000)
```

## Docker

```bash
docker build -t exam-project .
docker run -p 3000:3000 exam-project
```

## Роли

При регистрации пользователю присваивается роль `user`. Доступ к `admin.html` и коллекции `books` есть только у пользователя с ролью `admin` (устанавливается вручную в `users/{uid}`).
