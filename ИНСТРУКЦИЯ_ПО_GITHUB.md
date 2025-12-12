# 📚 Инструкция: Создание GitHub репозитория для проекта

## 🎯 Зачем нужен GitHub репозиторий?

GitHub репозиторий нужен для:
1. **Хранения кода проекта** - версионный контроль
2. **Демонстрации работы** - преподаватель может посмотреть код
3. **Резервного копирования** - код в безопасности
4. **Портфолио** - можно показать другим работодателям

---

## 📝 Название репозитория

**Рекомендуемые названия:**
- `car-database-fullstack` ✅
- `lab-6-15-car-database` ✅
- `spring-boot-react-car-app` ✅
- `fullstack-car-management` ✅

**Выберите одно из них или придумайте свое!**

---

## 🚀 Пошаговая инструкция

### Шаг 1: Создайте репозиторий на GitHub

1. Зайдите на [github.com](https://github.com)
2. Войдите в свой аккаунт (или создайте новый)
3. Нажмите **"+"** в правом верхнем углу → **"New repository"**
4. Заполните форму:
   - **Repository name:** `car-database-fullstack` (или другое название)
   - **Description:** `Full-stack car database application with Spring Boot and React (Labs 6-15)`
   - **Visibility:** 
     - ✅ **Public** (если хотите, чтобы преподаватель мог посмотреть)
     - ⚠️ **Private** (если хотите скрыть от других)
   - ❌ **НЕ** ставьте галочки на "Add a README file", "Add .gitignore", "Choose a license" (мы добавим сами)
5. Нажмите **"Create repository"**

---

### Шаг 2: Инициализируйте Git в проекте

Откройте терминал в папке проекта:

```bash
cd /Users/miraskarasbekov/Desktop/lab-6-15

# Инициализируем Git
git init

# Добавляем все файлы
git add .

# Делаем первый коммит
git commit -m "Initial commit: Car Database Full-Stack Application"
```

---

### Шаг 3: Подключите к GitHub

GitHub покажет вам команды после создания репозитория. Обычно это:

```bash
# Замените YOUR_USERNAME на ваш GitHub username
# Замените car-database-fullstack на название вашего репозитория

git remote add origin https://github.com/YOUR_USERNAME/car-database-fullstack.git
git branch -M main
git push -u origin main
```

**Пример:**
```bash
git remote add origin https://github.com/miraskarasbekov/car-database-fullstack.git
git branch -M main
git push -u origin main
```

---

### Шаг 4: Создайте .gitignore

Создайте файл `.gitignore` в корне проекта:

```bash
# .gitignore для проекта
```

Содержимое файла:

```
# Backend (Java/Spring Boot)
cardatabase/.gradle/
cardatabase/build/
cardatabase/.idea/
cardatabase/*.iml
cardatabase/.DS_Store

# Frontend (Node.js/React)
car-frontend/node_modules/
car-frontend/dist/
car-frontend/.vite/
car-frontend/.DS_Store
car-frontend/coverage/

# IDE
.idea/
.vscode/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*

# Environment variables
.env
.env.local

# PDF файлы (лабораторные работы)
"Новая папка 2/"
```

---

### Шаг 5: Создайте README.md

Создайте файл `README.md` в корне проекта с описанием:

```markdown
# Car Database - Full Stack Application

Full-stack приложение для управления базой данных автомобилей.

## Технологии

- **Backend:** Spring Boot, Java 17, JWT, H2 Database
- **Frontend:** React, TypeScript, Material UI, React Query, Axios

## Запуск

### Backend
```bash
cd cardatabase
./gradlew bootRun
```

### Frontend
```bash
cd car-frontend
npm install
npm run dev
```

## Функциональность

- JWT аутентификация
- CRUD операции
- Экспорт в CSV
- GitHub API интеграция
- React Router

## Лабораторные работы

Проект реализует лабораторные работы 6-15.
```

---

## ✅ Что загружать в репозиторий

### ✅ Загружать:
- ✅ Весь код проекта (`cardatabase/`, `car-frontend/`)
- ✅ Конфигурационные файлы (`build.gradle`, `package.json`, etc.)
- ✅ Документацию (`.md` файлы)
- ✅ `.gitignore`
- ✅ `README.md`

### ❌ НЕ загружать:
- ❌ `node_modules/` (добавлено в .gitignore)
- ❌ `build/` (добавлено в .gitignore)
- ❌ PDF файлы с лабораторными работами (если они большие)
- ❌ `.DS_Store` и другие системные файлы

---

## 🔄 Обновление репозитория

После изменений в коде:

```bash
git add .
git commit -m "Описание изменений"
git push
```

---

## 📋 Чеклист перед загрузкой

- [ ] Создан репозиторий на GitHub
- [ ] Создан `.gitignore`
- [ ] Создан `README.md`
- [ ] Инициализирован Git (`git init`)
- [ ] Добавлены файлы (`git add .`)
- [ ] Сделан первый коммит (`git commit`)
- [ ] Подключен remote (`git remote add origin`)
- [ ] Загружен код (`git push`)

---

## 💡 Полезные команды

```bash
# Проверить статус
git status

# Посмотреть историю
git log

# Отменить изменения
git checkout -- файл

# Посмотреть удаленные репозитории
git remote -v
```

---

**После создания репозитория дайте ссылку преподавателю! 🚀**

