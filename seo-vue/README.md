# SEO Rank Tracker

Интерфейс для мониторинга позиций сайта в поисковых системах.  
Стек: **Vue 3 + TypeScript + Vite + Tailwind CSS v4 + Chart.js**

---

## Структура проекта

```
seo-vue/
├── src/
│   ├── api/
│   │   ├── index.ts          # API-сервис (mock → real backend)
│   │   └── mock-data.ts      # Заглушки данных
│   ├── components/
│   │   ├── TopNav.vue        # Верхняя навигация
│   │   ├── ProjectCard.vue   # Карточка проекта
│   │   ├── OverallStatsChart.vue  # График общей статистики
│   │   ├── GroupPhrasesTable.vue  # Таблица фраз группы
│   │   └── PhraseStatsModal.vue   # Модальное окно истории позиций
│   ├── pages/
│   │   ├── Home.vue          # Дашборд
│   │   └── NewProject.vue    # Форма создания проекта
│   ├── router/index.ts       # Vue Router
│   ├── types/index.ts        # TypeScript-типы
│   └── style.css             # Tailwind + компонентные стили
├── api/
│   ├── server.js             # Mock API на Express (Node.js)
│   ├── package.json
│   ├── Dockerfile
│   └── migrations/
│       └── 001_init.sql      # PostgreSQL схема
├── docker-compose.yml        # Dev: frontend + mock-api + postgres
├── docker-compose.prod.yml   # Prod: nginx + mock-api + postgres
├── Dockerfile                # Prod build (nginx)
├── Dockerfile.dev            # Dev build (vite --host)
└── nginx.conf                # Nginx конфиг для prod
```

---

## Быстрый старт

### Вариант 1 — локально без Docker

```bash
# Установить зависимости
pnpm install

# Запустить dev-сервер
pnpm run dev
# → http://localhost:5173
```

Данные используют встроенные заглушки (`src/api/mock-data.ts`), реальный бэкенд не нужен.

---

### Вариант 2 — Docker Compose (рекомендуется)

```bash
# Скопировать .env
cp .env.example .env

# Запустить все сервисы
docker compose up --build

# Сервисы:
# → Frontend (Vite hot-reload): http://localhost:5173
# → Mock API (Express):         http://localhost:3001
# → PostgreSQL:                 localhost:5432

# Запустить pgAdmin (опционально):
docker compose --profile tools up
# → pgAdmin:                    http://localhost:5050
#   email: admin@seotracker.local / password: admin
```

---

### Вариант 3 — Продакшн сборка

```bash
# Собрать и запустить
docker compose -f docker-compose.prod.yml up --build

# → http://localhost:80
```

---

## Переключение на реальный API

В `src/api/index.ts` каждый метод сейчас возвращает mock-данные.  
Чтобы подключить реальный бэкенд:

1. Создать `.env` с `VITE_API_BASE_URL=http://your-backend.com`
2. Заменить тело каждого метода в `api/index.ts` на `fetch`-запрос:

```typescript
// Было (mock):
async getProjects(): Promise<Project[]> {
  await delay(400)
  return [...mockProjects]
},

// Стало (real API):
async getProjects(): Promise<Project[]> {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/projects`)
  return res.json()
},
```

---

## База данных

Схема PostgreSQL находится в `api/migrations/001_init.sql`.  
При запуске через Docker Compose она применяется автоматически.

Ручное применение:
```bash
psql -U seotracker -d seotracker -f api/migrations/001_init.sql
```

---

## Функциональность

| Экран | Описание |
|---|---|
| Дашборд | Список проектов с карточками статистики |
| График | Общая статистика видимости / Топ-3/10/30 по Yandex + Google |
| Группы | Вкладки групп фраз с переключением |
| Таблица фраз | Позиции по движкам/регионам, фильтр, пагинация |
| История фразы | Модальное окно с графиком истории позиций |
| Посадочные страницы | Вкладка в модальном окне |
| Новый проект | Форма с настройками, поисковыми системами и фразами |
