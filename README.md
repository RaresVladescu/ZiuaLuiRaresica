# ZiuaLuiRaresica

Aplicație web de petrecere pentru ziua lui Rareșica: fiecare invitat primește o misiune secretă, o îndeplinește fără să fie prins, iar clasamentul se actualizează live. Totul merge pe încredere — fără dovezi, fără filmări.

**Live:** https://ziua-lui-raresica.vercel.app · **Admin:** https://ziua-lui-raresica.vercel.app/admin

## Ce face aplicația

- **Cont cu email + parolă** și nume de utilizator unic. Scorul și misiunea curentă se salvează în PostgreSQL, deci rămân la reîncărcare sau pe alt telefon.
- **60 de misiuni** în 5 categorii: Social & Convingere, Fizic & Observație, Limbaj & Capcane Verbale, Haotic & 21+, Boss Level.
- **Misiune aleasă aleator** la înscriere și după fiecare bifare. Misiunile se pot repeta între jucători.
- **Bifare pe încredere**: jucătorul confirmă explicit că a făcut misiunea. Scorul crește cu 1, apoi primește o misiune nouă.
- **Skip doar după ce țipi**. Microfonul ascultă local, calibrează zgomotul de fundal și verifică nivelul vocii. Audio-ul nu pleacă niciodată de pe telefon. Skip-ul nu scade scorul.
- **Clasament public**, vizibil și fără cont, actualizat automat la 10 secunde. Doar numele și scorul sunt publice.
- **Panou de admin** protejat cu cod: resetare parole, misiune nouă forțată, scădere de puncte per jucător, resetarea clasamentului la 0, ștergere conturi și export CSV.
- **PWA**: se poate adăuga pe ecranul principal; există pagină offline minimă.

## Tehnologii

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- PostgreSQL (Supabase) prin `pg`
- Sesiuni semnate cu `jose`, parole hash-uite cu `bcryptjs`
- Validare cu `zod`, iconițe `lucide-react`, confetti `canvas-confetti`
- Hosting recomandat: **Vercel + Supabase**

## Structura proiectului

```text
src/app/            pagini, server actions și API routes
src/components/     componente UI (misiune, skip, clasament, admin)
src/lib/            DB, sesiuni, auth, misiuni, validare
supabase/schema.sql schema + toate cele 60 de misiuni
scripts/db-setup.mjs aplică schema în baza de date
public/             logo, imagini, iconițe PWA, service worker
```

## 1. Cerințe

- Node.js 20.12+ (recomandat 22)
- Un proiect [Supabase](https://supabase.com) (gratuit)
- Un cont [Vercel](https://vercel.com) (gratuit)
- Repository-ul GitHub în care va sta codul

## 2. Configurare locală

```bash
npm install
cp .env.example .env.local
```

Completează `.env.local`:

```dotenv
DATABASE_URL="postgresql://..."
SESSION_SECRET="un-secret-de-minim-32-de-caractere"
ADMIN_CODE="codul-tău-de-admin"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Generează secretele:

```bash
openssl rand -base64 48   # SESSION_SECRET
openssl rand -base64 24   # ADMIN_CODE
```

Aplică schema și cele 60 de misiuni:

```bash
npm run db:setup
```

Pornește aplicația:

```bash
npm run dev
```

Deschide [http://localhost:3000](http://localhost:3000). Adminul este la `/admin`.

### Variantă cu PostgreSQL local (Docker)

Dacă nu vrei să lucrezi direct pe Supabase în timpul dezvoltării:

```bash
docker run --name zlr-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  -d postgres:16

# în .env.local:
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/postgres"
```

Apoi rulează din nou `npm run db:setup`.

## 3. Configurare Supabase

1. Creează un proiect nou în Supabase. Alege o regiune apropiată (ex. Frankfurt).
2. Intră în **SQL Editor**, deschide `supabase/schema.sql`, copiază tot conținutul și rulează-l. Fișierul este idempotent: poți rula din nou fără să pierzi jucătorii.
3. Mergi la **Project Settings → Database → Connection string**.
4. Alege **Transaction pooler** (portul `6543`) și copiază string-ul.
5. Înlocuiește `[YOUR-PASSWORD]` cu parola bazei de date. **Nu adăuga `?sslmode=require`** — aplicația setează SSL-ul explicit, iar `pg` 8.23 tratează `sslmode=require` ca verificare strictă a certificatului, ceea ce poate da `SELF_SIGNED_CERT_IN_CHAIN` cu pooler-ul Supabase.

Exemplu:

```dotenv
DATABASE_URL="postgresql://postgres.abcdefgh:parola-mea@aws-0-eu-central-1.pooler.supabase.com:6543/postgres"
```

Aplicația folosește conexiunea directă la Postgres, nu API-ul REST al Supabase. Tabelele au RLS activat și accesul pentru `anon` / `authenticated` este blocat intenționat; nu ai nevoie de chei `anon` sau `service_role`.

Poți rula schema și local, cu conexiunea Supabase:

```bash
npm run db:setup
```

## 4. Deploy pe Vercel

1. Creează repository-ul pe GitHub și urcă proiectul:

   ```bash
   git init
   git add .
   git commit -m "ZiuaLuiRaresica"
   git branch -M main
   git remote add origin https://github.com/UTILIZATOR/REPO.git
   git push -u origin main
   ```

2. În Vercel: **Add New → Project → Import Git Repository** și alege repo-ul.
3. Framework preset: **Next.js** (detectat automat).
4. La **Environment Variables**, adaugă exact aceste patru variabile pentru Production (și, dacă vrei, Preview):

   | Nume | Valoare |
   | --- | --- |
   | `DATABASE_URL` | connection string-ul Transaction pooler de la Supabase |
   | `SESSION_SECRET` | minim 32 de caractere aleatorii |
   | `ADMIN_CODE` | codul cu care intri în `/admin` |
   | `NEXT_PUBLIC_APP_URL` | `https://domeniul-tău.vercel.app` |

5. Apasă **Deploy**.

Dacă nu știi încă domeniul final, pune temporar URL-ul de preview, fă deploy, apoi actualizează `NEXT_PUBLIC_APP_URL` cu domeniul de producție și **redeploy**. Variabila este folosită pentru metadata și Open Graph, deci trebuie să fie URL-ul public corect.

Optional, adaugă un domeniu custom din **Settings → Domains**.

## 5. Panoul de admin

Intră la:

```text
https://domeniul-tău.vercel.app/admin
```

și folosește `ADMIN_CODE`. Sesiunea de admin expiră după 12 ore.

Din panou poți:

- **Reseta parola** unui jucător — se generează o parolă nouă, afișată o singură dată. Dă-o jucătorului imediat.
- **Forța o misiune nouă** — util dacă o misiune nu se potrivește locației sau microfonul nu merge.
- **Șterge un cont** — scorul și istoricul lui dispar definitiv.
- **Exporta CSV** cu toți jucătorii, emailurile, scorurile și misiunile curente.

Exportul conține emailuri. Nu îl distribui mai departe.

## 6. Cum funcționează skip-ul

1. Jucătorul apasă **Skip**.
2. Aplicația cere microfonul și măsoară ~0,7 secunde de zgomot ambiental.
3. Urmează o fereastră de ~3,5 secunde în care trebuie să țipe „Am dat skip”.
4. Pragul se calculează din zgomotul de fundal, ca să funcționeze și cu muzică tare.
5. Audio-ul este analizat doar în browser și nu este trimis nicăieri.
6. Dacă nivelul este atins, skip-ul se aplică și jucătorul primește imediat o misiune nouă.

Dacă microfonul este refuzat sau nu detectează vocea, jucătorul poate reîncerca sau poate cere gazdei o misiune nouă din admin.

## 7. Reguli și limite asumate

- Bifarea unei misiuni este **pe încredere**. Aplicația nu poate verifica ce se întâmplă în cameră; UI-ul spune asta explicit.
- Skip-ul este verificat doar prin nivelul sunetului, nu prin recunoașterea vocală a cuvintelor. Într-un local cu muzică tare, recunoașterea automată ar fi nesigură; volumul + poziția telefonului sunt suficiente pentru joc.
- Nu există verificare de email și nu se trimit emailuri de resetare. Gazda resetează parolele din admin.
- Clasamentul este public intenționat, ca să fie vizibil tuturor. Afișează doar nume și scor.
- Nu există rate limiting la login. Alege un `ADMIN_CODE` lung și nu îl partaja.

## 8. Comenzi utile

```bash
npm run dev        # dezvoltare
npm run build      # build de producție
npm start          # rulează build-ul
npm run typecheck  # verifică TypeScript
npm run lint       # ESLint
npm run db:setup   # aplică schema + seed în baza din .env.local
```

## 9. Probleme frecvente

**`DATABASE_URL nu este setat`**
Completează `.env.local` local sau variabilele de mediu în Vercel.

**`SESSION_SECRET lipsește sau are mai puțin de 32 de caractere`**
Generează un secret mai lung cu `openssl rand -base64 48`.

**Eroare de conexiune la Supabase**
Folosește connection string-ul **Transaction pooler** (port `6543`), nu conexiunea directă (port `5432`), mai ales pe Vercel. Verifică să fi înlocuit parola. Nu adăuga `?sslmode=require` — poate produce `SELF_SIGNED_CERT_IN_CHAIN`; aplicația setează SSL-ul explicit.

**Build-ul pică la descărcarea fonturilor**
Next.js descarcă fonturile Google la build. Rulează build-ul cu acces la internet sau deployează pe Vercel.

**Am rulat schema de două ori**
Este în regulă. `schema.sql` este idempotent și actualizează doar textul misiunilor, fără să șteargă jucătorii.

## 10. Datele și confidențialitatea

- Parolele sunt hash-uite cu bcrypt; nu sunt stocate niciodată în clar.
- Sesiunile sunt JWT-uri semnate, păstrate în cookie-uri `httpOnly`.
- Audio-ul de la skip rămâne în browser.
- Emailurile sunt folosite doar pentru login și exportul CSV al gazdei.
- Logo-ul și fotografia sunt cele trimise de gazdă.
