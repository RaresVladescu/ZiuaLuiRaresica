-- ============================================================
--  ZiuaLuiRaresica — schema + seed
--  Rulează tot fișierul în Supabase → SQL Editor.
--  Este idempotent: poți rula din nou fără să pierzi jucătorii.
-- ============================================================

create table if not exists public.missions (
  id          text primary key,
  text        text not null,
  category    text not null check (category in ('social', 'fizic', 'limbaj', 'haotic', 'boss')),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

create table if not exists public.players (
  id                  uuid primary key default gen_random_uuid(),
  username            text not null,
  email               text not null,
  password_hash       text not null,
  score               integer not null default 0 check (score >= 0),
  current_mission_id  text references public.missions(id) on delete set null,
  last_completed_at   timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- Numele și emailul sunt unice fără să conteze majusculele.
create unique index if not exists players_username_unique on public.players (lower(username));
create unique index if not exists players_email_unique on public.players (lower(email));

create table if not exists public.mission_events (
  id          bigserial primary key,
  player_id   uuid not null references public.players(id) on delete cascade,
  mission_id  text references public.missions(id) on delete set null,
  action      text not null check (action in ('completed', 'skipped')),
  created_at  timestamptz not null default now()
);

create index if not exists mission_events_player_idx
  on public.mission_events (player_id, created_at desc);

-- Aplicația scrie direct în Postgres cu conexiunea de server.
-- Blocăm accesul public prin API-ul REST al Supabase (anon / authenticated).
alter table public.players enable row level security;
alter table public.missions enable row level security;
alter table public.mission_events enable row level security;

do $$
declare
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = role_name) then
      execute format('revoke all on public.players from %I', role_name);
      execute format('revoke all on public.missions from %I', role_name);
      execute format('revoke all on public.mission_events from %I', role_name);
      execute format('revoke all on sequence public.mission_events_id_seq from %I', role_name);
    end if;
  end loop;
end $$;

-- ============================================================
--  Misiuni (60)
-- ============================================================

insert into public.missions (id, text, category, sort_order) values
  ('guru-tibet', 'Convinge pe cineva să îți ceară sfaturi de viață ca și cum ai fi un guru spiritual care tocmai s-a întors din Tibet.', 'social', 1),
  ('metafore-bucatarie', 'Vorbește timp de 3 minute doar folosind metafore din bucătărie sau gătit, fără să recunoști că faci asta.', 'social', 2),
  ('pact-fratie', 'Convinge 2 persoane să facă un pact solemn de frăție/sororitate pe un șervețel umed sau pe un capac de bere.', 'social', 3),
  ('trei-nume', 'Prezintă-te cuiva nou (sau cuiva cu care n-ai mai vorbit de mult) folosind 3 nume complet diferite în aceeași conversație, ca și cum ar fi normal.', 'social', 4),
  ('porumbel-spate', 'Convinge pe cineva că ai văzut un porumbel care mergea cu spatele pe stradă azi și că e un semn.', 'social', 5),
  ('lingura', 'Ține un monolog pasionat de 45 de secunde despre cât de subestimată este o lingură banală.', 'social', 6),
  ('multumesc-x4', 'Fă pe cineva să îți spună „mulțumesc” de cel puțin 4 ori în mai puțin de 2 minute.', 'social', 7),
  ('refren-gresit', 'Convinge un grup de minim 3 persoane să cânte la unison refrenul unei piese complet greșite față de ce se aude pe fundal.', 'social', 8),
  ('vinde-inutil', 'Încearcă să „vinzi” un obiect complet inutil din cameră (o scobitoare, un dop, un șervețel) ca pe o investiție imobiliară de top.', 'social', 9),
  ('armistitiu', 'Vorbește cu cineva ținându-l serios de mână (sau de antebraț) ca și cum ați negocia un armistițiu istoric.', 'social', 10),
  ('alergie-ciudata', 'Convinge pe cineva că ai o alergie ciudată și foarte specifică (ex: la sunetul de chei sau la culoarea galben-muștar).', 'social', 11),
  ('high-five', 'Fă pe cineva să îți dea un „high-five” în aer, dar la final transformă-l într-o strângere de mână formală de afaceri.', 'social', 12),
  ('centaur', 'Cere-i cuiva o părere foarte gravă despre o dilemă ridicolă (ex: „Dacă un centaur are două busturi, poartă două sutien-uri sau o vestă?”).', 'social', 13),
  ('obiect-energetic', 'Convinge pe cineva să îți împrumute ceva pentru 10 secunde, apoi returnează-i obiectul spunând „Nu e ce-mi trebuie, e prea încărcat energetic”.', 'social', 14),
  ('plan-secret', 'Vorbește în șoaptă conspirativă timp de 1 minut despre un „plan” care nu există.', 'social', 15),

  ('cub-gheata', 'Pune un cub de gheață într-un pahar care nu e al tău, fără ca proprietarul să observe.', 'fizic', 16),
  ('un-picior', 'Stai într-un picior lângă cineva care vorbește serios, cel puțin 20 de secunde.', 'fizic', 17),
  ('linie-obiecte', 'Așază 3 obiecte mici (brichete, capace, șervețele) într-o linie perfect dreaptă pe o masă fără ca nimeni să observe ce faci.', 'fizic', 18),
  ('selfie-furat', 'Fă un selfie cu tine pe fundal și cu cineva care mănâncă sau bea, fără ca acea persoană să știe că apare în poză.', 'fizic', 19),
  ('schimba-pahare', 'Schimbă locul a două pahare identice sau similare de pe aceeași masă (verifică întâi să fie băuturi ok pentru ambii, fără surprize periculoase).', 'fizic', 20),
  ('clipit-lent', 'Clipește exagerat și lent de 5 ori la rând exact când cineva îți spune ceva important.', 'fizic', 21),
  ('spatele-la-grup', 'Stai cu spatele la grup timp de 15 secunde, uitându-te fix într-un colț al camerei, apoi întoarce-te normal ca și cum nimic nu s-a întâmplat.', 'fizic', 22),
  ('imita-postura', 'Fă pe cineva să își ajusteze hainele, părul sau postura imitând subtil ce face el.', 'fizic', 23),
  ('servetel-pe-umar', 'Pune un șervețel pe umărul cuiva și lasă-l acolo până își dă seama singur.', 'fizic', 24),
  ('pahar-gol', 'Ține un pahar gol în mână și mimează că bei din el de 3 ori în fața aceleiași persoane.', 'fizic', 25),

  ('cuvant-interzis', 'Fă pe cineva să spună cuvântul „banana”, „cartof” sau „pinguin” într-o propoziție care n-are nicio legătură cu subiectul.', 'limbaj', 26),
  ('corect-dar', 'Răspunde la 3 întrebări consecutive ale aceleiași persoane începând fiecare răspuns cu „Corect, dar...”.', 'limbaj', 27),
  ('ce-x3', 'Fă pe cineva să te întrebe „Ce?” de cel puțin 3 ori într-o conversație (vorbind neclar, schimbând brusc tonul sau oprindu-te la mijlocul frazei).', 'limbaj', 28),
  ('vers-strecurat', 'Strecoară versul unei melodii celebre într-o discuție serioasă, ca și cum ar fi gândul tău propriu.', 'limbaj', 29),
  ('campion-sah', 'Fă pe cineva să îți confirme o informație complet falsă despre tine (ex: „Știi că am fost campion județean la șah la 9 ani?”).', 'limbaj', 30),
  ('magnific-x5', 'Folosește cuvântul „magnific” sau „extraordinar” de 5 ori în 3 minute în conversații normale.', 'limbaj', 31),
  ('termina-propozitia', 'Fă pe cineva să termine propoziția în locul tău de două ori la rând.', 'limbaj', 32),
  ('accent-strain', 'Vorbește folosind un accent străin (franțuzesc, rusesc, ardelenesc, italian) timp de 2 minute, iar dacă te întreabă cineva, spune „Cum adică accent?”.', 'limbaj', 33),
  ('ai-dreptate', 'Fă pe cineva să îți spună „Ai dreptate” în legătură cu ceva absurd.', 'limbaj', 34),
  ('inteleg-perfect', 'Spune „Înțeleg perfect” după fiecare propoziție spusă de cineva timp de 1 minut, indiferent ce zice.', 'limbaj', 35),

  ('toast-stupid', 'Convinge 2 persoane să facă un „toast” pentru un motiv complet stupid (ex: „Pentru bateriile care țin telecomanda în viață”).', 'haotic', 36),
  ('curaj-diplomatic', 'Fă pe cineva să îți dea un shot sau o înghițitură din băutura lui, spunând că ai nevoie de „curaj diplomatic”.', 'haotic', 37),
  ('reculegere', 'Organizează un „minut de reculegere” de 10 secunde pentru o băutură vărsată sau pentru un snacks căzut pe jos.', 'haotic', 38),
  ('piatra-hartie', 'Convinge pe cineva să joace „Piatră, hârtie, foarfecă” pe miza unei înghițituri, fără niciun context anterior.', 'haotic', 39),
  ('cea-mai-proasta', 'Fă pe cineva să îți spună care e cea mai proastă decizie luată azi, apoi aplaudă-l discret.', 'haotic', 40),
  ('cheers-limba', 'Propune un „cheers” în grup în care toată lumea trebuie să spună „Noroc!” într-o altă limbă.', 'haotic', 41),
  ('schimba-bautura', 'Convinge pe cineva să schimbe băutura cu tine pentru 2 minute („doar pentru test de calitate”).', 'haotic', 42),
  ('nota-energie', 'Fă pe cineva să îți dea o notă de la 1 la 10 pentru „energia din cameră” în acest moment.', 'haotic', 43),
  ('poza-aragaz', 'Convinge 3 persoane să facă o poză de grup în care toți au expresia facială de „tocmai am uitat aragazul aprins”.', 'haotic', 44),
  ('film-prost', 'Fă pe cineva să îți povestească o întâmplare, iar la final spune „Asta sună ca începutul unui film prost”.', 'haotic', 45),

  ('compliment-minte', 'Convinge pe cineva să îți facă un compliment sincer, dar fă-l să creadă că tu i-ai sugerat asta prin puterea minții.', 'boss', 46),
  ('jos-langa-scaun', 'Așază-te pe jos (pe covor/canapea/trepte) lângă cineva care stă pe scaun și continuă discuția ca și cum ar fi cel mai firesc lucru din lume.', 'boss', 47),
  ('obiect-buzunar', 'Fă pe cineva să îți dea un obiect din buzunarul sau geanta lui fără să îi spui de ce ai nevoie de el.', 'boss', 48),
  ('propozitie-filozofica', 'Intră într-o conversație existentă, spune o singură propoziție profundă și filozofică, apoi pleacă imediat fără să mai zici nimic.', 'boss', 49),
  ('esti-ciudat', 'Fă pe cineva să îți spună „Ești ciudat” (sau echivalentul) de bunăvoie, zâmbind.', 'boss', 50),

  -- Misiuni adăugate pe 7 decembrie 2026
  ('loveste-alex', 'Lovește-l pe Alex (codiță și ochelari).', 'fizic', 51),
  ('trei-shoturi', 'Convinge o persoană să dea 3 shot-uri cu tine, fără ca tu să dai shot-ul.', 'haotic', 52),
  ('departe-la-vorbit', 'Convinge o persoană să vină cu tine să vorbiți ceva și mergi cât mai departe.', 'social', 53),
  ('haina-lui-rares', 'Mergi în camera lui Rares și pune o haină de-a lui pe tine până își dă seama.', 'haotic', 54),
  ('suvita-dariei', 'Taie-i Dariei o șuviță de păr fără să-și dea seama.', 'haotic', 55),
  ('tigara-rares', 'Dă-i o țigară lui Rares.', 'social', 56),
  ('tigara-dariei', 'Dă-i o țigară Dariei.', 'social', 57),
  ('tigara-alex', 'Dă-i o țigară lui Alex.', 'social', 58),
  ('hus-hus', 'La finalul fiecărei propoziții, timp de 2 minute, spune „Hus Hus”.', 'limbaj', 59),
  ('poveste-fictiva', 'Du-te la cineva pe care nu-l cunoști și fă-l să creadă că o poveste fictivă este reală.', 'boss', 60)

on conflict (id) do update set
  text = excluded.text,
  category = excluded.category,
  sort_order = excluded.sort_order;
