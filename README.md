# UniClub

Universitet talabalar klublari, toʻgaraklar va tadbirlar platformasi.

**Texnologiyalar:** Node.js 20 + Express · PostgreSQL (Supabase) · Vanilla JS PWA (bitta `index.html`) · JWT + bcrypt.

## Imkoniyatlar

- **3 rol, har biriga alohida bosh sahifa (dashboard):** talaba, klub sardori, administrator.
- Klublar katalogi, aʼzolik arizalari, tadbirlar taqvimi (kun/hafta/oy/roʻyxat), kutish roʻyxati, eʼlonlar lentasi, sharhlar.
- QR-kod bilan qatnashish: kod vaqt bilan cheklangan va HMAC bilan imzolangan, kamera orqali skanerlanadi.
- Faollik ballari, reyting va rasmiy transkript (PDF).
- **Hisobotlar** boʻlimi: Excel (CSV) va PDF eksport.
- **Sozlamalar:** profil rasmi, telefon, parol, bildirishnomalar, til, mavzu, shrift, kontrast. Admin uchun qoʻshimcha: tizim sozlamalari va ball qoidalari.
- **Xonalar va binolar:** nomi, binosi, sigʻimi va jihozlari. Tadbir oʻrinlari xona sigʻimidan oshsa, tizim ruxsat bermaydi.
- Yoʻriqnoma, maxfiylik siyosati, murojaatlar (ticket) tizimi.
- Telefonda pastki 5 boʻlimli menyu, ilova sifatida oʻrnatish (PWA) va offline kesh.
- 3 til: oʻzbek, rus, ingliz.

## Loyiha tuzilmasi

```
frontend/src/   frontend manbasi (shell.html, app*.js, core.js, dict*.txt)
tools/build.js  frontendni yigʻadi -> public/index.html va server/core.js
public/         tayyor sayt (index.html, manifest.json, sw.js, ikonlar)
server/         Express API
  index.js      marshrutlar, autentifikatsiya, xavfsizlik
  core.js       biznes-mantiq (brauzer bilan umumiy)
  store.js      PostgreSQL bilan holatni yuklash/saqlash
  view.js       rolga qarab maʼlumotlarni filtrlash
  schema.sql    jadvallar
  seed.js       namuna maʼlumotlar
render.yaml     Render deploy sozlamasi
```

`frontend/src` dagi biror faylni oʻzgartirsangiz, `npm run build` buyrugʻini ishga tushiring.

## Kompyuterda ishga tushirish

```bash
npm install
cp .env.example .env      # DATABASE_URL va maxfiy kalitlarni yozing
npm run dev               # http://localhost:3000
```

Birinchi ishga tushishda jadvallar avtomatik yaratiladi va namuna maʼlumotlar yoziladi. Bazani tozalab, qaytadan toʻldirish uchun: `npm run seed:reset`.

## Deploy: GitHub + Supabase + Render

### 1. Supabase (baza)

1. [supabase.com](https://supabase.com) da yangi loyiha yarating va baza parolini saqlab qoʻying.
2. **Project Settings → Database → Connection string → URI** boʻlimiga kiring va **Session pooler** variantini tanlang (port 5432). Render IPv6 ga ulana olmaydi, shuning uchun pooler kerak.
3. Manzildagi `[YOUR-PASSWORD]` oʻrniga parolingizni qoʻying, masalan:
   `postgresql://postgres.abcd:PAROL@aws-0-eu-central-1.pooler.supabase.com:5432/postgres`

Jadvallarni qoʻlda yaratish shart emas, server ularni oʻzi yaratadi. Xohlasangiz, `server/schema.sql` ni Supabase SQL Editor orqali ham ishga tushirishingiz mumkin.

### 2. GitHub

```bash
git init
git add .
git commit -m "UniClub"
git branch -M main
git remote add origin https://github.com/USERNAME/uniclub.git
git push -u origin main
```

`.env` fayli `.gitignore` da turibdi, u GitHub'ga yuklanmaydi.

### 3. Render (server)

1. [render.com](https://render.com) da **New → Blueprint** ni bosing va GitHub repongizni tanlang. `render.yaml` avtomatik oʻqiladi.
2. Soʻralgan qiymatlarni kiriting:
   - `DATABASE_URL`: Supabase manzili (1-qadam);
   - `ADMIN_PASSWORD`: administrator (S0042) uchun kuchli parol.
3. **Apply** ni bosing. `JWT_SECRET` va `QR_SECRET` avtomatik yaratiladi.
4. Bir necha daqiqadan soʻng sayt `https://uniclub-xxxx.onrender.com` manzilida ochiladi. Tekshirish uchun: `/api/health`.

Blueprint oʻrniga **New → Web Service** ham tanlash mumkin: Build `npm ci`, Start `npm start`, oʻzgaruvchilarni esa quyidagi jadvaldan qoʻshing.

> Render'ning bepul tarifida server 15 daqiqa ishlatilmasa uxlab qoladi. Shundan keyingi birinchi ochilish 30–50 soniya davom etadi.

## Muhit oʻzgaruvchilari

| Oʻzgaruvchi | Vazifasi |
|---|---|
| `DATABASE_URL` | PostgreSQL ulanish manzili (majburiy) |
| `JWT_SECRET` | Kirish tokenlarini imzolash kaliti (majburiy, uzun tasodifiy satr) |
| `QR_SECRET` | QR-kodlarni imzolash kaliti |
| `ADMIN_PASSWORD` | Birinchi seed'da admin paroli |
| `DEMO_PASSWORD` | Namoyish hisoblari paroli (standart: `demo1234`) |
| `DEMO_ACCOUNTS` | `false`: kirish sahifasidagi namoyish tugmalari yashiriladi |
| `AUTO_SEED` | `false`: boʻsh bazaga namuna maʼlumot yozilmaydi |
| `TZ` | Vaqt mintaqasi (standart: `Asia/Tashkent`) |
| `CORS_ORIGIN` | Frontend boshqa domenda boʻlsa, oʻsha domen |
| `PGSSL` | `false`: SSL oʻchiriladi (faqat lokal baza uchun) |

## Namoyish hisoblari

Parol: `demo1234` (yoki `DEMO_PASSWORD`).

| Rol | Login |
|---|---|
| Talaba | `U2207415` |
| Klub sardori | `U2105532` |
| Administrator | `S0042` (`ADMIN_PASSWORD` berilgan boʻlsa, oʻsha parol) |

## Haqiqiy foydalanishdan oldin

1. `DEMO_ACCOUNTS=false` qiling.
2. Admin va namoyish hisoblari parollarini oʻzgartiring (Sozlamalar → Xavfsizlik).
3. Sozlamalar → Tizim sozlamalari boʻlimida universitet nomini, semestr sanalarini va ruxsat etilgan email domenini kiriting.
4. Kerak boʻlsa, namuna maʼlumotlarni bazadan tozalang (Supabase Table Editor orqali).

## Xavfsizlik

- Parollar bcrypt bilan saqlanadi, sessiyalar JWT orqali yuritiladi.
- Kirish va boshqa amallar soni cheklangan (rate limit), HTTP sarlavhalari helmet bilan himoyalangan.
- Har bir foydalanuvchi faqat oʻz roliga ruxsat etilgan maʼlumotlarni oladi (`server/view.js`).
- Barcha oʻzgarishlar tranzaksiya ichida bajariladi, bitta xonani ikki marta bron qilishga baza indeksi yoʻl qoʻymaydi.
- QR-kodlar imzolangan va `qrWindow` soniyadan keyin eskiradi.

## Keyingi bosqichda ulash mumkin

- Parolni tiklash xati uchun SMTP yoki Resend kabi xizmat (hozir umumiy javob qaytaradi).
- Telegram bot orqali bildirishnomalar.
- Profil rasmlarini Supabase Storage'ga koʻchirish (hozir kichraytirilgan holda bazada saqlanadi).

## Namoyish rejimi

`public/index.html` serversiz ham ochiladi. Bunday holda maʼlumotlar brauzerning localStorage'ida saqlanadi, bu dizaynni koʻrsatish uchun qulay.
