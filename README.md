# SHIFONUR - Dr. Ma'ruf Tibbiy Yordamchi

Intellektual tibbiy ekotizim - AI diagnostika, bemorlar boshqaruvi va ilmiy tadqiqot moduli.

## Технологиялар

- **Frontend:** Next.js 14 + TypeScript + Tailwind CSS
- **UI:** shadcn/ui
- **Backend:** Supabase (Auth, PostgreSQL, pgvector)
- **AI:** OpenAI GPT-4o-mini + Embeddings

## Ўрнатиш

### 1. Зависимостларни ўрнатиш

```bash
cd c:\projects\shifonur
npm install
```

### 2. Environment ўзгарувчиларини созлаш

`.env.local` файл яратинг:

```bash
# Supabase (Supabase Dashboard > Settings > API дан олинг)
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# OpenAI (https://platform.openai.com/api-keys дан олинг)
OPENAI_API_KEY=sk-your_openai_key_here

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Supabase созлаш

1. https://supabase.com да аккаунт очинг
2. "New Project" тугмаси
3. SQL Editor очинг
4. `supabase/migrations/001_initial.sql` файлдаги кодни ишга туширинг

### 4. Авторизацияни ёқиш

Supabase Dashboard:
1. Authentication > Providers
2. Email > Enable Email provider
3. Site URL: `http://localhost:3000`
4. Redirect URLs: `http://localhost:3000/auth/callback`

### 5. Лойиҳани ишга тушириш

```bash
npm run dev
```

Браузерда очинг: http://localhost:3000

## Фойдаланиш

1. http://localhost:3000/login саҳифасига ўтинг
2. Supabase Authentication да фойдаланувчи яратинг:
   - Supabase Dashboard > Authentication > Users
   - "Add user" тугмаси
   - Email ва пароль киритинг
3. Яратилган email/парол билан киринг

## Структура

```
app/
  (auth)/           # Авторизация саҳифалари
    login/          # Кириш
    auth/callback/  # Email тасдиқлаш
  (dashboard)/      # Асосий панел
    patients/       # Беморлар
    consultations/  # Консултациялар
    diagnosis/      # AI диагностика
    research/       # Тадқиқот
components/
  ui/               # shadcn/ui компонентлар
  layout/           # Layout компонентлар
lib/
  supabase/         # Supabase клиентлар
  openai/           # OpenAI клиент
  utils.ts          # Ёрдамчи функциялар
```

## Slice 1 - Авторизация (✅ Бажарилди)

- [x] Middleware.ts - роутларни ҳимоялаш
- [x] Login саҳифаси (shadcn/ui)
- [x] Supabase Auth интеграцияси
- [x] Toast билдиришномалар (sonner)
- [x] Logout функцияси
- [x] Email callback route

## Slice 2 - Беморлар CRUD (✅ Бажарилди)

- [x] Беморлар рўйхати (`/patients`)
- [x] Search by name + Filter by gender
- [x] Янги бемор қўшиш (`/patients/new`)
- [x] Бемор детали (`/patients/[id]`)
- [x] Server Components + Supabase
- [x] shadcn/ui Table, Card, Dialog

## Slice 3 - Консултация + Лаб Натижалари (✅ Бажарилди)

- [x] Консултациялар рўйхати (`/consultations`)
- [x] Янги консултация (`/consultations/new`)
- [x] Беморни танлаш (dropdown)
- [x] Шикоятлар + Анамнез киритиш
- [x] Динамик лаб жадвали (қаторларни қўшиш/ўчириш)
- [x] Меъйордан чиқиш = қизил ранг
- [x] Консултация + лаб натижаларни алоҳида сақлаш
- [x] shadcn/ui Select, Textarea

## Slice 4 - AI Диагностика + RAG (✅ Бажарилди)

- [x] AI Diagnosis API (`/api/diagnosis`)
- [x] OpenAI Embeddings + Vector Search
- [x] GPT-4o-mini диагностика
- [x] Консултация детал саҳифаси (`/consultations/[id]`)
- [x] AI "Diagnostika" тугмаси
- [x] Ташхис, тезкорлик даражаси, тавсиялар
- [x] Ogohlantirishлар (warning flags)
- [x] PDF ҳужжатлар учун тайёрлик

## Slice 5 - Telegram Bot (✅ Бажарилди)

- [x] grammy.js интеграцияси
- [x] Webhook endpoint (`/api/telegram`)
- [x] **Bot buyruqlari:**
  - `/start` - Botni ишга тушириш
  - `/new` - Янги бемор (FIO → Sana → Jins → Simptomlar)
  - `/help`, `/cancel`
- [x] **State Machine** - Кадамма-кадам маълумот йиғиш
- [x] **Voice Integration** - OpenAI Whisper
  - Овозни матнга айлантириш
  - Узбек тилида (`language: "uz"`)
- [x] **Supabase интеграцияси:**
  - `telegram_sessions` - Фойдаланувчи холати
  - `telegram_consultations` - Алоқалар
  - `patients` + `consultations` автоматик тўлдириш

## Slice 6 - PDF Kutubxona (RAG) (✅ Бажарилди)

- [x] Ҳужжатлар саҳифаси (`/documents`)
- [x] PDF Storage га юклаш
- [x] `pdf-parse` + `text-embedding-3-small`
- [x] 800 токен бўйича чанклаш
- [x] Векторлаш API (`/api/embeddings`)
- [x] `document_chunks` жадвалига сақлаш
- [x] AI Диагностика учун манбалар

## Slice 7 - Tadqiqot (Research) (✅ Бажарилди)

- [x] Тадқиқот саҳифаси (`/research`)
- [x] **Recharts** графиклар:
  - Симптомлар статистикаси (BarChart)
  - Лаб трендлар (LineChart)
- [x] **PubMed API** интеграцияси
  - Илмий мақолалар қидируви
  - Аvxтор, журнал, йил
- [x] **Hisobot экспорти** (JSON)
- [x] Статистик карталар (беморлар, консултациялар)

---

## 🎉 ЛОЙИҲА ТАЙЁР! (100%)

**"Shifonur"** - тўлиқ функционал тиббий ёрдамчи тизими!

### ✅ Бажарилган модуллар:

| # | Модул | Технологиялар |
|---|-------|---------------|
| 0 | Database Schema | PostgreSQL + pgvector + RLS |
| 1 | Auth | Supabase Auth + Middleware |
| 2 | Patients CRUD | Server/Client Components |
| 3 | Consultations | Dynamic Lab Table + Validation |
| 4 | AI Diagnosis | OpenAI Embeddings + GPT-4o-mini + RAG |
| 5 | Telegram Bot | grammy.js + Whisper Voice |
| 6 | PDF Library | pdf-parse + Vector Storage |
| 7 | Research | Recharts + PubMed API |

### 🚀 Ишга тушириш учун
```bash
# Telegram Bot
TELEGRAM_BOT_TOKEN=123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### 2. Telegram Bot Token олиш:
1. Telegramда @BotFather га боринг
2. `/newbot` буюғини юборинг
3. Bot номи ва username киритинг
4. Олинган **API Token** ни `.env.local` га қўшинг

### 3. SQL миграцияни ишга тушириш:
```bash
# Supabase SQL Editorда
# supabase/migrations/002_telegram.sql файли
```

### 4. Webhook созлаш:

**Production (Vercel/Netlify):**
```bash
# Автоматик: https://your-domain.com/api/telegram
# GET http://your-domain.com/api/telegram
```

**Local тестлаш (ngrok):**
```bash
# 1. Установка
npm install -g ngrok

# 2. ngrok ишга тушириш
ngrok http 3000

# 3. HTTPS URL олиш (масалан: https://abc123.ngrok.io)
# 4. .env.local да NEXT_PUBLIC_APP_URL ни янгилаш
NEXT_PUBLIC_APP_URL=https://abc123.ngrok.io

# 5. Webhook ўрнатиш
open https://abc123.ngrok.io/api/telegram
```

### 5. Bot синаш:
1. Telegramда bot топинг, `/start` юборинг
2. `/new` → ФИО → Туғilgan сана → Жинс → Симптомлар
3. Ёки 🎤 **овозли хабар** юборинг!

**📱 Bot сценарий:**
```
/start  → Ассалому алейкум!
/new    → Бемор ФИО сини киритинг
        → Туғilgan сана (15.03.1990)
        → Жинс (1=Эркак, 2=Аёл)
        → Симптомлар (матн/овоз)
        → ✅ Сақланди + Веб-ҳавола
```

---

## Муаммо бўлса

Telegram: @your_contact
