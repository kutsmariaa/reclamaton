# Chat-Archetype – Инструкция по запуску

---

## Требования

- **Python 3.9+**
- **Node.js LTS** + **npm** — [Скачать](https://nodejs.org/)
- **Ollama** (локальный LLM сервер) — [Скачать](https://ollama.com/download)

---

## 1. Backend (FastAPI, Python)

### 1.1 Перейти в папку backend
```bash
cd backend
```

### 1.2 Создать виртуальное окружение
```bash
python -m venv venv
```

### 1.3 Активировать виртуальное окружение
- **Windows**:
  ```bash
  venv\Scripts\activate
  ```
- **Linux/macOS**:
  ```bash
  source venv/bin/activate
  ```

### 1.4 Установить зависимости
Если есть *requirements.txt*:
```bash
pip install -r requirements.txt
```
Если файла нет:
```bash
pip install fastapi uvicorn sqlalchemy pydantic httpx
```

### 1.5 Запустить backend
```bash
uvicorn main:app --reload
```

- Сервер: http://127.0.0.1:8000
- Документация: http://127.0.0.1:8000/docs

---

## 2. Frontend (React)

### 2.1 Перейти в папку frontend
```bash
cd ../frontend
```

### 2.2 Установить зависимости
```bash
npm install
```

### 2.3 Запустить фронтенд
```bash
npm start
```
- Приложение: http://localhost:3000

---

## 3. Ollama — локальный LLM сервер (генерация ответов бота)

### 3.1 Что такое Ollama?
Ollama — это локальный сервер для языковых моделей (аналог ChatGPT). Ваш backend/бот обращается к нему для генерации ответов.

### 3.2 Установка и запуск Ollama
1. Скачайте и установите Ollama: https://ollama.com/download
2. Проверьте установку:
   ```bash
   ollama --version
   ```
3. Скачайте и начните использовать нужную модель:
   ```bash
   ollama run mistral
   ```
    или
   ```bash
   ollama run llama3
   ```
   Подождите окончания скачивания.
4. Держите окно с Ollama открытым или запустите вручную:
   ```bash
   ollama serve
   ```
   (http://localhost:11434)

### 3.3 Какую модель выбрать?
- **Быстро:** mistral, phi3, gemma:2b (лёгкие)
- **Качественно (но медленней):** llama3, gemma:7b
- Чем меньше цифра (2b, 7b), тем быстрее модель.
- Имя модели указывается в настройках/коде backend.

### 3.4 Частые проблемы и советы
- "Не удалось получить ответ" — Ollama не запущена или не загружена модель.
- Медленные ответы — выберите более лёгкую модель.
- Проверьте, что backend обращается к http://localhost:11434.

Документация Ollama: https://ollama.com/docs/

---

## 4. Остановка backend
В терминале с сервером:
```
Ctrl + C
```

---

## 5. Советы и диагностика

- Если появляется ошибка об отсутствии Python или Node.js — проверьте переменную PATH.
- Для новых Python-пакетов:
  ```bash
  pip install <package_name>
  ```
- Для новых npm-пакетов:
  ```bash
  npm install <package_name>
  ```
- При изменении backend с --reload перезапуск не нужен.
- Для frontend при занятом порте 3000 соглашайтесь перейти на другой порт (нажмите Y).

### Проверка версий
```bash
python --version
node --version
npm --version
ollama --version
```

---
