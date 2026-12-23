# Vukašin Riznić — Portfolio sajt — Beleške za nastavak rada

Ovaj fajl postoji da nova sesija (posle prebacivanja zbog tokena) razume šta je projekat, šta je urađeno i kako da nastavi. Piši/ažuriraj ovaj fajl kad god se nešto bitno promeni.

## O projektu

Lični portfolio sajt za **Vukašina Riznića**, web developera. Sajt će kasnije biti referenca sa vizit karte (`www.vukasinriznic.me`). Vlasnik ima i digital studio agenciju **VUAN / Afera Digital** (`www.aferadigital.rs`) — to je zaseban brend, ne meša se sa ovim portfoliom, ali se pojavljuje kao prvi social link.

**Glavna vizuelna referenca:** [dymasalfin.web.id](https://www.dymasalfin.web.id/) (UI/UX Designer portfolio). Struktura sekcija, layout i interakcije se ugledaju na taj sajt, ali sa **našim** brendom, bojama, fontovima i sadržajem — cilj je "inspirisano", ne 1:1 kopija. Korisnik VRLO ČESTO traži da se referentni sajt ponovo pogleda/izmeri pre nego što se nešto stilizuje po njemu — ne nagađaj vrednosti, izmeri ih (vidi tehniku ispod).

**Tehnika merenja reference:** referentni sajt je Vite/React SPA (ne Next.js) sa jednim JS bundle-om na `https://www.dymasalfin.web.id/assets/index-*.js`. Umesto da se DOM inspektuje element-po-element, često je BRŽE i PRECIZNIJE `fetch()`-ovati taj bundle direktno (`javascript_tool`) i `indexOf()`/`slice()` tražiti poznatu klasu ili tekst (npr. `"lg:w-[466px]"`, `"mix-blend-mode"`, `"difference"`) — minifikovan kod ali čitljiv, i otkriva TAČNE vrednosti (padding, transition, cubic-bezier krive, boje) direktno iz izvora, bez nagađanja iz computed stilova. Ovako su pronađeni: custom cursor (`mix-blend-mode:difference` + Framer spring), hover animacija strelice na project karticama (scale/opacity sa "bounce" cubic-bezier), i tačne dimenzije kartica (220/270/330px slika, padding vrednosti).

## Tech stack

- **Next.js** (App Router, Turbopack dev server) + **TypeScript** + **Tailwind CSS v4**
- **motion** (Framer Motion naslednik, `import { motion } from "motion/react"`) — animacije ulaska (fade+slide), accordion animacije u Services, i custom cursor (`useMotionValue`/`useSpring`)
- **gsap** + **@gsap/react** + **ScrollTrigger** — SAD SE AKTIVNO KORISTI (ranije "nije korišćeno", promenjeno ove sesije) — pokreće pin+scrub scroll animaciju u `About.tsx`. **VAŽNO:** `gsap.registerPlugin(useGSAP, ScrollTrigger)` — MORA da uključi i `useGSAP` u `registerPlugin`, ne samo `ScrollTrigger`, inače u Next.js/Turbopack okruženju može doći do desinhronizacije GSAP instance korišćene u hook-u vs. one koju ti importuješ (poznat izvor "animacija se uopšte ne pokreće" bagova).
- **lenis** — smooth scroll biblioteka, dodata ove sesije (`src/components/SmoothScroll.tsx`, montirana jednom u `layout.tsx`). Povezana sa GSAP ScrollTrigger preko `lenis.on("scroll", ScrollTrigger.update)` + `gsap.ticker.add(...)` (standardan, dokumentovan pattern). `lerp: 0.15` (podignuto sa default `0.1` na eksplicitan zahtev — korisnik je hteo BRŽI/manje "smoothovan" osećaj, ne sporiji — veći `lerp` = brže sustizanje cilja = manje laga).
- **lucide-react** v1.31 — ⚠️ **nema brend ikonice** (Github/Instagram/Linkedin su uklonjene iz paketa u ovoj verziji). Zato postoje custom SVG ikonice u `src/components/icons/social-icons.tsx`. `ArrowUpRight` iz lucide se i dalje koristi u par mesta koje NISU ekvivalent dugmićima (Work.tsx card preview overlay je bio, sad je i to `top-right.png`), ali **strelice u SVIM dugmićima (Header/Hero/CTA "Let's Talk"/"Let's collaborate"/"Start a Conversation") su `/top-right.png`, NE lucide** — korisnik je eksplicitno tražio ovo, probano je obrnuto (unifikacija na lucide `ArrowUpRight`) pa VRAĆENO na PNG jer mu se više dopada taj vizuelni stil (deblji stroke, bez paddinga).
- **Custom PNG ikonice** — `public/top-right.png` (crna strelica ↗, DEBEO stroke, BEZ paddinga u samoj slici — zauzima ceo 512×512 canvas) i `public/close.png` (crno X). Pošto PNG nema padding a lucide ima, ista nominalna veličina (npr. 18px) izgleda VIZUELNO KRUPNIJE kod PNG-a — zato su sve instance PNG strelice u dugmićima na kraju smanjene na **`width={12} height={12}`** (finalna vrednost, prošlo kroz 18→14→12px iteracije) da vizuelno odgovaraju prethodnoj lucide veličini. Na tamnoj pozadini: `className="invert"`.
- **SVG logo** (`src/components/Logo.tsx`) — logo VIŠE NIJE PNG. Ova sesija: originalni `public/images/Logo_black.png` (1024×1024, "V" sa circuit detaljima) je vektorizovan preko `potrace` npm paketa (privremeno instaliran, `npm install --no-save potrace`, pa uklonjen posle) — path podaci su ručno prekopirani u `Logo.tsx` kao `forwardRef<SVGSVGElement>` komponenta, `viewBox="234 254 553 517"` (isečen tačno na granice crteža, bez margine), `fill="currentColor"` (boja se kontroliše preko `text-*` klase na parent-u, npr. `text-white`). `public/images/Logo_black.png`/`Logo_white.png` VIŠE SE NE KORISTE u kodu (ostavljeni u `public/` kao asset, nisu obrisani).
- Fontovi: **Syne** (display/naslovi, `font-display`) + **Inter** (telo teksta, `font-sans`), učitani preko `next/font/google` u `src/app/layout.tsx`. Inter weights `["400","500","600"]`.

## Custom cursor (`src/components/Cursor.tsx`) — NOVO ove sesije

- Repliciran 1:1 sa dymasalfin.web.id (pronađen tačan izvorni kod u njihovom JS bundle-u, ne nagađan).
- 24×24px beli krug, `mix-blend-mode: difference` (invertuje boju ispod sebe — crno↔belo), `position: fixed`, `z-index: 99999`, `pointer-events: none`.
- Pozicija: `useMotionValue` + `useSpring({ stiffness: 400, damping: 28 })` iz `motion/react` — glatko prati kursor.
- Fade in/out (`opacity 0.2s`) na prvi `mousemove` / kad miš napusti `document`.
- **Isključen na touch uređajima** preko `window.matchMedia("(pointer: coarse)")` — VAŽNO: provera je u `useState(getIsTouch)` (lenji inicijalizator), NE `setState` unutar `useEffect`-a — eslint pravilo `react-hooks/set-state-in-effect` to zabranjuje (baca grešku pri lint-u ako se uradi pogrešno).
- **Globalno `* { cursor: none !important; }` u `globals.css`** — NUŽNO jer `cursor-pointer` Tailwind klasa na linkovima/dugmićima (eksplicitna vrednost na elementu) NADJAČAVA nasleđeni `cursor: none` sa `<body>`-ja, bez obzira na specifičnost. Bez ovog pravila, hover preko linkova/dugmadi bi vraćao sistemski pokazivač.

## Pokretanje dev servera

- Uvek koristi `mcp__Claude_Browser__preview_start` sa `name: "portfolio-dev"` (config u `.claude/launch.json`), **nikad Bash** za dev server.
- Port 3000 često drži server iz DRUGE (paralelne) chat sesije — `preview_start` u tom slučaju vraća grešku, ili automatski dodeli drugi port (proveri response, `port` polje). Ne pokušavaj da ubiješ tuđi proces.
- `preview_logs` je kumulativan bafer — stare greške ostaju vidljive zauvek. Ne veruj mu slepo, proveri stvarno stanje preko `javascript_tool`.

### ⚠️ NAJVAŽNIJI poznat problem (potvrđen VIŠE PUTA i ove sesije): `requestAnimationFrame` je zamrznut kad Browser pane nije prikazan

- Kad korisnikov Browser pane nije vidljiv/fokusiran na njegovoj strani, browser tretira taj tab kao "hidden" i **pauzira `requestAnimationFrame`** — standardno browser ponašanje za pozadinske tabove. Ovo pogađa SVE što se oslanja na rAF: **Framer Motion animacije, GSAP ticker (pa i ScrollTrigger scrub), i Lenis smooth scroll**.
- Simptom: `getComputedStyle()` na dinamički animiran element (opacity, transform/scale, boja) ostaje "zaglavljen" na početnoj vrednosti, ČAK I POSLE sekundi čekanja, ČAK I kad React/inline `style` atribut POKAZUJE ispravnu ciljnu vrednost (proveri `el.getAttribute('style')` — to JE ažurirano ispravno, samo se ne KOMPONUJE/render-uje vizuelno).
- Poklapa se sa `computer` alatom (`action: "screenshot"`) koji baca `"the Browser pane is not displayed, so the page is not compositing frames"`.
- **KAKO VERIFIKOVATI uprkos ovome:**
  1. **`element.getAttribute('style')` ili `.className` su UVEK pouzdani** — pokazuju šta je React/JS STVARNO postavio, čak i kad se to vizuelno ne renderuje. Ovo je dokaz da LOGIKA radi.
  2. **`getBoundingClientRect()` (layout/geometrija) JE pouzdan** za sinhrono komitovane DOM promene.
  3. Za GSAP ScrollTrigger konkretno: `ScrollTrigger.getAll()[0]` (posle privremenog `window.__ScrollTrigger = ScrollTrigger` exposure-a u kodu radi debug-a, OBAVEZNO ukloniti posle!) + ručni `ST.update()` poziv posle `window.scrollTo(...)` DAJE TAČAN, pouzdan rezultat (bypass-uje potrebu za pravim scroll event-om/rAF loop-om). Programski `window.scrollTo()` ili `dispatchEvent(new WheelEvent(...))` BEZ ručnog `ST.update()` NE ažurira pouzdano `ScrollTrigger` progress u ovoj test okolini (iako bi kod pravog korisnika sa mišem/trackpadom radilo normalno — to je razlika između "trusted" native scroll event-a i sintetičkog).
  4. Probano i Playwright (headless Chromium) kao alternativa — **headless (software render) je NEPOUZDAN za GPU-specifične bagove** (npr. clipping/tearing tokom CSS transform) jer nema pravi GPU; headed mod se NIJE mogao pokrenuti u ovoj sandboxed okolini (nema display sesije).
- **Ako korisnik kaže da nešto vizuelno ne radi kako treba, a sve tvoje provere pokazuju da JE ispravno — veruj korisniku, ne alatu.** Objasni transparentno da ne možeš vizuelno da potvrdiš.

### Tailwind v4 gotcha: `scale-*` klase koriste CSS `scale` svojstvo, NE `transform`

Otkriveno pri pravljenju hover animacije strelice na Work karticama: `transition-[transform_...]` ili arbitrary `[transition:...,transform_...]` NE animira `scale-50`/`scale-100` Tailwind klase, jer Tailwind v4 postavlja `scale: 0.5` kao SVOJU CSS `scale` property (native CSS, odvojeno od `transform`), ne kao `transform: scale()`. Transition MORA da cilja `scale`, ne `transform`, npr:
`[transition:opacity_0.28s_ease,scale_0.28s_cubic-bezier(0.34,1.56,0.64,1)]`.
Isto važi za `translate-*` (native CSS `translate` property) i `rotate-*`.

## Brend / identitet

- **Ime:** Vukašin Riznić, titula: Web Developer
- **Logo:** SAD SVG (`src/components/Logo.tsx`), vidi Tech stack sekciju gore.
- **Boje** (`src/app/globals.css`):
  - `--background: #fdfdfd`, `--foreground: #111111`, `--muted: #6b6b6b`, `--border: #e5e5e5`, `--ghost: #ececec`, `--surface: #f6f6f6`
  - `#efefef` — pozadinski tekst iza section heading-ova (hardkodovano u `SectionLabel.tsx`)
  - `#262626` — tamna pozadina (Services accordion otvoreno, About sekcija), hardkodovano, nije CSS varijabla
  - `#D3D3D3` — Services accordion opis paragraf (bilo `text-white/70`, promenjeno na eksplicitan zahtev)
  - `#525252` — CTA sekcija paragraf (bilo `text-muted`)
  - `#262626` — Work sekcija tag/bedž tekst (bilo `text-foreground` pa `text-muted`, finalno `#262626` sa `font-normal`)
- **Fontovi:** Syne za hero ime + section label pozadinski tekst; Inter (`font-sans`) svuda drugde uključujući section heading-ove i Services accordion naslove (namerno prebačeno sa Syne).
- **Font-weight na dugmićima:** SVI pravi dugmići (CTA "Start a Conversation", Hero "Let's collaborate", Header "Let's Talk" desktop+mobile, Work filter/social linkovi) su `font-normal` (400) — korisnik eksplicitno NIJE hteo bold/semi-bold tekst na dugmadima. Ovo NE važi za labele/tagove koji nisu klikabilni (ostavljeni kako jesu osim gde eksplicitno traženo).

## Struktura fajlova (`src/`)

```
app/
  layout.tsx       — root layout: fontovi, metadata, <SmoothScroll/> i <Cursor/> montirani ovde (jednom, globalno), body ima cursor-none
  page.tsx         — Header, Hero, Work, Services, About, CTA
  globals.css      — CSS varijable, cursor:none override, custom @keyframes (badge-dot-pulse)
components/
  Header.tsx       — nav bar
  Hero.tsx         — hero sekcija
  AvailabilityBadge.tsx — "Available for work" pill — backdrop-blur-sm + shadow-sm, custom badge-dot-pulse animacija (NE Tailwind animate-ping)
  ProfilePhoto.tsx
  SocialLinks.tsx  — VAŽNO: sad prima i `leading?: ReactNode` prop — kad je prosleđen, renderuje ga kao PRVU <li> u ISTOM <ul> (ne kao poseban sibling), sa `flex-col sm:flex-row sm:justify-between` da svi elementi (leading + social linkovi) budu ravnomerno raspoređeni kao JEDAN red. Koristi se u CTA.tsx da ime+avatar i social pilule budu 5 direktnih flex sibling-a.
  SectionLabel.tsx
  Services.tsx     — accordion, PRVA STAVKA SAD OTVORENA PO DEFAULT-U (`useState<number|null>(0)`, bilo `null`)
  Work.tsx         — VIDI detaljan opis niže, mnogo menjano ove sesije
  About.tsx        — VIDI detaljan opis niže, kompletno predizajnirano ove sesije (scroll-jack zoom+reveal animacija)
  Logo.tsx         — NOVO, SVG logo komponenta (forwardRef, fill=currentColor)
  SmoothScroll.tsx — NOVO, Lenis init + GSAP ScrollTrigger sync, montirana u layout.tsx
  Cursor.tsx       — NOVO, custom mix-blend-mode cursor, montirana u layout.tsx
  CTA.tsx          — VIDI detaljan opis niže, redizajnirano ove sesije
  icons/social-icons.tsx
lib/
  links.ts         — navLinks, socialLinks
  data.ts          — services[], projects[] — `projectFilters`/`ProjectFilter`/`category` polje OBRISANI ove sesije (kategorije uklonjene iz Work sekcije)
public/
  top-right.png, close.png
  cta-waves.svg    — NOVO, proceduralno generisan (sinusni talasi, 6 slojeva, 1920×900), pozadina CTA footer-a
  images/Logo_black.png, Logo_white.png (VIŠE SE NE KORISTE u kodu, samo asset), profile.png (koristi se u CTA name bedžu), vukasin_hero.png
```

## Redosled sekcija na stranici

`Header` (overlay) → `Hero` (`#home`) → `Work` (`#work`) → `Services` (`#services`) → `About` (`#about`) → `CTA` (`#contact`)

## About sekcija (`About.tsx`) — KOMPLETNO PREDIZAJNIRANO ove sesije, najkompleksniji deo

Korisnikov zahtev: kad sekcija uđe u viewport, "pinuje" se (ostaje na mestu) dok se logo zumira ka centru i fade-uje, a onda se otkriva veliki tekst — "portal zoom" scroll efekat.

**Trenutna implementacija** (posle DUGO iteracija i debug-ovanja — vidi upozorenje ispod):

```tsx
gsap.registerPlugin(useGSAP, ScrollTrigger);  // MORA useGSAP ovde, ne samo ScrollTrigger

useGSAP(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.timeline({
    scrollTrigger: {
      trigger: sectionRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: 1,
    },
  })
    .to(logoRef.current, { scale: 16, opacity: 0, ease: "power1.in", duration: 1 })
    .fromTo(textRef.current, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, ease: "power2.out", duration: 0.6 }, 0.85)
    .to(words, { opacity: 1, stagger: 0.08, ease: "none", duration: 0.5 }, 1.5);  // word-by-word reveal
}, { scope: sectionRef });
```

- Sekcija: `h-[300vh]` (300vh scroll prostor), unutra `sticky top-0 h-screen overflow-hidden` panel (NE GSAP `pin:true` — probano, izazvalo je iste bagove, vraćeno na CSS sticky pristup).
- Logo: `<Logo overflow-visible ... />` — **`overflow-visible` je OBAVEZNO** na SVG-u (SVG root elementi imaju implicitan `overflow:hidden` po spec-u, klipuje sopstveni sadržaj na CSS box tokom transform-a).
- Paragraf tekst je razbijen na pojedinačne `<span>` reči (`paragraphWords` niz), svaka počinje na `opacity-20`, GSAP ih redom "pali" do `opacity-100` sa stagger-om — efekat: prvo se ceo blok fade/scale-uje, ZATIM se reči redom osvetljavaju kako se nastavlja skrolovanje (poslednjih ~45% ukupnog skrol opsega).
- Tekst: `font-sans`, `text-[24px] sm:text-[42px] lg:text-[60px]` (finalna veličina posle više iteracija — 54→60px), `text-left`, u ISTOM kontejneru (`var(--name-width)`) kao Services sekcija.

**⚠️ Istorija bagova (VAŽNO da se ne ponove):**
1. "Logo se seče/nestaje na tren pri startu uvećavanja" — pokušano: `will-change-transform` uklonjen, `overflow-visible` dodat na SVG (ovo je pravo rešenje — SVG implicitni clip), `force3D:true` dodat pa uklonjen. Analiza video snimka (frame-by-frame, `ffmpeg` privremeno instaliran preko `@ffmpeg-installer/ffmpeg` npm paketa pa uklonjen) je pokazala ČIST vodoravan rez — potpis CSS clip granice, ne GPU tearing. **`overflow-visible` na `<Logo>` je fix.**
2. "Animacija se uopšte ne aktivira" — desilo se POSLE pokušaja restrukturiranja sticky/overflow-hidden DOM hijerarhije (razdvajanje u dva ugnježdena diva) — TA restrukturacija je bila loša ideja, VRAĆENO na jednostavan jedan-div sticky pristup.
3. "Animacija se triggeruje ali ništa se ne dešava" — uzrok: `gsap.registerPlugin(ScrollTrigger)` BEZ `useGSAP` u istom pozivu — u Next.js/Turbopack okruženju dovodi do desinhronizacije GSAP instanci. Fix: `gsap.registerPlugin(useGSAP, ScrollTrigger)`. Takođe pojednostavljen `gsap.matchMedia()` wrapper na običan `if (matches) return;` (manje "magije", manje mesta za skriveni bag).
4. Kad je korisnik rekao "ne vidim promenu" ili "ne radi" — VIŠE PUTA se ispostavilo da je GSAP/React logika BILA ispravna (potvrđeno preko `ScrollTrigger.getAll()[0]` + ručni `.update()`), a problem je bio isključivo rAF throttling u test okolini (vidi glavno upozorenje gore). Nauči lekciju: ne menjaj kod naslepo na osnovu "ne radi" bez prvo POUZDANO verifikovati (inline style/className, ne getComputedStyle).

## Work sekcija (`Work.tsx`) — MNOGO MENJANA ove sesije

- **Kategorije POTPUNO UKLONJENE** — filter dugmad (All/Web Design/Development) i category-bedž na kartici su OBRISANI (korisnik: "ne želimo kategorije"). `projectFilters`, `ProjectFilter` tip i `category` polje obrisani iz `lib/data.ts`. Komponenta je opet Server Component (nema više `useState`, `"use client"` uklonjen).
- Kontejner: `max-w-[1044px]` (finalna vrednost, prošlo kroz max-w-6xl → max-w-5xl → +20px).
- **Svaki projekat je bela kartica**: `bg-white p-[2px]` (razmak slika↔ivica kartice, bilo 12px), OŠTRE IVICE (border-radius: 0 na kartici I slici, `rounded-2xl`/`rounded-xl` uklonjeni na eksplicitan zahtev, referenca ima zaobljene ivice ali korisnik HOĆE oštre kod nas).
- Slika: `h-[220px] sm:h-[270px] lg:h-[330px]` — TAČNE vrednosti izmerene sa dymasalfin.web.id (fetch bundle, vidi tehniku merenja gore).
- Tekst blok ispod slike: `px-[14px] pt-[20px] pb-[24px] lg:px-[16px] lg:pt-[24px] lg:pb-[24px]` (padding fino podešavan nekoliko puta na zahtev — POVEĆAN pa SMANJEN nazad na 24px kad je korisnik rekao da je 40px previše).
- Naslov: `text-[24px] font-medium` (fiksno, bez responsive varijanti).
- Gap naslov↔tagovi: `gap-2` (8px).
- Tag/bedž pilule: `px-5 py-2 text-sm sm:text-base`, boja **`text-[#262626]`**, **`font-normal`** (prošlo kroz `text-foreground`→`text-muted`→`#262626`, weight `font-medium`→`font-normal` — korisnik: boja treba da bude ista "kao paragraf", weight smanjen jer Manrope "medium" sa reference vizuelno izgleda tanje od Inter "medium" iste nominalne vrednosti).
- **Hover animacija strelice na slici** — repliciran TAČAN kod sa reference (pronađen u JS bundle-u): beli krug `scale(0.5)→scale(1)`, `opacity:0→1`, transition `opacity 0.28s ease, scale 0.28s cubic-bezier(0.34,1.56,0.64,1)` ("bounce"/overshoot krivа), + tamni overlay preko slike `opacity:0→20%`. Ikonica unutra je **`/top-right.png`** (ne lucide `ArrowUpRight`, korisnik eksplicitno tražio "istu strelicu kao u dugmićima"). ⚠️ Prvi pokušaj je koristio `transition-[transform_...]` što NIJE animiralo `scale-*` klase — vidi Tailwind v4 gotcha gore.

## Services sekcija (`Services.tsx`) — accordion, nije menjano ove sesije osim default open state

- **Prva stavka (`openIndex = 0` na inicijalizaciji, bilo `null`)** — otvorena čim se sajt učita.
- Opis paragraf boja: `text-[#D3D3D3]` (bilo `text-white/70`).
- Za detaljnu istoriju accordion "zavesa" (curtain) pattern-a, sinhronizacije animacija (`ACCORDION_TRANSITION`/`ACCORDION_EASE_CSS` konstante), i poznatih bagova sa pozicijom naslova/slike — pogledaj git istoriju ili pitaj korisnika, ti detalji nisu menjani ove sesije pa nisu ponovo dokumentovani ovde (bili su u ranijoj verziji ovog fajla, i dalje važe ako se taj kod ne dira).

## CTA sekcija (`CTA.tsx`) — REDIZAJNIRANO ove sesije

- Heading "Have a project in mind?": `font-sans` (Inter, bilo Syne), `whitespace-nowrap`, `text-[28px] sm:text-[42px] lg:text-[64px]` (jedan red, prošlo kroz 54→60→64px).
- Heading+paragraf wrap-ovani u ZASEBAN `<div className="flex flex-col items-center gap-1">` (gap 4px) — odvojeno od badge/dugme razmaka (koji koristi `gap-6` na spoljnom kontejneru).
- Paragraf: `text-[20px] text-[#525252]` (bilo `text-muted`/text-base).
- Dekorativna crna tačka između paragrafa i dugmeta — DODATA pa UKLONJENA (korisnik nije hteo).
- Dugme "Start a Conversation": `font-normal`, strelica `/top-right.png` 12px.
- **Footer red kompletno restrukturiran**: border-top linija UKLONJENA. Ime "Vukašin Riznić" više NIJE običan tekst — sad je crn pill bedž sa `profile.png` avatarom (28px krug), koristi novi `leading` prop na `SocialLinks` (vidi gornji opis komponente) da bude 5. direktni flex sibling zajedno sa 4 social linka, svih 5 ravnomerno raspoređenih (`sm:justify-between`) u ISTOM `<ul>` — NE grupisano odvojeno (probano `justify-around` sa 2 grupe, korisnik pokazao referentni screenshot da pokaže da treba `justify-between` sa svih 5 kao pojedinačni elementi).
- Social link tekst: `font-normal` (bilo `font-medium`), `text-base` (16px, bilo `text-sm`/14px) — ovo utiče i na Hero.tsx vertikalni social bar jer dele istu komponentu.
- **Pozadina**: probana CSS `radial-gradient` "cloud" tekstura (više iteracija, kontrast prilagođavan preko lokalnog SVG rendera sa `sharp` PRE ubacivanja u kod) — korisnik NIJE voleo, VRAĆENO na čist `bg-surface`. Zatim korisnik sam generisao apstraktnu wave SVG ilustraciju preko [Haikei](https://app.haikei.app/) (predložio sam Haikei/unDraw/Storyset/Blush kao izvore besplatnih ilustracija, dao konkretne hex vrednosti za boje da odgovaraju `#F6F6F6` paleti) i sačuvao kao `public/cta-waves.svg` — OVO JE ZADRŽANO i naknadno REDIZAJNIRANO (proceduralno generisan noviji SVG, 6 slojeva sinusnih talasa, 1920×900 aspect ratio umesto originalnih 900×600, da bolje pokrije `object-cover` na visokoj/širokoj sekciji). Renderovan kao `<Image fill className="object-cover" />`, prvi element u sekciji, `aria-hidden`, sadržaj ima `relative` da ostane iznad.

## Header (`Header.tsx`)

- Desktop nav linkovi: `text-[16px]` (bilo `text-sm`/14px) + `hover:[text-shadow:0_2px_6px_rgba(0,0,0,0.35)]` (crna senka na hover, dodato ove sesije).
- "Let's Talk" dugme (desktop+mobile): strelica `/top-right.png` 12px, `font-normal`.

## AvailabilityBadge (`AvailabilityBadge.tsx`)

- `backdrop-blur-sm` + `shadow-sm` dodati na pill (frosted-glass efekat).
- Zelena tačkica: custom `badge-dot-pulse` CSS `@keyframes` (definisano u `globals.css`) umesto Tailwind default `animate-ping` — meko "disanje" (`scale(1)→scale(1.2)`) + pulsirajući `box-shadow` sjaj u boji tačkice, `cubic-bezier(0.45,0,0.55,1)`, 2.4s ciklus. Markup pojednostavljen na JEDAN `<span>` (bilo dva ugnježdena — prsten + tačka).

## Šta NIJE urađeno / sledeći koraci

1. **Prava slika u Services accordion-u** — i dalje "Preview" placeholder box.
2. **Prave slike projekata** (Work) — i dalje gradient+inicijali placeholder.
3. Socials link URL-ovi (`lib/links.ts`): Afera, Instagram, LinkedIn, GitHub — proveri da li i dalje važe.
4. Mobile menu nav linkovi u Header-u NISU dobili 16px/hover-shadow tretman (samo desktop nav je eksplicitno tražen).

## Sesija (2026-08-14, nastavak) — Work spacing + mobile responsivnost

### Work sekcija — sitno fino podešavanje
- Razmak naslov↔tagovi: `gap-2` → `gap-4` (16px).
- Slika: `220/270/330px` → `200/250/300px` (smanjena za mobile/sm/lg).
- Donji tekst blok padding: `pt-[20px] pb-[24px] lg:pt-[24px] lg:pb-[24px]` → `pt-[28px] pb-[32px] lg:pt-[32px] lg:pb-[36px]` (povećan na eksplicitan zahtev — "poveaj height donjeg dela, sliku smanji").

### `.claude/launch.json` — dodato `"autoPort": true`
Port 3000 je više puta bio zauzet (druga sesija ili zaostali proces). Dodato `autoPort: true` da `preview_start` automatski dodeli slobodan port umesto grešaka. Ostaje da radi i kad je 3000 slobodan.

### MOBILE RESPONSIVE PASS — otkriveno i ispravljeno više realnih bagova (ne test-okolina artefakti)

Korisnikov zahtev: sredi mobile prikaz da bude na nivou reference (dymasalfin.web.id), About/Services adaptirani na naš sadržaj. Metodologija: `getBoundingClientRect()`/`scrollWidth` vs `clientWidth` provera na 320px/375px umesto oslanjanja na screenshot (Browser pane je često bio nedostupan ovaj put — vidi ispod).

**Nađeni pravi bagovi (potvrđeno merenjem, ne pretpostavka):**

1. **Hero.tsx — horizontalni overflow na mobile.** `ProfilePhoto` kontejner je imao FIKSNU širinu `w-[32rem]` (512px) bez mobile varijante — na 375px ekranu je gurao stranicu u horizontalni skrol (~137px overflow, potvrđeno `scrollWidth` 444 vs `clientWidth` 375). Fix: `w-[19rem]` mobile baza (304px), pa `sm:w-[32rem] md:w-[40rem] lg:w-[47rem]` (svaki breakpoint pomeren za jedan korak naviše da napravi mesta mobile vrednosti).
2. **Hero.tsx — CEO donji blok (podnaslov "Web developer", opis, CTA dugme, social linkovi) je bio `hidden md:flex`** — na mobile se NIJE PRIKAZIVAO UOPŠTE, samo ime+slika. Fix: uklonjeno `hidden`, blok je sad uvek `flex`; na mobile je u normalnom flow-u (centriran, `text-center`), na `md:` prelazi u apsolutno pozicioniran overlay u donjem desnom/levom uglu (originalni desktop dizajn). Sekcija promenjena sa `h-screen` (uvek) na `md:h-screen` (mobile je sad `min-height` po sadržaju, ne fiksna 100vh, jer sadržaj sad ide u flow ispod slike).
3. **Hero.tsx — ime "Vukašin Riznić" preliva se van ekrana na uskim telefonima (320-360px).** Font `clamp(2.5rem,7vw,6rem)` ima minimum 40px koji je preširok za samu reč "VUKAŠIN" (7 slova, uppercase, `tracking-[0.11em]`) na 320px ekranu — merenjem potvrđeno da SAMA reč iznosi 334px (dostupno ~272px posle padding-a). Fix: clamp minimum spušten na `2rem` (32px) + `tracking-[0.11em]` na mobile smanjen na `tracking-[0.02em]` (pun `0.11em` tracking vraćen tek na `sm:`).
4. **Hero.tsx — negativni margin overlap slike preko imena** (`-mt-[63px]`, kalibrisan za desktop veličinu fonta) na mobile veličini fonta gotovo POTPUNO PREKRIVA drugi red imena (~74% teksta sakriveno). Fix: mobile-specifična `-mt-[10px]` (samo ~26% reda prekriveno, čitljivo), `sm:-mt-[63px]` i naviše nepromenjeno.
5. **Services.tsx — accordion opis paragraf `w-1/2` BEZ mobile varijante** — na mobile je tekstualna kolona bila upola preuska (rezervisano mesto za "Preview" box koji na mobile uopšte nije vidljiv, `md:flex`), zbog čega se SVAKA REČ prelamala u zaseban red (kontejner ~82px širok). Fix: `w-full` mobile/sm baza, `md:w-1/2` tek od desktop (gde Preview box postoji), font `text-base sm:text-xl` (bio fiksno `text-xl`).
6. **CTA.tsx — heading "Have a project in mind?" imao `whitespace-nowrap` bez mobile izuzetka** — na ≤360px ekranima tekst je bio doslovno "zalepljen" za ivice viewporta (0.8px margine na 360px), garantovano bi pravio horizontalni overflow na bilo čemu užem (320px iPhone SE potvrđeno merenjem). Fix: `whitespace-nowrap` premešten na `sm:whitespace-nowrap` (mobile sad sme da prelomi u 2 reda), font baza spuštena `28px→26px`.

**Provereno i POTVRĐENO ispravno (nije trebalo menjati):**
- Work kartice — već responsive (`sm:grid-cols-2`, fiksni image height po breakpointu), nema overflow na 320-375px.
- Header mobile hamburger meni — radi ispravno, nema overflow otvorenog dropdown-a.
- About sekcija (GSAP scroll-jack) — tekst/logo veličine već imaju mobile varijante (`text-[20px]`, `h-48 w-48` logo), nema horizontalnog overflow-a ni na 320px. Korisnik je i sam rekao da ova sekcija "nije teška za mobile" — potvrđeno, nije zahtevala strukturne izmene.

**Metodološka napomena za sledeću sesiju:** `computer` (screenshot) je VEĆINU ove sesije vraćao `"the Browser pane is not displayed"` grešku (vidi postojeće upozorenje o rAF gore — isti uzrok). Svi nalazi gore su potvrđeni isključivo preko `document.documentElement.scrollWidth` vs `clientWidth` (horizontalni overflow) i `getBoundingClientRect()` na pojedinačnim elementima — POUZDANO i bez potrebe za vizuelnim renderom. Za brzo skeniranje cele stranice na overflow, korisan pattern:
```js
document.querySelectorAll('body *').forEach(el => {
  const r = el.getBoundingClientRect();
  if (r.right > window.innerWidth + 5 || r.left < -5) { /* log offender */ }
});
```
Takođe: `preview_start`/`preview_list` je ovu sesiju bio nekonzistentan (vraćao je različit port pri svakom pozivu, stari `serverId` odmah "not found", nekoliko pokušaja nije uspelo da veže port uopšte) — na kraju je server ipak radio na standardnom `localhost:3000` uprkos tome što je `preview_start` prijavljivao druge portove. Ako se ovo ponovi, probaj direktno `http://localhost:3000` bez obzira šta alat vrati.

## Sesija (2026-08-15) — Hero.tsx dobio posebnu mobile verziju (sekcija-po-sekciju mobile rad)

Korisnik je pokazao screenshot mobile hero-a sa dymasalfin.web.id i tražio da naš Hero prati TAČNO taj redosled: slika (sa 2 social dugmeta levo i 2 desno, floating preko slike) → ime centrirano → podnaslov "Web developer" → paragraf → CTA dugme "Let's collaborate". Prethodni mobile fix (prošla sesija) je samo re-flow-ovao POSTOJEĆI desktop layout (ime+overlap-slika na vrhu, dugme/opis ispod) — ovo je bilo nedovoljno, korisnik je hteo suštinski DRUGAČIJI mobile layout.

**Rešenje: `Hero.tsx` sad ima DVA POTPUNO ODVOJENA DOM stabla** (ne samo responsive klase na istom markup-u):
- `<div className="... md:hidden">` — mobile: `ProfilePhoto` full-bleed (`h-[52dvh] w-full`), sa 4 `socialLinks` iz `lib/links.ts` renderovana kao floating pill dugmići (`absolute`, `bg-white/80 backdrop-blur-md`) pozicionirana preko slike na TAČNIM procentima izmerenim iz dymasalfin.web.id JS bundle-a (fetch-ovanog ranije ove sesije): `left-4 top-[18%]` / `left-2 top-[54%]` / `right-4 top-[26%]` / `right-2 top-[58%]`. Ispod slike: ime (dva `<span>` u `flex-col`, ISTI outline-stroke brend stil kao desktop — "Vukašin" belo sa crnom konturom, "Riznić" puno crno — SAMO layout je promenjen iz overlap-a u obično stacking), pa `h2` "Web developer", pa `p` opis, pa CTA dugme. Font imena: `clamp(2.25rem,11vw,3.5rem)` — testirano i POTVRĐENO da ne pravi overflow ni na 320px (iPhone SE širina).
- `<div className="hidden md:flex ...">` — desktop: originalni overlap dizajn (ime iznad, slika sa negativnim margin-om ispod/preko), vraćen na PRVOBITNU verziju od pre prošle mobile-fix sesije (ukinut mobile-flow kompromis koji više nije potreban jer mobile sad ima svoj potpuno odvojen markup).

**⚠️ KRITIČNA zamka na koju paziti ako se ovo opet menja — `--name-width` CSS varijabla:**
`nameRef` (ResizeObserver koji postavlja `document.documentElement.style.setProperty("--name-width", ...)`, korišćen kao `maxWidth` u Header/Work/Services/About/CTA) MORA biti zakačen na DESKTOP-ov ime `<span>` (onaj koji nosi tačnu, brend-relevantnu širinu imena), NE na mobile verziju. Razlog: koji god element ima `ref={nameRef}` dok je SAKRIVEN (`display:none` preko Tailwind `hidden`/`md:hidden`), `getBoundingClientRect()` vraća `width:0` — BEZ guard-a (`if (width > 0) setProperty(...)`) to bi postavilo `--name-width: 0px` i SRUŠILO layout svuda (sve sekcije koje koriste taj var kao `max-width` bi kolabovale na 0). Prvi pokušaj ove sesije je slučajno stavio `ref` na MOBILE span i OSTAVIO desktop span bez ref-a — desktop je "radio" jer je guard sprečio 0px, ali `--name-width` se NIKAD nije postavljao na desktop-u (ostajao prazan string → fallback `80rem`), tiho pogrešno. Ispravljeno: `ref={nameRef}` NAZAD na desktop wrapping `<span>` (linija sa `inline-flex flex-wrap items-baseline gap-x-6 ...`), mobile span nema ref. Guard (`if (width > 0)`) OSTAJE u `useLayoutEffect`-u kao bezbednosna mreža za oba slučaja.

### Cursor.tsx — pravi hydration mismatch bag, NAĐEN i ISPRAVLJEN (nezavisan od Hero izmena)

Dok se testiralo na mobile/touch emulaciji, Next.js dev overlay je prijavio "1 Issue" — `Uncaught Error: Hydration failed`. Uzrok: `const [isTouch] = useState(getIsTouch)` — `getIsTouch()` poziva `window.matchMedia("(pointer: coarse)")` DIREKTNO u lenjom inicijalizatoru. Na serveru (`typeof window === "undefined"`) uvek vraća `false` → server renderuje cursor `<div>`. Na klijentu, ako je pravi uređaj touch (`pointer:coarse`), inicijalizator ODMAH (pre prvog render-a/hidratacije) vraća `true` → cursor div se NE renderuje. Server i klijent HTML se ne poklapaju na prvom prolazu = hydration error, React baca celo SSR stablo i re-renderuje ceo klijent od nule (loš za performanse, i vidljiva greška u dev modu).

**Fix:** `useState(false)` (uvek isti default kao server) + `useEffect(() => setIsTouch(getIsTouch()), [])` da se prava vrednost postavi TEK POSLE mount-a (van hidratacionog prolaza, React to dozvoljava bez upozorenja). Cursor će se na touch uređaju pojaviti na tren pa nestati (1 frame) — prihvatljiv trade-off, standardan pattern za ovu klasu bagova.

**Napomena za sledeći put:** `read_console_messages` bafer u Browser pane-u je NEPOUZDANO "lepljiv" — posle fix-a i reload-a ISTOG taba, stara greška se i dalje prijavljivala (izgledalo je da fix ne radi). Tek u POTPUNO NOVOM tabu (`tabs_create` + `navigate`) se videlo da grešaka više nema. Ako se posle fix-a i dalje prijavljuje ista greška u konzoli, prvo probaj svež tab pre nego što posumnjaš da fix nije upalio.

## Sesija (2026-08-15, nastavak) — Hero mobile finalizacija + Header/nav kompletan redizajn

Nastavak prethodne Hero mobile sesije, sekcija-po-sekciju fino podešavanje na eksplicitan zahtev korisnika ("mobile je gotovo").

### Hero.tsx — mobile foto tretman (VIŠE ITERACIJA, važno razumeti zašto)
- Slika kontejner: `h-[52dvh] w-full overflow-hidden` (NE `aspect-[5/3]` — taj pristup je probican pa ODBAČEN jer korisnik je hteo TAČNU repliku referentnog sajta koji koristi `height:52dvh` + gradient-fade, ne aspect-ratio crop).
- **Beli gradient overlay preko slike** (repliciran iz dymasalfin.web.id bundle-a, `linear-gradient` sa `color-mix(in srgb, var(--background) X%, transparent)` stop-ovima) — stapa fotografiju sa pozadinom na vrhu i dnu umesto tvrde ivice. Finalne vrednosti stop-ova (posle fine-tune-a): `var(--background) 0%, ...90% 4%, ...40% 10%, transparent 18%, transparent 50%, ...45% 66%, ...90% 84%, var(--background) 100%` — GORNJI deo prelaza namerno STEGNUT (0-18% umesto originalnih 0-28%) jer je korisnik primetio da kosa/vrh glave prebrzo nestaje u belo.
- ⚠️ **Pogrešan pokušaj koji NIJE upalio (ne ponavljati):** pomeranje slike NAVIŠE (wrapper `-top-12 h-[calc(100%+3rem)]`) da bi se "otkrilo više kose" — matematički izgleda ispravno (croppuje vrh source slike), ALI u praksi je odseklo DEO STVARNE KOSE (slika nema mnogo praznog prostora iznad glave) i pogoršalo problem. Korisnik je eksplicitno ispravio: **"trebalo je da je pomeriš dole, ne gore"**. Ispravno rešenje je bilo: (1) vratiti sliku na plain `<ProfilePhoto>` bez wrapper pomeraja, (2) stegnuti gradient da brže postane proziran pri vrhu (vidi gore), (3) tek onda mala `translate-y-3` (12px NADOLE, ne wrapper-trik) za fино poravnanje. **Lekcija: kad korisnik kaže "pomeri dole" a ti si pomerio gore misleći da je ekvivalentno — NIJE, proveri sa njim smer pre nego što pretpostaviš da je matematika intuitivna.**
- Ime "Vukašin Riznić" — OSTAJE ispod slike (već uspostavljeno prošle sesije, korisnik je samo tražio potvrdu/reformulaciju zahteva).
- Razmaci između ime/podnaslov/paragraf/dugme: kontejner `gap-6` (24px) baza, ali korisnik je SAM (preko hook/linter editing, vidi system-reminder poruke) doterao pojedinačne elemente sa `-mt-*` overRide (npr. `-mt-7`/`-mt-10` na h2, `-mt-3`/`-mt-5` na p) — OVO SU NAMERNE korisnikove izmene, ne diraj ih nazad na uniform gap bez pitanja.
- Dugme "Let's collaborate" (mobile): promenjeno iz `inline-flex` (shrink-to-fit) u `flex w-full max-w-[280px] justify-center`, `py-[14px]`, dodat `shadow-[0_4px_5px_rgba(0,0,0,0.2)]` — replika reference dugmeta (široko, ne kompaktno).
- Floating social dugmići i "chest-up" foto framing i dalje važe kako je opisano u prethodnoj sekciji ("Hero.tsx dobio posebnu mobile verziju").

### Header.tsx — kompletno redizajniran (mobile top bar + dropdown meni)
- **`position: fixed`** na mobile (bilo `absolute`) — nav sad ostaje vidljiv tokom celog skrolovanja kroz sajt, sa `bg-background` (čvrsta pozadina, ne providna). Desktop OSTAJE `sm:absolute sm:bg-transparent` (overlay preko Hero-a, nepromenjeno, namerno).
- Visina fiksirana na `h-16` (64px) na mobile (`sm:h-auto` vraća desktop na padding-based visinu). Hero mobile sekcija dobila `pt-16` da sadržaj ne ide ispod fiksnog nav-a.
- Layout: `flex justify-between` na mobile (bilo CSS grid) sa `px-5` (20px, isti kontejner konvencija kao ostatak mobile sajta), `md:grid md:grid-cols-[auto_1fr_auto]` za desktop (nepromenjeno).
- **AvailabilityBadge** — VIŠE PUTA menjano ovo veče: prvo custom kompaktna mobile-only verzija (kvadratić + "Available" tekst, bez pulsa) → korisnik je na kraju tražio da mobile bude **IDENTIČNO desktop-u** (ista `<AvailabilityBadge/>` komponenta svuda, ista `badge-dot-pulse` animacija, isti okrugli — NE kvadratni — indikator). `AvailabilityBadge.tsx` sad ima tekst samo **"Available"** (bilo "Available for work" — PAŽNJA: ovo je DELJENA komponenta, koristi je i CTA.tsx sekcija na dnu sajta, pa se skraćeni tekst odrazio i tamo). Finalni padding/font na zahtev: `text-[13px] px-[10px] py-[6px]` (bilo `text-sm px-5 py-2.5`).
- **Hamburger ikonica** — zamenjena sa lucide `Menu`/`X` (instant swap) na CUSTOM 3-bar SVG-manje strukturu (`motion.span` × 3, `framer-motion` `animate` prop) koja se glatko morphuje u X: gornja i donja linija rotiraju ±45° i translatuju 7px ka centru (gap-[5px] + 2px visina bara = 7px matematika da se linije poklope u tačan X), srednja linija fade+shrink na `opacity:0 width:0`.
- **Dropdown meni** — redizajniran da liči na dymasalfin.web.id mobile meni TAČNO (izmeren iz njihovog bundle-a ranije ove sesije): svaki link ima `text-[18px] font-medium` + opciono brojčani indikator `[N]` (`text-[12px] font-semibold text-[#a2a2a2]`) — brojevi dolaze IZ STVARNIH PODATAKA (`projects.length`, `services.length` iz `lib/data.ts`), NE hardkodovano. "About" i "Contact" nemaju brojčani indikator (nemaju smisla kao "liste"). UKLONJEN je prethodni "Let's Talk" CTA dugme unutar dropdown-a i duplirani AvailabilityBadge (reference ih nema, korisnik potvrdio da prati referencu tačno). Linkovi razdvojeni `border-b border-border` (svetlo siva, `#e5e5e5` — NAMERNO vraćeno sa `#525252` posle probe, korisnik je hteo istu boju kao linije između linkova, ne tamniju). Dodat isti `border-b border-border` na DNU celog menija.
- **"Curtain" animacija otvaranja** — `{open && <div>}` (instant mount/unmount) zamenjeno sa `AnimatePresence` + `motion.div` (`initial/animate/exit` na `height: 0 → "auto"` + `opacity`, `duration:0.4 ease:[0.22,1,0.36,1]`) — isti pattern koji već postoji u `Services.tsx` accordion-u (dokazano pouzdan). Padding je na UNUTRAŠNJEM div-u, `overflow-hidden` na SPOLJAŠNJEM (motion) div-u — inače height:"auto" animacija ne kliruje ispravno.
- ⚠️ **Otkriveno ovde: Framer Motion `animate` na `opacity`/`rotate`/`width`/`height` RADI ispravno u ovoj test-okolini uprkos poznatom rAF-zamrznut problemu** (potvrđeno: dropdown se ispravno MOUNT-uje i UNMOUNT-uje posle exit animacije, screenshot je pokazao ispravan hamburger→X). Ovo je RAZLIČITO od GSAP+ScrollTrigger+Lenis slučaja (koji JESTE bio zaglavljen) — verovatno zato što motion/react koristi Web Animations API (kompozitorska nit) za jednostavne transform/opacity animacije, koji nije podložan istom throttling-u kao `gsap.ticker`/`requestAnimationFrame` pozivi na glavnoj niti. **Za buduće debug-ovanje: probaj prvo Framer Motion animacije direktno (screenshot posle kratkog `wait`), GSAP scrub animacije zahtevaju `tl.progress()` trik iz ranije sekcije.**

## Sesija (2026-08-16) — Deploy, SEO/prevod na srpski, telefon+QR, `/projekti` stranica, container-width saga

Vrlo duga sesija, više odvojenih tema. Redosled ispod prati hronologiju.

### Git + Vercel deploy — sajt je SAD LIVE
- Repo inicijalizovan ovde (projekat RANIJE nije bio pod git kontrolom), povezan na `https://github.com/vukasinriznic/portfolio-bussiness`, branch `main`. Push radi normalno (`git push origin main`), GitHub Credential Manager na Windows-u je već autentifikovan (nije trebalo ručno podešavanje).
- Vercel projekat je povezan preko GitHub integracije — svaki push na `main` automatski triggeruje novi deploy.
- ⚠️ **NAUČENA LEKCIJA (skupa):** prvi push je SRUŠIO Vercel build sa TS greškom (`ease: number[]` nije `Easing` tip koji Framer Motion očekuje) u `Hero.tsx` `item`/`itemText` varijantama — greška se NIJE videla lokalno jer `next dev` ne radi pun type-check, samo `next build` (koji Vercel pokreće) to radi. Fix: `as const` na te objekte (isti pattern kao već postojeći `ACCORDION_TRANSITION` u `Services.tsx`). **Od tog trenutka: `npm run build` se pokreće LOKALNO pre SVAKOG push-a, bez izuzetka** — jeftinije je uhvatiti grešku ovde nego čekati Vercel da padne.
- `.gitignore` je već bio ispravan (node_modules, .next, .env* itd. isključeni) — nije trebalo dirati.

### Favicon — crni logo na beloj pozadini sa zaobljenim uglovima
- `src/app/icon.png` (512×512), `apple-icon.png` (180×180, OSTAO kvadratan namerno — iOS sam maskira ikonice svojim zaobljenjem, dupliranje efekta bi izgledalo čudno), `favicon.ico` (48×48, u stvari PNG bajtovi samo sa `.ico` ekstenzijom — moderni browseri to prihvataju bez problema, sniffuju sadržaj a ne ekstenziju).
- Generisano lokalno preko `sharp` (kompozicija: `public/images/Logo_black.png` preko belog `rounded-rect` SVG pozadine, `qrcode` paket privremeno instaliran/deinstaliran za QR generaciju — vidi ispod). NIJE ostalo kao zavisnost u `package.json`.
- Padding oko loga na kraju smanjen na ~6% (od originalnih ~16-18%) — "uveličaj da se uklapa u standard" zahtev, favicon treba da čita čitljivo i na 16×16px.
- Border-radius NIJE CSS — mora biti "upečen" u alfa kanal same PNG slike (browser chrome samo prikazuje sliku kakva jeste, ne primenjuje svoj radius). Proveravano preko `sharp` raw pixel alpha čitanja na uglovima (0 = providno, potvrđeno), NE vizuelno (preview u chatu je na beloj pozadini pa se providno stapa sa belim i "ne vidi se" razlika — to je artefakt prikaza, ne bag).

### SEO + prevod na srpski — RAĐENO SEKCIJA PO SEKCIJU, uz odobrenje pre ubacivanja
Korisnikov METODOLOŠKI zahtev koji VAŽI ZA SVAKI NAREDNI SLIČAN ZADATAK: **prvo pošalji predlog teksta/izmene, sačekaj "ubaci"/"može" pre nego što diraš kod.** Ovo je ponovljeno više puta ovu sesiju kao eksplicitan workflow.
- `layout.tsx`: `lang="sr"` (bilo `en`), `metadata` prošмного prošireno — `metadataBase`, Open Graph (`og:title/description/url/image/locale=sr_RS/type`), Twitter card (`summary_large_image`), JSON-LD `Person` schema (`@type:Person`, `sameAs` sa svim social linkovima) ubačen kao `<script type="application/ld+json">` u `<body>`. OG slika: `/images/vukasin_hero.png` (kvadratna, 1254×1254 — nije posebno kreirana 1200×630 verzija, radi ali nije idealna proporcija za sve platforme ako se ikad bude doterivalo).
- **Hero**: paragraf i CTA dugme prevedeni ("Dizajniram i razvijam brze, pristupačne sajtove i web aplikacije koje su jednostavne za korišćenje i napravljene da traju." / "Započnimo saradnju"). "Web developer" NAMERNO OSTAJE na engleskom (korisnikova odluka — u IT industriji u Srbiji se taj termin ne prevodi). Alt tekst na profilnoj slici: "Vukašin Riznić — Web Developer" (bilo samo ime).
- **Navbar**: `lib/links.ts` `navLinks` prevedeni — Work→**Projekti**, Service→**Usluge**, About→**O meni**, Contact→**Kontakt** (korisnik je EKSPLICITNO tražio "Projekti" umesto mog predloga "Radovi"). Header dugme "Let's Talk"→"**Pišite mi**", `aria-label` hamburgera→"Otvori/zatvori meni". ⚠️ `Header.tsx` `navCounts` mapa (brojevi u dropdown meniju) je KEYED PO LABELU (`Projekti: projects.length` itd.) — ako se label ikad opet menja, MORA se menjati i ovaj key, inače brojčani indikator nestaje nečujno (nema greške, samo se `navCounts[link.label]` vrati `undefined` i uslov `!== undefined` postane false).
- **Work/Projekti sekcija**: `SectionLabel` watermark "Portfolio"→"**Projekti**", heading "/Selected Work"→"**/Moji projekti**" (korisnikov eksplicitan izbor). Placeholder sadržaj kartica (nazivi projekata, tagovi) NAMERNO OSTAVLJEN na engleskom — čeka prava data, nema smisla prevoditi pa ponovo menjati.
- **Services/Usluge**: watermark "Service"→"Usluge", heading "/Service"→"/Usluge", "Preview" placeholder label→"Pregled". Naslovi usluga (Web Design, Web Development, E-Commerce, Performance & SEO, Maintenance & Support) NAMERNO OSTAJU na engleskom (korisnikova odluka nakon što sam predložio da su to univerzalno prepoznatljivi IT termini, "SEO" nema ni pravi prevod) — SAMO opisi ispod su prevedeni na srpski.
- **About**: tekst potpuno prepisan (ne samo preveden) za SEO — "Kao web developer, gradim sajtove i web aplikacije kod kojih dizajn i funkcionalnost rade zajedno, uz pažnju na svaki detalj od prve ideje do gotovog proizvoda." Korisnik je EKSPLICITNO tražio da NEMA crte (—) u tekstu — "izgleda kao da je AI generisano". **Zapamti ovo kao opšte pravilo stila za budući copy na ovom sajtu: izbegavaj em-dash, piši kao jedna prirodna rečenica.** `paragraphWords` niz u `About.tsx` mora se ručno razbiti reč-po-reč (koristi se za scroll-reveal animaciju) — ne zaboravi ovo pri budućim izmenama teksta te sekcije. Korisnik je posle SAM menjao veličinu fonta (30px→32px) preko editora, samo pushovano.
- **CTA**: heading "Have a project in mind?"→"**Imate projekat na umu?**", paragraf prepisan ("Bilo da vam treba nov sajt, redizajn postojećeg ili samo imate ideju koju želite da razvijemo zajedno, tu sam da pomognem da ona zaživi." — opet BEZ crte), dugme "Start a Conversation"→"**Započnimo saradnju**" (korisnik je namerno hteo ISTU frazu kao Hero dugme radi doslednosti/pamćenja, ne novu formulaciju).
- `AvailabilityBadge.tsx` sad ima `fullTextOnMobile` prop — mobile Header prikazuje kratko "Dostupan", CTA (i desktop svuda) prikazuje puno "Dostupan za saradnju". Bez ovog prop-a bi se ILI svuda skratilo ILI svuda produžilo — korisnik je hteo razliku PO KONTEKSTU, ne po breakpoint-u čisto.

### Services accordion — klik na otvoren item ga sad i zatvara
Ranije: `onClick={() => { if (!isOpen) setOpenIndex(index); }}` — klik na već otvoren item nije radio ništa (samo X dugme je zatvaralo). Fix: `onClick={() => setOpenIndex(isOpen ? null : index)}` — pravi toggle.

### Telefon + QR poziv kartica (zamenjeno Instagram dugme)
Korisnikov zahtev: umesto Instagram social linka, dugme "Telefon" koje na MOBILE odmah zove broj, a na DESKTOP-u prikazuje QR karticu za skeniranje telefonom.
- `lib/links.ts`: Instagram entry zamenjen sa `{ label: "Telefon", href: "tel:+381655339481", icon: "phone" }`.
- `public/qr-phone.png` — generisan preko `qrcode` npm paketa (PRIVREMENO instaliran `npm install --no-save qrcode`, generisan `tel:+381655339481` QR kod, PA UKLONJEN `npm uninstall qrcode` — nema traga u `package.json`). Boja `#111111` (naša `--foreground`) na beloj pozadini.
- `SocialLinks.tsx` restrukturiran: novi `SocialLinkItem` sub-komponenta po linku, sa `isPhone` granom — `onClick` proverava `window.matchMedia("(hover: hover) and (pointer: fine)").matches` (ISTA tehnika kao touch-detekcija u `Cursor.tsx`, sad ponovo iskorišćena) da odluči da li da `preventDefault()` + otvori QR `AnimatePresence` karticu (desktop) ili pusti prirodan `tel:` klik (mobile/touch).
- ⚠️ **PRAVI BAG nađen i ispravljen po korisnikovom prijavljivanju:** `onMouseEnter`/`onMouseLeave` NISU imali istu `canHover()` proveru kao `onClick` — na mobile-u tap na link ponekad okine sintetički `mouseenter` event (browser kompatibilnost), što je otvaralo QR karticu na dodir umesto da telefon odmah pozove. Fix: `canHover()` helper funkcija izvučena i primenjena na SVA TRI handler-a (`onClick`, `onMouseEnter`, `onMouseLeave`). **Opšta lekcija: kad god se hover/touch grana radi ručno (ne čisto CSS `:hover`), SVAKI event handler koji učestvuje mora imati IDENTIČNU proveru, ne samo onaj "glavni" (`onClick`).**
- Hero.tsx mobile floating social dugmići (odvojen hardkodovan markup, NE koristi `SocialLinks.tsx`) su TAKOĐE ažurirani — `mobileSocialIcons`/`mobileSocialPosition` mape keyed po labelu, "Instagram"→"Telefon" key promena, i `target="_blank"`/`rel` uslovno `undefined` za `tel:` link (ne bi imalo smisla `_blank` na poziv).
- **Afera link** — ikonica promenjena na Instagram stil (`icon: "instagram"`) JER ĆE USKORO voditi na Afera Digital-ov Instagram profil, ALI href ZASAD OSTAJE `aferadigital.rs` sajt — Instagram profil za taj brend još nije napravljen. **Kad korisnik pošalje taj URL, promeni SAMO `href` u `lib/links.ts`, icon je već tačan.**

### Social linkovi — hover animacija (probano više varijanti, korisnik odabrao)
Finalna verzija: `hover:-translate-y-0.5 hover:shadow-md` (lift + mekana senka) na pilulama. Verzija sa "icon krug se puni crnom bojom na hover" je PROBANA pa EKSPLICITNO ODBAČENA — korisnik je rekao "bez 2". Ne vraćaj to bez pitanja.

### "Pogledaj sve projekte" dugme + nova `/projekti` stranica
- Work sekcija dobila belo/crno-tekst dugme na dnu (referenca: screenshot koji je korisnik poslao) — `bg-white text-foreground font-semibold`, STROGO suprotno od standardnih crnih dugmadi na sajtu.
- Nova ruta `src/app/projekti/page.tsx` — modelovana po `dymasalfin.web.id/work` (BEZ filtera All/Real Project/Exploration, korisnik eksplicitno nije hteo filtere): "Nazad" dugme (lucide `ArrowLeft`, vodi na `/`) + `AvailabilityBadge` gore, `/Svi projekti` heading + broj projekata (Srpska pluralizacija: `projectWord()` helper, 1=projekat, 2-4=projekta, 5+=projekata, NE zaboravi izuzetke za 11-14), grid kartica (**3 kolone na `lg`**, širi od homepage-ovog 2-kolonskog grida — namerno, ovo je "vidi sve" stranica), pa ISTA `<CTA/>` komponenta na dnu (reuse, ne duplirano).
- `ProjectCard.tsx` izdvojen iz `Work.tsx` u zaseban fajl — koriste ga i homepage Work sekcija i `/projekti`, uvek sinhronizovani.
- Dugme "Pogledaj sve projekte" u `Work.tsx` sada `href="/projekti"` (bilo `#` placeholder).

### ⚠️⚠️ CONTAINER WIDTH SAGA — najvažniji arhitekturni nalaz ove sesije, PROČITAJ AKO DIRAŠ ŠIRINE SEKCIJA
Korisnik je više puta (3 kruga fine-tuning-a) prijavio da `/projekti` i CTA social red imaju DRUGAČIJU (užu) širinu nego Hero/Services. Kopalo se kroz TRI ODVOJENA UZROKA, redom kako su nađeni:

1. **`Hero.tsx` glavni desktop kontejner je koristio `max-w-6xl` (1152px, FIKSNO)** dok su Services/About/CTA-social koristili `var(--name-width, 80rem)` (JS-izmerena vrednost, obično ŠIRA). Fix: Hero prebačen na isti `var(--name-width)` pattern.
2. **`CTA.tsx` je imao `px-5 sm:px-10` padding na SAMOJ `<section>`**, dok je Services imao padding na UNUTRAŠNJEM `<div>` KOJI TAKOĐE nosi `maxWidth` style. Isti CSS var je zato davao RAZLIČIT efektivan rezultat — `width:100%` unutar padded parenta se računa OD content-box-a parenta (padding VEĆ oduzet), pa je `var(--name-width)` cap retko i uspevao da ograniči bilo šta (dostupan prostor je već bio uži nego cap). ⚠️ **Negative-margin trik (`-mx-5 sm:-mx-10` da se "pobegne" iz parent padding-a) NE RADI za ovo** — `width:100%`/`w-full` se RAČUNA prema containing-block content-box-u BEZ obzira na sopstveni margin elementa (margin utiče na POZICIJU/render, ne na % width bazu). Jedini ispravan fix: padding mora biti NA ISTOM elementu koji nosi `maxWidth`, ne na pretku. Restrukturirano: padding premešten sa `<section>` na unutrašnje content blokove.
3. **`/projekti` stranica NE renderuje `Hero.tsx`** — pa `--name-width` NIKAD nije bio setovan tamo (JS koji ga postavlja živeo je ISKLJUČIVO u Hero-u). Prvi pokušaj fix-a: hardkodovan `max-w-[80rem]` na `/projekti` — RADILO je na test viewport-u (1280px) ali je BILO POGREŠNO jer `--name-width` NIJE fiksna vrednost — Hero-ovo ime koristi `clamp()` font-size koji RASTE sa širinom ekrana, pa na širokom monitoru (testirano 1920px) prava vrednost postaje ~1378px, ZNATNO šira od 80rem/1280px fallback-a. Korisnik je ovo primetio na screenshot-u (home vs projekti social red, vidljivo uža na projekti). **PRAVI fix:** izvučena `NameWidthSync.tsx` — nevidljiva (`invisible fixed -z-50`) TAČNA kopija Hero desktop imena (isti font/tracking/breakpoint-ponašanje), mount-ovana JEDNOM u `layout.tsx` (root, radi na SVAKOJ stranici) umesto u `Hero.tsx`. Hero više NE nosi ovu odgovornost (ref/effect uklonjeni odatle). Testirano na 375px/1280px/1920px — SVUDA se `--name-width` i sva mesta koja ga koriste (Hero, Services, CTA social, `/projekti` × 3 kontejnera) poklapaju TAČNO na pixel.

**Ako se ikad doda NOVA sekcija/stranica koja treba da deli ovu širinu:** samo koristi `style={{maxWidth: "var(--name-width, 80rem)"}}` + `mx-auto` NA ISTOM elementu koji nosi i horizontalni padding (px-5/px-10) — ne razdvajaj ih na roditelj/dete. `NameWidthSync` garantuje da će var uvek biti tačno postavljen bez obzira koja je stranica trenutno aktivna.

### Dugmad — dosledna hover animacija
"Započnimo saradnju" (Hero×2, CTA) i "Pišite mi" (Header desktop) dobili isti `hover:-translate-y-0.5 hover:shadow-md` kao "Pogledaj sve projekte" dugme (`transition-colors`→`transition-all` da se i transform/shadow animiraju, ne samo boja).

## Sesija (2026-08-17) — Kontakt forma, load/scroll animacije svuda, Lenis nav-scroll, SEO (sitemap/canonical/Afera Digital)

### `/kontakt` stranica + prava funkcionalna forma (Resend email)
- Nova ruta `src/app/kontakt/page.tsx` + `src/components/ContactForm.tsx` (client) + `src/app/api/contact/route.ts` (POST handler).
- Polja: ime i prezime, email, budžet (bedževi koji se biraju, NE dropdown — `PillGroup` sub-komponenta u `ContactForm.tsx`), hitnost (isto bedževi), kratak opis. Budžet/hitnost su `useState` kontrolisani (NE native `<select>`), pa validacija mora biti ručna (`showValidation` state) jer HTML5 `required` ne radi na custom dugmićima.
- Slanje ide preko **Resend** (`resend` npm paket, INSTALIRAN trajno ovaj put — ostaje u `package.json`, za razliku od `qrcode`/`sharp` koji su bili privremeni). API key u `.env.local` kao `RESEND_API_KEY` — **ne sme se commit-ovati** (već pokriveno sa `.env*` u `.gitignore`, provereno `git check-ignore`). ⚠️ **Ja (Claude) NE SMEM da unosim API ključeve/tokene ni kad korisnik to eksplicitno traži** — pravilo bez izuzetka, korisnik mora sam da nalepi u fajl. Ovo se ponovilo 2x ovu sesiju (korisnik je insistirao "ubaci slobodno", odgovor ostaje isti).
- Odredište: `vukasin.afera@gmail.com` (hardkodovano u `route.ts` kao `TO_EMAIL`), `from: "Portfolio kontakt <onboarding@resend.dev>"` (Resend sandbox domen), `replyTo` = email posetioca. **Resend sandbox ograničenje**: dok se ne verifikuje sopstveni domen, sme se slati SAMO na email kojim je nalog registrovan — zato je korisnik namerno registrovao Resend nalog baš sa `vukasin.afera@gmail.com`.
- **Testirano kraj-do-kraja i POTVRĐENO da radi** (korisnik je primio test mejl) — vidi ispod u "napomene za oprez" o testing gotchas koje su usporile ovo testiranje.
- Dizajn forme prošao kroz VIŠE rundi izmena u istoj sesiji: veličina teksta (20px→16px), border-radius (rounded-3xl→rounded-md, "skoro oštre ivice"), boja pozadine forme (belo→`#262626` kao About sekcija→NAZAD na belo sa `border border-[#525252]` 1px), pozadina cele stranice (belo→`#262626`→NAZAD na `#F6F6F6`/`bg-surface` sa `/cta-waves.svg` talasima kao na CTA sekciji), social red na dnu prebačen da koristi `var(--name-width)` "veliki kontejner" umesto uskog `max-w-3xl` forme. **Trenutno finalno stanje**: svetla pozadina sa talasima, bela forma sa tankim border-om, input polja ISTE boje kao forma ali sa `border-border` da se vizuelno razdvoje.
- Avatar u social redu (bedž "Vukašin Riznić") je imao bag: `object-cover` bez `object-position` seče vrh glave na kružnom cropu (izvor slike `profile.png` je 1024×1536 portret, centriran crop pokazuje sredinu tela ne lice). Probano `object-top` fix — **korisnik je tražio da se VRATI kako je bilo** ("vrati sliku kao sto je bila pre nego sto smo je dirali"), pa je `object-cover` bez `object-top` OSTAO finalno stanje na `CTA.tsx` i `kontakt/page.tsx`. Ne diraj ovo opet bez pitanja.
- Sva 4 primarna dugmeta ("Započnimo saradnju" ×3, "Pišite mi") sada vode na `/kontakt` umesto `#contact`/`mailto:`.

### Load + scroll-reveal animacioni sistem — NOVA arhitektura, koristi se SVUDA
Korisnik je tražio da se load/scroll animacije modeluju po `https://www.dymasalfin.web.id/`. **Tehnika koja je upalila**: umesto nagađanja, inspektovan je live DOM tog sajta preko `javascript_tool` — Framer Motion ostavlja inline `style="opacity:...; transform:...; transition:..."` na elementima, pa se TAČNE brojke mogu pročitati direktno (`document.querySelectorAll('[style*="translateY"]')` itd.). **Ovo je opšta tehnika vredna ponavljanja** kad god treba da se "izmeri" tuđa animacija umesto nagađanja.
- Nađene tačne vrednosti sa referentnog sajta: `opacity:0→1`, `transform:translateY(28px)→none`, `transition: 0.7s cubic-bezier(0.22, 1, 0.36, 1)`, stagger ~80ms između elemenata u nizu.
- Novi `src/lib/motion.ts` — deljene konstante `fadeUp` (y:28, duration:0.7, ease:[0.22,1,0.36,1]), `staggerContainer` (staggerChildren:0.08, delayChildren:0.05), `viewportOnce` ({once:true, amount:0.2}).
- Novi `src/components/motion/`: `Reveal.tsx` (pojedinačan fade-up na scroll, `whileInView`), `RevealGroup.tsx` + `RevealItem.tsx` (stagger grupa, roditelj+deca preko `variants`), `LoadGroup.tsx` (isto kao RevealGroup ali `initial/animate` — okida se NA MOUNT, ne na scroll, za elemente iznad fold-a poput header-a).
- ⚠️ **`Reveal`/`RevealGroup`/`RevealItem` su `"use client"` komponente ALI mogu da se importuju i renderuju iz SERVER komponenti** (Next.js composition pattern) — zato `/projekti/page.tsx` i `/kontakt/page.tsx` (koje imaju `export const metadata`, moraju ostati server komponente) i dalje mogu da koriste animacije bez konverzije cele stranice u `"use client"`.
- ⚠️ **`Reveal` NEMA `as` prop** — renderuje se uvek kao `motion.div`. Za `<h1>`/`<h2>` NE menjaj tag (gubi se semantika/SEO), nego wrap-uj: `<Reveal><h2>...</h2></Reveal>` (div oko heading-a, ne heading zamenjen div-om).
- Primenjeno na: **Hero** (load animacija usklađena na iste brojeve kao ostatak sajta — bila je `y:24, ease:[0.16,1,0.3,1]`, sad `y:28, ease:[0.22,1,0.36,1]`), **Header** (novi mount-triggered load animacija za bedž/nav/dugme, PRVI PUT dodato — pre nije imao nikakvu animaciju), **Work** (naslov→kartice stagger→dugme), **Services accordion** (VIDI POSEBNO ispod, drugačije od ostalih), **CTA** (bedž→naslov/paragraf→dugme→social red), **`/projekti`** (naslov+brojač→kartice stagger), **`/kontakt`** (naslov+paragraf→forma→social red), i top bar-ovi ("Nazad"+"Dostupan za saradnju" na `/projekti` i `/kontakt`, preko `LoadGroup`+`RevealItem`, ISTI mount-pattern kao Header). **About namerno NETAKNUT** — zadržava svoj poseban GSAP scroll-jack tretman, ne treba ga ujednačavati.
- **Services accordion ima DRUGAČIJI pattern od svega ostalog**: korisnik je eksplicitno tražio "kartica po kartica dok skrolujem" — svaki red ima SVOJ `whileInView` (nezavisan IntersectionObserver), NE deljen roditelj-stagger. Ovo je namerno drugačije od `RevealGroup`/`RevealItem` patterna (koji sve stagger-uje odjednom kad RODITELJ uđe u view) — testirano na uskom viewport-u (500px) da se potvrdi nezavisno okidanje po redu, ne svi odjednom.
- **Bag nađen i ispravljen**: `Header.tsx` je koristio `var(--name-width, 80rem)` fallback koji se na prvom render-u (pre nego što `NameWidthSync` izmeri pravu vrednost) razlikuje od stvarne izmerene vrednosti i do ~100px na širokim monitorima — izgledalo je kao "trzanje/bag" kad se sadržaj header-a pomeri udesno čim se JS izvrši. Fix: dodata CSS `transition-[background-color,max-width] duration-300 ease-out` na header, pretvara nagli skok u glatku tranziciju.

### Lenis smooth-scroll za klik na navbar linkove
Ranije: klik na `#work`/`#services`/`#about`/`#contact` je koristio browser default instant skok (Lenis se koristi SAMO za wheel/touch skrol, ne za anchor klikove po default-u).
- Novi `src/lib/lenis.ts` — čuva referencu na aktivnu Lenis instancu (`setLenis`/`getLenis`), postavlja se iz `SmoothScroll.tsx` na mount/unmount.
- `Header.tsx` `handleNavClick` presreće klik, `e.preventDefault()`, poziva `lenis.scrollTo(target, {offset, duration, easing})` — sa fallback-om na `scrollIntoView({behavior:"smooth"})` ako Lenis nije dostupan (npr. `prefers-reduced-motion`, SmoothScroll se tad uopšte ne mount-uje).
- `offset: -HEADER_HEIGHT - 16` (80px) da sekcija ne bude sakrivena ispod fiksnog mobile header-a.
- Korisnik je tražio "isto kao na dymasalfin.web.id" — INSPEKCIJA je pokazala da TAJ sajt koristi NATIVNI `scroll-behavior:smooth` (ne Lenis/custom lib), sa ručnim offset-om (~95px). **Odlučeno da OSTANE na Lenis-u** (ne prebacivati na native) jer bi native smooth-scroll bio nekonzistentan sa Lenis-ovom custom fizikom koja već vodi SVE ostalo skrolovanje na sajtu — isti krajnji UX rezultat (glatko skrolovanje + header clearance), bolji mehanizam za OVAJ sajt.
- Posle korisnikovog feedback-a "vise smooth, easing in & out": dodato `duration: 1.4` i custom `easing: (t) => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2` (easeInOutCubic) — NAMERNO drugačija kriva od `[0.22,1,0.36,1]` ease-OUT koji se koristi svuda drugde za load/scroll-reveal, jer ease-in-out daje taj "plovljiv" osećaj specifično za scroll-to-section, ne za reveal-on-enter.

### SEO dodaci: sitemap, robots, canonical, Afera Digital signali
- `src/app/sitemap.ts` i `src/app/robots.ts` — Next.js file-convention rute, generišu `/sitemap.xml` i `/robots.txt` automatski (`MetadataRoute.Sitemap`/`MetadataRoute.Robots` tipovi). Sadrže sve 3 rute (`/`, `/projekti`, `/kontakt`).
- Novi `src/lib/site.ts` — `SITE_URL` konstanta izvučena iz `layout.tsx` (bila lokalna `const siteUrl`), sad deljena između `layout.tsx`, `sitemap.ts`, `robots.ts`. **Domen potvrđen od korisnika: `https://www.vukasinriznic.me`** (kupiće ga uskoro, još nije live).
- `alternates: { canonical: "/" }` / `"/projekti"` / `"/kontakt"` dodato u sva 3 `metadata` exporta — sprečava da Vercel-ov `*.vercel.app` preview domen (koji uvek postoji uporedo sa pravim domenom) razvodni SEO signal kao "duplirani sadržaj".
- **Afera Digital je korisnikova SOPSTVENA firma** (ne tuđa, potvrđeno pitanjem) — korisnik želi da se njegov portfolio poveže sa pretragom "aferadigital". Firma NEMA sopstveni sajt, SAMO Instagram. Urađeno: `personJsonLd.worksFor` dodat, social link labela `lib/links.ts` promenjena sa "Afera"→"**Afera Digital**" (i `Hero.tsx` `mobileSocialPosition` mapa ključ ažuriran da se poklapa). ✅ **AŽURIRANO u sledećoj sesiji istog dana**: pravi Instagram handle je `@afera.digital` (`https://www.instagram.com/afera.digital/`) — `href` promenjen svuda (`lib/links.ts`, `layout.tsx` `sameAs` + `worksFor.sameAs`). Preporuka za username data korisniku pre nego što je napravio profil: izbegavaj `-` (Instagram ne dozvoljava), izbegavaj `.rs` TLD stil (izgleda kao pogrešno ukucan sajt), preferiraj tačku nad donjom crtom za čitljivost — korisnik je probao `aferadigital` (zauzeto) pa otišao na `afera.digital`.
- SEO impact iskreno objašnjen korisniku: sitemap/robots/canonical su "housekeeping" (brže/pouzdanije indeksiranje), NE ranking boost sami po sebi. Najveći sledeći lever bi bio pravi sadržaj (opisi projekata umesto placeholder teksta) i backlink-ovi, ne dalji meta tag tweaking.
- **Nije urađeno (spomenuto, nije implementirano)**: OG slika je i dalje kvadratna (1254×1254) umesto idealnog 1200×630 landscape formata za deljenje linkova na Facebook/LinkedIn/Twitter.

## Sesija (2026-08-17, nastavak) — Mobile animacioni bagovi (video analiza), FastAPI, Afera Digital Instagram, responsive fix-evi

### ⚠️⚠️ MOBILE ANIMACIJA JANK — dva stvarna bag-a nađena preko analize video snimka, PROČITAJ AKO DIRAŠ REVEAL ANIMACIJE
Korisnik je poslao `.mp4` snimak ekrana telefona gde je Hero dugme "sec kalo" (jank/flicker), kartice na Work/`/projekti` se NISU otkrivale jedna po jedna (izgledale su već potpuno vidljive kad uđu u ekran), i accordion redovi su takođe "sekli". **Tehnika koja je otkrila uzrok**: pošto `Read` alat ne može da čita video fajlove, PRIVREMENO je instaliran `ffmpeg-static` (`npm install --no-save ffmpeg-static`, isti "temp install → koristi → deinstaliraj" pattern kao ranije za `sharp`/`qrcode`), preko njega izvučeni frejmovi na 20-25fps za sumnjive delove snimka (`ffmpeg -ss <start> -t <trajanje> -vf "fps=N" ...`), pa vizuelno pregledani frejm-po-frejm preko `Read` alata. **Ovo je opšta tehnika vredna ponavljanja za bilo koji budući "izgleda da seče/buguje" izveštaj koji dolazi kao video** — screenshot alat ne hvata tranzicije, ali izvučeni frejmovi to rešavaju.

Nađena DVA odvojena, stvarna uzroka:

1. **CSS `transition-all` na ISTOM elementu koji nosi Framer Motion `variants`** — Services accordion red (`motion.div variants={fadeUp}` + `className="... transition-all ${ACCORDION_EASE_CSS} ..."`) i Hero mobile "Započnimo saradnju" dugme (`motion.a variants={item}` + `className="... transition-all hover:..."`) su OBA imala Framer-ov JS-driven opacity/transform I CSS `transition-all` na jednom te istom DOM elementu. Browser je pokušavao da animira ISTU promenu preko dva sistema odjednom → vidljivo treperenje/posivljivanje teksta (crni tekst prolazi kroz sivu fazu jer opacity nakratko "poskoči" umesto monotono da raste). **Fix: RAZDvoji u DVA elementa** — spoljašnji `motion.div` NOSI SAMO `variants={fadeUp}` (bez ijedne CSS transition/hover klase), a unutra plain `<div>`/`<a>` nosi SVE stilove/hover efekte/CSS transition nepromenjeno. Primenjeno na `Services.tsx` (red omotan u dodatni `motion.div`) i `Hero.tsx` (mobile dugme omotano u `motion.div`, `<a>` unutra ostaje plain). **PRAVILO ZA UBUDUĆE: NIKAD ne stavljaj `variants`/`animate` Framer Motion prop DIREKTNO na element koji ima i CSS `transition-*` klasu (pogotovo `transition-all`) — uvek ih razdvoji u wrapper + child.** `Reveal`/`RevealGroup`/`RevealItem`/`LoadGroup` komponente iz `src/components/motion/` ovo već rade ispravno by design (uvek renderuju ČIST wrapper div bez ikakvih drugih klasa) — bag se desio SAMO na dva mesta gde je Framer Motion ručno (bez tih helper komponenti) stavljen direktno na već-stilizovan element.
2. **`viewportOnce.margin` (dodat u prošloj sesiji da spreči teoretski "instant scroll skip" bag) je pravio DRUGI, gori problem**: `margin: "20% 0px 20% 0px"` je terao IntersectionObserver da okine animaciju dok je element JOŠ UVEK ~160px ISPOD vidljivog dela ekrana — na brzom mobilnom skrolu (realan flick gest), cela 0.7s animacija bi se ZAVRŠILA pre nego što element uopšte uđe u vidno polje, pa je izgledalo kao da kartice "samo iskoče" gotove, bez ikakvog fade-up efekta. **Fix: margin UKLONJEN, vraćeno na originalni `{ once: true, amount: 0.2 }`** (ista vrednost koja je RANIJE ovog dana testirana i potvrđena kao ispravna, PRE margin eksperimenta). Pošto SAV skrol na sajtu ide kroz Lenis (koji UVEK interpoluje frame-po-frame, nikad instant skok), teoretski "stuck forever" edge-case koji je margin trebalo da reši se REALNO ne dešava kroz normalno korišćenje sajta — bio je to nepotreban trade-off. **Ako se ikad ponovo razmišlja o margin/amount podešavanjima za `viewportOnce`, imaj na umu ovaj trade-off: veći margin = manje šanse za "zaglavljen" element, ALI i veća šansa da se animacija completely odigra OFF-SCREEN i bude nevidljiva korisniku na brzom skrolu.**

### Ostale izmene ove sesije
- **CTA naslov**: "Imate projekat na umu?" → "**Treba vam web sajt?**" (korisnik dao smer "nesto tipa treba vam web sajt", odobrio direktno bez dodatnih opcija).
- **Web Development opis** (`lib/data.ts`): dodat pomen FastAPI-ja — "Brzi, responzivni sajtovi i web aplikacije izrađeni pomoću modernih alata poput React-a, Next.js-a i FastAPI-a." (korisnik dao TAČAN tekst, ubačen bez izmena).
- **`/kontakt` mobile font veličine**: naslov 56px→**32px** na mobile (`sm:text-[56px]` ostaje za desktop), paragraf 20px→**16px** (`sm:text-[20px]`), sav sadržaj forme (labele, input polja, bedževi, dugme) 16px→**14px** (`sm:text-[16px]`) — sve preko standardnog Tailwind mobile-first pattern-a (base klasa = mobile, `sm:` prefiks = desktop).
- **`/projekti` naslov umanjen**: 40px/64px/80px (mobile/sm/lg) → **32px/56px** (mobile/sm, lg tier uklonjen) — sad se poklapa sa veličinom naslova koju već koriste Work/Services sekcije, radi doslednosti.
- **"Afera Digital" pilula na uskim ekranima**: ispod **372px** širine ekrana prikazuje se skraćeno "**Afera**" (bez "Digital") da se izbegne prelom teksta u dva reda unutar pilule (korisnik poslao screenshot bag-a). Implementirano preko Tailwind arbitrary breakpoint-a `hidden min-[372px]:inline` na `<span>` koji sadrži " Digital" deo teksta, SAMO u `SocialLinks.tsx` (deljena komponenta za CTA/`/kontakt`/desktop Hero social red). **Hero-ov MOBILE floating bedž sistem je NAMERNO netaknut** — on je odvojena, hardkodovana implementacija u `Hero.tsx` (ne koristi `SocialLinks.tsx`), pa korisnikov zahtev "svuda osim u hero" je automatski ispunjen bez dodatnog koda. Referenca: iPhone 15 viewport = 393px (iznad praga, prikazuje puno ime), iPhone SE = 375px (takođe iznad).
- **Instagram klik pokazuje "popup blocking" traku** — korisnik prijavio, ANALIZIRANO i POTVRĐENO da NIJE bag u kodu: `SocialLinks.tsx` koristi potpuno standardan `<a target="_blank" rel="noopener noreferrer">`, identičan LinkedIn/GitHub linkovima koji rade bez problema. Upozorenje dolazi od SPECIFIČNOG browsera/aplikacije korisnika (ne standardni Chrome/Safari), van naše kontrole. Korisnik odlučio da OSTAVI `target="_blank"` kako jeste (ponuđena alternativa — ukloniti `target="_blank"` — ODBIJENA).
- Sve iz ove sesije JE pushovano (commits `d16e572`, `0c4366f`, `039fcd6`) — `.env.local` sa `RESEND_API_KEY` OSTAJE lokalno, nikad se ne commit-uje (potvrđeno gitignored).

## Sesija (2026-08-20) — Pravi projekti, redizajn kartica, performance cleanup, font/hydration debugging

### Pravi projekti ubačeni (napokon, umesto placeholder-a)
- `src/lib/data.ts` `projects` niz sad ima **7 pravih projekata**, svaki sa `title`, `tags` (2 taga, na engleskom kao i naslovi usluga — namerno), `image` (path u `public/projects/`), `url` (link ka live sajtu), i opciono `featured: true`.
- **Podaci prikupljeni sa**: GitHub repo liste (`github.com/vukasinriznic?tab=repositories`) preko `WebFetch` za opise/tehnologije, i live sajtova (Matiola, Patriot Winery) direktno preko `WebFetch` pošto GitHub repo nije imao opis za njih. Live URL-ovi za svaki repo nađeni preko pojedinačne repo stranice ("Website" polje u About sidebar-u) — **NE VEROVATI SLEPO tom polju**: TahoService je imao MRTAV Railway link tamo (`tahoservice-production.up.railway.app` → 404), ispravan je bio u README-u (`tahoservice.onrender.com`, sad sa `/login` putanjom po korisnikovom finalnom linku). **Uvek proveri `curl -I` / HTTP status pre nego što ubaciš eksterni link u kod.**
- Konačna lista (redosled u `data.ts`): Ancora (`ancora-ai.vercel.app`, featured), Matiola (`matiola-flowershop.vercel.app`, featured), Patriot Winery (`patriot-winery.webflow.io`, featured), Elevation Worship (`elevationworshiphome.webflow.io`), TahoService (`tahoservice.onrender.com/login`), Provenance (`provenance-blockchain-vukasinriznic.webflow.io`, featured), TealFather (`tealfather.webflow.io`).
- **MealMuse je POTPUNO uklonjen** (bio je u ranijoj verziji liste) — korisnik eksplicitno tražio da se izbaci, i slika `mealmuse.png` obrisana iz `public/projects/` (ne samo unfeatured, stvarno izbrisan iz podataka i sa diska).
- `Work.tsx` (početna) prikazuje SAMO `projects.filter(p => p.featured)` (trenutno: Ancora, Matiola, Patriot Winery, Provenance — Elevation Worship je bio featured pa je ZAMENJEN Provenance-om po korisnikovom zahtevu). `/projekti` stranica prikazuje SVE (`projects` bez filtera), sa ispravnom srpskom pluralizacijom broja projekata.

### `ProjectCard.tsx` redizajniran — prave slike, klik vodi na live sajt
- Placeholder gradijent+inicijali UKLONJEN, zamenjen pravim `next/image` screenshot-om (`fill`, `object-cover object-top`).
- **Ceo card je sad `<a href={project.url} target="_blank" rel="noopener noreferrer">`** (ranije `<article>`, nije bio klikabilan) — `group` klasa premeštena sa `article` na `a` da hover efekti i dalje rade.
- **Odnos slike menjan VIŠE PUTA ovu sesiju** (istorija bitna ako se opet dira): prvo `aspect-[11/5]` (2.2:1, tačan odnos svih screenshot-ova, BEZ sečenja ali "prekratko" po korisniku) → korisnik eksplicitno tražio VEĆU visinu ali rekao "visinu ne diraj, samo širinu" kad sam pokušao da promenim mehanizam merenja visine na jednom drugom mestu (Services, vidi ispod) → **finalno: `aspect-video` (16:9 ≈ 1.78)**, blagi kompromis (umereno sečenje sa strane umesto ozbiljnog, dovoljno visoka kartica).
- **Oštrina slika — pravi uzrok bio je DVOSTRUK**: (1) `sizes` prop je pretpostavljao pogrešan broj kolona za grid u kom se kartica NALAZI (Work.tsx ima 2 kolone, ne 3 kao default) → sad `Work.tsx` prosleđuje `sizes="(min-width: 640px) 62vw, 100vw"`, `/projekti` koristi default `"(min-width: 1024px) 42vw, (min-width: 640px) 62vw, 100vw"` — **oba SVESNO uvećana ~1.25-1.3x iznad "sirovog" CSS width-a kartice** da kompenzuju `object-cover` efekat kad je odnos kontejnera (16:9) UŽI od odnosa slike (2.2:1) — u tom slučaju `object-cover` skalira sliku PREMA VISINI kontejnera, što zahteva ŠIRU sliku nego što `sizes` (koji računa samo CSS širinu) inače komunicira Next-u, pa bez ovog uvećanja Next šalje suviše malu (mutnu) verziju. **OVO JE OPŠTI PRINCIP vredan pamćenja: kad god je `object-cover` kontejner UŽI od prirodnog odnosa slike, `sizes` mora biti veći od kontejnerove sirove CSS širine, faktor ≈ (odnos_slike / odnos_kontejnera).** (2) Next.js 16 default `images.qualities` je SAMO `[75]` (breaking change), pa je `quality={90}` prop bio TIHO odbačen dok nisam dodao `images: { qualities: [75, 90] }` u `next.config.ts`.
- Sve ovo primenjeno i na Work.tsx-ovu upotrebu ProjectCard-a (featured kartice na početnoj) i na `/projekti`.

### Services accordion — preview slike umesto "Pregled" teksta
- `lib/data.ts` `services` niz sad ima `image` polje po usluzi, mapa u REDOSLEDU koji je korisnik dao: Web Design→provenance, Web Development→tahoservice, E-Commerce→dajpeticu (bilo matiola, promenjeno 2026-09-28 na korisnikov zahtev), Performance & SEO→elevationworship, Maintenance & Support→tealfather.
- `Services.tsx` preview kutija (desno od naslova kad je accordion item otvoren) sad renderuje `<Image src={service.image} .../>` umesto `<span>Pregled</span>`.
- **Korisnikovo pravilo, ZAPAMTI**: "možeš menjati ŠIRINU kutije, visinu NE DIRAJ" — visina MORA ostati `top-6 bottom-6 lg:top-[48px] lg:bottom-[48px]` (rasteže se da popuni visinu otvorene kartice, ZAVISNA od dužine opisa teksta). Širina je uvećana sa `w-40 lg:w-56` (160/224px) na `w-52 lg:w-72` (208/288px). **Pokušao sam prvo da promenim NA `aspect-[11/5]` + `top-1/2 -translate-y-1/2` (fiksni odnos, centrirano) — korisnik je to EKSPLICITNO odbio i tražio da se vrati.** Ne ponavljaj tu grešku — ako opet zatreba veća/manja slika, diraj SAMO `w-*` klase, nikad `top-*`/`bottom-*`/`aspect-*` na ovoj kutiji.
- Pošto visina VARIRA (zavisno od teksta), a širina je fiksna, kutija ima RAZLIČIT odnos širina/visina po usluzi → isti "sizes mora biti veći od sirove širine" princip kao gore, ali OVDE nema jednog tačnog faktora (menja se po stavci) — rešeno grubom silom: `sizes="1024px"` (fiksna velika vrednost, dovoljna za bilo koju realnu kombinaciju širine/visine na ovoj kutiji, Next će svakako kapirati na stvarnu rezoluciju izvorne slike).
- Kutija je bila PRETESNO uz X (zatvori) dugme (`right-[80px]` ostavljalo samo ~2px razmaka) — pomerena na `right-[105px]` (27px razmak, izmereno i potvrđeno). Naslov usluge (`<span>`) max-width uvećan da prati (`md:max-w-[calc(100%-325px)] lg:max-w-[calc(100%-425px)]`) da se ne preklapa sa slikom.
- Testirano da je i dalje `hidden md:block` (nema slika na mobile-u, po zahtevu).

### Performance/memory cleanup
- Obrisano: `public/next.svg`, `globe.svg`, `window.svg`, `vercel.svg`, `file.svg` (default `create-next-app` boilerplate, NIKAD korišćeni), `public/images/Logo_black.png`, `Logo_white.png`, `logo.svg` (ostaci iz perioda kad je pravljen favicon, `Logo.tsx` komponenta koristi INLINE SVG path, ne ove fajlove — favicon fajlovi `icon.png`/`apple-icon.png`/`favicon.ico` u `src/app/` su već generisani, ovi source fajlovi više nisu potrebni).
- `clsx` npm paket uklonjen (`npm uninstall clsx`) — proverio `grep` da se nigde ne koristi u `src/`.
- `Cursor.tsx` mousemove/mouseleave listener-i dobili `{ passive: true }`.
- ⚠️ **VAŽNO OTKRIĆE**: `public/projects/` (prave screenshot slike projekata) **NIKAD nije bio pushovan na GitHub pre ove sesije** — sve prethodne izmene vezane za projekte su bile samo lokalne, live Vercel sajt do sada UOPŠTE nije imao prave slike/podatke. Sad je konačno commit-ovano i pushovano.
- Razmatrao sam i odbacio: kompresiju `vukasin_hero.png` (1.16MB, koristi se i kao OG/Twitter slika) — zaključio da OG slika NE utiče na brzinu sajta za posetioce (samo je preuzimaju social-media crawleri kad generišu preview linka, ne redovni korisnici), pa to NIJE realan "performance" problem vredan rizika diranja profilne fotografije. Ako se ikad želi manji OG payload, napraviti POSEBAN, manji fajl za OG tagove, ne dirati `vukasin_hero.png` koji se koristi i na stranici (kroz `next/image`, već optimizovan na serve-u).
- Razmatrao i odbacio: prepisivanje `Header.tsx` scroll+`getBoundingClientRect()` dark-mode detekcije u `IntersectionObserver` — teorijski bolje, ali dovoljno komplikovano (treba dinamički `rootMargin` baziran na viewport visini) da rizik od suptilnog buga nadmašuje skromnu dobit (već ima `{passive:true}`, cleanup na unmount, i browseri inače usklade scroll evente sa frame rate-om). Ako se ikad ozbiljno napada "performance", ovo je sledeće mesto za pogled.

### ⚠️⚠️ Font-loading bug na localhost-u (NE bug u kodu) — dijagnostička tehnika vredna pamćenja
Korisnik je prijavio da Hero "izgleda skupljeno" na localhost-u dok je live Vercel sajt normalan, i pomislio da je uzrok njegova sopstvena izmena `title` stringa (em-dash→pipe u `layout.tsx`) — TO JE BILA SLUČAJNOST U VREMENU, ne uzrok.

**Pravi uzrok**: Next.js DEV server (ne browser, ne build) preuzima Google Fonts (Syne, Inter) fajlove SA GOOGLE-OVOG SERVERA u trenutku prvog zahteva i sam ih hostuje (`next/font/google` u dev modu). Ako u tom trenutku ima problema sa konekcijom, dev server TIHO padne na fallback font ("Syne Fallback"/"Inter Fallback" — Next-ov auto-generisani metrički-usklađeni zamenski font) i **ne pokušava ponovo sam od sebe** dok se proces ne restartuje. Fallback font ima DRUGAČIJE (uže) dimenzije karaktera od pravog Syne-a, pa `NameWidthSync.tsx` (koji MERI stvarnu širinu renderovanog imena da postavi `--name-width`) izmeri ZNAČAJNO manju vrednost (760px ili čak 316px umesto očekivanih ~1288px na 1280px viewport-u) → svi kontejneri vezani za tu CSS promenljivu (Hero, Services, CTA, `/projekti`, `/kontakt`) se "skupe".

**Dijagnostička tehnika koja je otkrila uzrok** (ponovi ako se opet pojavi sličan "sve je manje/čudno" bug bez očigledne veze sa kodom):
1. Izmeri `getComputedStyle(document.documentElement).getPropertyValue('--name-width')` — ako je drastično drugačije od očekivanog (~1280-1400px na desktop viewport-ima), sumnjaj na font/merenje problem, ne CSS/layout kod.
2. Proveri `[...document.fonts].map(f => ({family: f.family, status: f.status}))` — ako se pojavljuje SAMO "X Fallback" a ne pravo ime fonta, font se nije učitao.
3. Proveri mrežne zahteve za `.woff2` fajlove — ako ih NEMA UOPŠTE (ne 404, nego potpuno odsutni), browser ni ne pokušava da ih preuzme, znači CSS `@font-face` nikad nije dobio pravi `src` (server-side problem, ne browser).
4. **Najpouzdaniji dokaz**: pogledaj `.next/dev/logs/next-development.log` (`tail -N`) — tražiti `"Failed to download X from Google Fonts"` i `"There was an issue establishing a connection while requesting https://fonts.googleapis.com/..."` WARN zapise. Ovo DIREKTNO potvrđuje server-side fetch failure, eliminiše nagađanje.
5. ⚠️ **Konekcija testirana IZ MOG bash alata je USPEŠNO prošla (`curl` 200 OK, 3/3 puta) dok je Next dev server I DALJE prijavljivao failure u logu** — moja mreža i mreža Node dev procesa NISU nužno isti put (različit proxy/env/DNS keš). **Ne veruj da je "internet OK" samo zato što JA mogu da pingujem Google iz Bash-a — proveri STVARNO stanje browser fontova/loga, ne pretpostavljaj da se problem rešio.** Ovo je greška koju sam napravio usred sesije (rekao korisniku "trebalo bi da je fixed" na osnovu SVOG curl testa, a font i dalje nije radio) — **UVEK proveri `document.fonts` u SVEŽOJ kartici pre nego što tvrdiš da je font problem rešen, ne veruj sopstvenom mrežnom testu iz Bash-a kao dokazu.**
6. **NIJE bug u browseru niti u kodu** — `git restore` na poslednji commit NIJE pomogao (probano, i dalje slomljeno) jer problem NIJE u kodu uopšte, nego u dev-server procesu. Rešenje je isključivo restart dev servera (i po potrebi `rm -rf .next` za potpuno čist pokušaj preuzimanja) — **korisnikov browser screenshot koji izgleda "normalno" MOŽE biti keširan/stara stranica, ne pouzdan dokaz da je live problem rešen; uvek zatraži hard refresh (Ctrl+Shift+R) ili sam proveri u SVEŽOJ kartici.**
7. **Produkcija (Vercel) NIKAD nije bila pogođena** — `next build` peče fontove trajno u fajlove pri build-u, ne zavisi od žive konekcije ka Google-u u runtime-u. Ovo je ISKLJUČIVO dev-mode problem.

### Hydration warning fix — `suppressHydrationWarning` na `<body>`
Odvojen, nepovezan problem od gornjeg (obe stvari su se desile otprilike istovremeno, korisnika zbunilo). Next.js dev overlay je prijavio "A tree hydrated but some attributes... didn't match" sa `cz-shortcut-listen="true"` atributom na `<body>`. **Ovo je potpis ColorZilla browser ekstenzije** (ubaci taj atribut na `<body>` PRE nego što React hidrira) — potpuno bezopasno, nema veze sa našim kodom, standardni "browser extension modifies DOM before hydration" slučaj koji Next.js dokumentacija eksplicitno pominje. Fix: `suppressHydrationWarning` dodat SAMO na `<body>` tag u `layout.tsx` (ne globalno, ne na `<html>`) — sakriva SAMO nepoklapanje atributa na tom tagu, prave hydration greške bilo gde drugde u stablu i dalje će se normalno prijavljivati.

### Title separator — em-dash → pipe
Korisnik promenio SAM (direktno u editoru, van mojih tool poziva) `const title` u `layout.tsx` sa `"Vukašin Riznić — Web Developer"` na `"Vukašin Riznić | Web Developer"`, i isto tako `/projekti` i `/kontakt` `metadata.title` sa " — " na " | " separator. Razlog: čitljivije kad se hoveruje tab u browseru. **Ovo VAŽI SAMO za `<title>`/meta title stringove (browser tab), NE menja postojeće pravilo "bez em-dash u VIDLJIVOM sadržaju stranice"** (heading-ovi, paragrafi i dalje bez crte, to pravilo ostaje na snazi).

## Sesija (2026-08-25 do 08-27) — Preload slika, zaštita forme od spama, kupovina i povezivanje domena

### Services accordion — slike se sad preload-uju (fix za "prvi klik pa kasni slika")
Problem: preview slika u accordionu se renderovala SAMO kad je `isOpen` (unutar `AnimatePresence`), pa za bilo koju uslugu OSIM podrazumevano otvorene (index 0), `<img>` element uopšte nije postojao u DOM-u do prvog klika → browser tek TAD počinje da je preuzima → vidljivo kašnjenje/"pop-in".
- **Prvi pokušaj bio pogrešan**: preload preko `new window.Image(); img.src = service.image` — ovo preuzima SIROVI fajl (`/projects/x.jpg`), NE optimizovanu Next.js verziju (`/_next/image?url=...&w=...&q=90`) koju stvarna komponenta traži. Browser keš je vezan za TAČAN URL, pa ovaj pristup ništa ne bi ubrzao.
- **Ispravno rešenje**: dodat nevidljiv blok (`invisible absolute h-0 w-0 overflow-hidden`, isti pattern kao `NameWidthSync.tsx`) koji UVEK renderuje svih 5 `next/image` komponenti sa `priority` i ISTIM `sizes="1024px"` / `quality={90}` kao vidljiva verzija — ovo garantuje da Next generiše IDENTIČAN URL i da se pravi preload (`<link rel="preload">`) postavi u `<head>` odmah pri učitavanju stranice. Testirano: `img.complete === true` odmah pri prvom kliku na bilo koju stavku.
- **Opšte pravilo za ubuduće**: kad god treba preload-ovati next/image resurs, MORAJ koristiti next/image sa ISTIM `sizes`/`quality` props-ima kao original (ne sirov `new Image()`), inače se URL neće poklopiti.

### Kontakt forma — zaštita od bot/spam slanja
`src/app/api/contact/route.ts` sad ima TRI sloja zaštite PRE nego što pokuša `resend.emails.send`:
1. **Honeypot polje** (`company`) — skriveno input polje (`absolute -left-[9999px]`, `tabIndex={-1}`, `aria-hidden`) koje pravi korisnici nikad ne vide/popune, ali botovi koji slepo popunjavaju SVA polja često hoće. Ako ima vrednost → server tiho vrati `{ok:true}` BEZ slanja mejla (ne odaje botu da je uhvaćen).
2. **Minimalno vreme popunjavanja** — `startedAt` (timestamp iz `useState(() => Date.now())` na mount-u komponente) šalje se sa payload-om; ako je proteklo manje od `MIN_FILL_TIME_MS` (2000ms) između mount-a i submit-a, tretira se kao bot (prebrzo za čoveka da popuni formu) → isto tiho `{ok:true}`.
3. **Rate limit po IP-u** — in-memory `Map<string, number[]>` (IP → lista timestamp-ova), max `RATE_LIMIT_MAX` (3) submit-a po `RATE_LIMIT_WINDOW_MS` (10 min). ⚠️ **Ograničenje**: Vercel serverless funkcije nemaju garantovano trajnu memoriju između poziva (cold start briše Map), pa ovo NIJE 100% pouzdano na produkciji — pomaže za "isti topli instance" scenario (skripta koja hameruje endpoint u kratkom vremenskom prozoru), ali NE garantuje apsolutni limit ako Vercel pokrene novu instancu. Ako ikad zatreba PRAVI pouzdan rate-limit, treba spoljašnji servis (Upstash Redis, Vercel KV) — svesno nije implementirano zbog dodatne infrastrukture/troška za ovaj obim sajta.
- IP se čita iz `x-forwarded-for` header-a (Vercel ga postavlja automatski).
- **Testirano uživo**: honeypot i timing provera potvrđeni (bot-simulacija vraća `ok:true` bez slanja). Rate-limit NIJE testiran uživo (izbegnuto hameranje pravog inbox-a testnim mejlovima) — potvrđen samo čitanjem koda, logika je jednostavna i ispravna po pregledu.

### ⚠️⚠️ Domen kupljen i povezan — `vukasinriznic.me` je sada LIVE
- **Registrar**: Namecheap (NE Porkbun) — korisnikova svesna odluka nakon poređenja: Porkbun $17.27/god fiksno (i registracija i obnova), Namecheap $10.98 prva godina ("45% OFF") → **$19.98/god obnova**. Iako je Porkbun jeftiniji na duže staze (3+ godine), korisnik je izabrao Namecheap jer mu je SADA novac bitniji i nije siguran da će domen držati 5 godina — **potpuno validna odluka data njegovih prioriteta, nemoj sugerisati da je "pogrešna" ako se ovo pominje ubuduće**.
- **Auto-renew OSTAVLJEN UKLJUČEN** (korisnikova odluka) — dogovoreno da SAM postavi podsetnik ~2-3 nedelje pre isteka da odluči da li gasi auto-renew (Namecheap naplaćuje par dana PRE stvarnog isteka ako ostane uključen).
- **PremiumDNS i slični dodaci NAMERNO ostavljeni isključeni** — nisu potrebni za povezivanje sa Vercel-om, obična (besplatna) DNS podešavanja su dovoljna.
- **Domain Privacy** — besplatno "zauvek" na Namecheap-u, ostavljeno uključeno.
- **Vercel Domains podešavanje** (`Settings → Domains` u `portfolio-bussiness` projektu): DVA zapisa dodata —
  - `vukasinriznic.me` (apex, bez www) → **"Redirect to Another Domain"** → `www.vukasinriznic.me`, 308 permanent redirect
  - `www.vukasinriznic.me` → **"Connect to an environment"** → Production
  - Razlog za www kao GLAVNI: `SITE_URL` u kodu (`src/lib/site.ts`) je već bio podešen na `https://www.vukasinriznic.me` OD RANIJE u projektu (kad je korisnik prvi put potvrdio domen, pre same kupovine) — pa je konfiguracija na Vercel-u morala da prati TAJ postojeći kod, ne obrnuto.
- **DNS zapisi uneti na Namecheap-u** (Advanced DNS, nakon brisanja default parking-page zapisa):
  - `A Record`, Host `@`, Value `216.198.79.1` (NOVI Vercel IP range — Vercel je eksplicitno napomenuo da je ovo preporučeno umesto starog `76.76.21.21`, iako stari navodno i dalje radi)
  - `CNAME Record`, Host `www`, Value `74f52e9521f2135f.vercel-dns-017.com.` (per-projekat generisan CNAME target, NE generički `cname.vercel-dns.com` — **UVEK uzmi TAČNU vrednost sa Vercel Domains ekrana ("View DNS configuration"), ne pretpostavljaj genericku vrednost**, menja se po projektu/vremenu).
- **Propagacija**: potvrđeno da traje "malo duže" za `.me` TLD — apex domen je propagirao BRŽE (radio nakon ~30 min) nego `www` CNAME (trebalo skoro sat vremena da profunkcioniše kod korisnika, iako je Vercel već pokazivao "Valid Configuration" ranije — Vercel-ova provera potvrđuje da je ZAPIS ispravno unet, NE da je već globalno propagiran). **Dijagnostička tehnika korišćena**: `curl -v https://www.domen.me` iz Bash-a (pokazuje tačnu grešku, npr. "Could not resolve host" = DNS propagacija, ne konfiguracija) + [dnschecker.org](https://dnschecker.org) za globalnu mapu propagacije (zeleno = već resolved na tom serveru).
- ⚠️ **`portfolio-bussiness.vercel.app` NAMERNO OSTAVLJEN, ne brisati** — korisnik pitao da li da se obriše nakon što je custom domen proradio, ODGOVORENO NE: besplatan je, služi kao siguran fallback ako custom domen ikad ima problem (istekne registracija, DNS greška), i ne šteti SEO-u pošto `canonical` tagovi već ispravno pokazuju na `www.vukasinriznic.me`.
- **Nakon što je domen proradio**: NEMA potrebe za izmenama u kodu — `SITE_URL`, `sitemap.ts`, `robots.ts`, `canonical` tagovi su VEĆ bili podešeni na `https://www.vukasinriznic.me` od ranije u projektu (predviđanje unapred), tako da je čim je DNS proradio sve bilo odmah tačno bez ijedne izmene koda.

### SEO — Google Search Console — ZAVRŠENO
Korisnik pitao "da li treba još nešto oko SEO-a" nakon što je domen proradio. Odgovoreno: **Google Search Console** (verifikacija vlasništva + predaja sitemap-a `https://www.vukasinriznic.me/sitemap.xml`) je JEDINA preostala stvar sa realnim uticajem — aktivno ubrzava indeksiranje umesto pasivnog čekanja. Korisnik je odmah rekao "hajde da ovo uradimo" i urađeno je zajedno korak-po-korak (isti pattern kao Namecheap/Vercel — korisnik radi u SVOM browseru, šalje screenshot, ja ga vodim dalje).

**Urađeno:**
1. Search Console (search.google.com/search-console, interfejs na srpskom) → "Додај веб-сајт" → izabran tip **"Домен"** (NE "URL префикс") jer pokriva `vukasinriznic.me` I `www.vukasinriznic.me` I http/https jednom verifikacijom — unet `vukasinriznic.me`.
2. Google je ponudio DNS TXT verifikaciju: `google-site-verification=NlUz8ZS4O8lvaJzKiYs2qE8tLBdxn9iEjxNke...`.
3. Dodat na Namecheap Advanced DNS: `TXT Record`, Host `@`, Value = puna verifikaciona vrednost, TTL Automatic — dodat POREDNO sa postojećim `A` (`@`→`216.198.79.1`) i `CNAME` (`www`→`...vercel-dns-017.com.`) zapisima, ništa postojeće nije dirano.
4. Prvi pokušaj verifikacije ("ВЕРИФИКУЈ") **nije uspeo** — Google je u tom trenutku video samo stari default Namecheap SPF TXT zapis (`v=spf1 include:spf.efwd.registrar-servers.com ~all`), novi `google-site-verification` TXT još nije stigao do DNS servera koje je Google upitao. **Ovo je očekivano, ISTA situacija kao sa `www` CNAME propagacijom ranije** — TXT zapis je ispravno unet, samo pitanje vremena (Google sam poručuje "sačekajte nekoliko sati").

5. Par sati kasnije DNS je propagirao, "ВЕРИФИКУЈ" je prošao automatski ("Власништво је верификовано аутоматски"). **Google eksplicitno upozorava: ne uklanjaj taj TXT zapis sa Namecheap-a, brisanje ga poništava verifikaciju.**
6. Sitemap predaja: prvi pokušaj sa RELATIVNOM putanjom `sitemap.xml` je vratio "Неважећа адреса мапе сајта" (ne mrežna greška — fajl je bio 100% dostupan, potvrđeno `curl`-om na oba `vukasinriznic.me/sitemap.xml` i `www.vukasinriznic.me/sitemap.xml`, oba 200 OK, apex 308-redirektuje na www). **Fix: unet PUN apsolutan URL** `https://www.vukasinriznic.me/sitemap.xml` umesto samo `sitemap.xml` — Domain-tip property očigledno zahteva apsolutnu adresu, ne relativnu putanju (razlika od uobičajenog "samo upiši sitemap.xml" uputstva koje važi za URL-prefix property). Odmah je prepoznao sve 3 stranice.
7. "Request Indexing" zatražen ručno za sve 3 URL-a preko "Inspect any URL": `https://www.vukasinriznic.me`, `/projekti`, `/kontakt` — sve tri prihvaćene ("URL је додат у ред за приоритетно пописивање").

**Status: KOMPLETNO ZAVRŠENO.** Property tip Domen za `vukasinriznic.me`, verifikovan preko DNS TXT, sitemap predat i sve 3 stranice ručno zatražene za indeksiranje. Nema više radnji potrebnih na ovome — Google sad periodično sam prati sitemap za buduće izmene.

Manje bitno, i dalje nerešeno: OG slika je kvadratna (1254×1254) umesto idealnog 1200×630 landscape formata (pomenuto već ranije u ovom fajlu, još uvek nije popravljeno, niska prioritet).

### Hero mobile foto "zumira se" pri skrolu — ali SAMO u Instagram in-app browseru
Korisnik je otvorio sajt preko Instagram linktree linka (in-app webview, adresna traka pokazuje `www.vukasinriznic.me` sa Instagram chrome-om oko nje) i prijavio da se pri skrolu slika u Hero-u blago uveća, deluje kao bag.

**Ovo je POVRATAK istog problema koji je već bio rešen ranije** (commit `afb9d46`, 2026-08-15) — tada je Hero mobile foto kutija koristila `h-[52dvh]` (dynamic viewport height, menja se uživo kako se adresna traka skuplja/širi pri skrolu), što je pravilo vidljiv "skok". Fix tada je bio prelazak na `svh` (fiksirano na najmanju moguću visinu, po CSS spec-u se NE menja tokom skrola).

**Zašto se vratilo**: Instagram-ov in-app browser (custom WebView, ne pravi Safari/Chrome) očigledno ne poštuje `svh` pouzdano — njegova sopstvena traka se skuplja pri skrolu, i izgleda da to i dalje utiče na `svh` vrednost u tom webview-u (nekonzistentna implementacija), pa se kutija sa slikom (`object-cover`) ponovo vizuelno "zumira" kad se menja visina.

**Rešenje (finalno, otporno na bilo koji webview)**: napušteno oslanjanje na BILO KOJU CSS viewport jedinicu (`vh`/`dvh`/`svh`/`lvh`) za ovu kutiju. Umesto toga, `Hero.tsx` sad meri `window.innerHeight` JEDNOM pri mount-u (`useEffect`, prazan dependency niz — namerno se NE osluškuje `resize` posle toga, jer bi to opet uhvatilo chrome-collapse promenu) i zaključava rezultat (`* 0.52`) kao fiksnu piksel vrednost preko inline `style={{ height: px }}`. SSR/prvi render i dalje pada nazad na `h-[52svh]` klasu (dok je `mobilePhotoHeight` još `null`) da nema hydration mismatch-a — čim se JS izvrši, zamenjuje se fiksnom px vrednošću koja se više NIKAD ne menja, bez obzira na ponašanje bilo kog browser/webview chrome-a.
- **Isti pattern kao `NameWidthSync.tsx`** (izmeri jednom preko JS-a, zaključaj kao fiksnu vrednost) — sad drugi potvrđen slučaj u projektu gde je CSS viewport-relative jedinica nepouzdana kroz različite mobilne browsere/webview-ove, i JS-lock je pouzdaniji fix od bilo koje kombinacije CSS jedinica.
- **Ako se ikad opet pojavi sličan "vizuelni skok/zum" bag specifično u nekom in-app browseru (Instagram, TikTok, Facebook itd.) a NE u običnom mobilnom Chrome/Safari-ju** — prvo posumnjaj na `vh`-porodicu CSS jedinica, taj IN-APP webview verovatno ne implementira `svh`/`dvh` isto kao pravi browser. Rešenje je isto: izmeri `window.innerHeight` jednom preko JS-a i zaključaj kao px, ne oslanjaj se na CSS.
- **NIJE testirano uživo u Instagram webview-u** (nemam pristup toj okolini) — fix je logički izveden iz uzroka i verifikovan da radi ispravno u regularnom mobile Chrome/Safari emulaciji (Browser pane, 375×812), ali korisnik treba da POTVRDI da je problem nestao u samom Instagram in-app browseru posle push-a.

### Dodat projekat: Daj Peticu (2026-09-28)
- `data.ts` `projects`: `Daj Peticu`, tagovi `E-Commerce` + `Next.js`, link `https://www.dajpeticu.shop`, slika `public/projects/dajpeticu.jpg` (1900×866, isti ~2.2:1 odnos kao ostale). Postavljen 4. u nizu (posle Patriot Winery), Kasnije istaknut na početnoj zajedno sa TahoService (`featured: true` na oba). Početna sad prikazuje 6 projekata (2 kolone x 3 reda): Ancora, Matiola, Patriot Winery, Daj Peticu, TahoService, Provenance; `/projekti` prikazuje svih 8.
- Slika je snimak hero-a živog sajta (puppeteer-core privremeno instaliran u scratchpad, NE u projekat, koristi instaliran Chrome; klik na "Odbijam" za cookie baner pre snimka da baner ne uđe u kadar). Izvorni projekat je u `C:\Sites_business\DAJPETICU` (Next.js + Supabase + Resend, GitHub `vukasinriznic/dajpeticu`).
- Tehnika za buduće screenshot-ove projekata: `puppeteer-core` + `executablePath` Chrome, viewport 1900×866, `type: 'jpeg', quality: 90`.

### Efekat "presijavanja" na dugmadima (2026-09-30), inspirisan `connection` shimmer tekstom sa ancora-ai.vercel.app
Korisnik je pitao za efekat sličan onome na Ancora hero naslovu. Izvorni kod je pregledan direktno (`javascript_tool` na živom sajtu, `getComputedStyle`/CSS pravila) da se ne nagađa: Ancora koristi `background-clip: text` sa dijagonalnim gradijentom koji periodično prelazi preko OBOJENOG (zelenog) teksta — `@keyframes connectionShimmer`, 6s ciklus, sweep se dešava u prvih 28% ciklusa (brzo), ostatak je pauza dok se ne ponovi.

**Zašto NIJE primenjeno bukvalno na tekst dugmadi**: naša dugmad imaju BEO tekst na CRNOJ pozadini (`bg-foreground`/`text-background`) — bela traka preko belog teksta bi bila nevidljiva (efekat radi kod Ancore samo zato što je tekst obojen). Umesto toga, ista mehanika (dijagonalna traka + `transform: translateX` sweep, isti 6s tempo: 28% brz prelaz pa pauza) je primenjena kao overlay preko CELE POZADINE dugmeta, ne teksta.

**Implementacija**: `.btn-shine` klasa u `globals.css` — `::after` pseudo-element (dijagonalna `linear-gradient` traka, `rgba(255,255,255,0.45)` vrh, `skewX(-20deg)`), animacija `btn-shine-sweep` (`translateX(-150%)→translateX(150%)` u prvih 28% od 6s, pa pauza). Roditelj (dugme) dobija `relative overflow-hidden` da traka bude zaklonjena TAČNO u `rounded-full` obliku pilule. `prefers-reduced-motion: reduce` gasi animaciju (isti pattern kao Ancora).
- Primenjeno na SVA 4 mesta koja dele identičan pill-dugme stil: `Hero.tsx` (mobile + desktop "Započnimo saradnju"), `CTA.tsx` ("Započnimo saradnju"), `Header.tsx` ("Pišite mi").
- **Verifikacija bez pouzdanog screenshot-a**: `getComputedStyle(btn, '::after')` potvrdio je ispravan gradijent/opacity/transform na sva 4 dugmeta. Pošto je efekat suptilan (belo na crnom, mala dugmad) i teško vidljiv na sažetom/kompresovanom screenshot-u, urađen je privremeni "debug boost" (crvena, širа traka, zamrznuta na sredini ciklusa preko `animation-play-state:paused`+`animation-delay` trika) da se POTVRDI da se traka stvarno renderuje i pravilno kliluje unutar pilule oblika — potvrđeno, pa je debug stil uklonjen. **Korisna tehnika za buduće slučajeve gde je CSS animacija suptilna/mala da bi se videla na screenshot-u**: privremeno pojačaj kontrast/veličinu i zamrzni na sredini ciklusa da vizuelno potvrdiš mehanizam, pa vrati na dizajniranu vrednost.

**Ispravka (2026-09-30, isti dan)**: korisnik je poslao screenshot koji je pokazao vizuelni bag — traka je ostajala "zaglavljena" na desnoj strani dugmeta tokom cele pauze umesto da potpuno izađe. **Pravi uzrok**: `transform: translateX(%)` je relativan na SOPSTVENU širinu pseudo-elementa (bila 35% dugmeta), NE na širinu dugmeta — `translateX(150%)` je pomerao traku samo `150% × 35% = 52.5%` širine dugmeta, što nije dovoljno da izađe van 100% širine dugmeta. **Fix**: veći `translateX` procenti (`-200%`→`400%`, sa širinom trake 30%) tako da pomeraj UVEK bude >100% širine dugmeta (`400% × 30% = 120%`), bez obzira na apsolutnu širinu pojedinačnog dugmeta (ovaj pristup se automatski skalira po dugmetu jer se i baza i pomeraj računaju od iste sopstvene širine). **Opšta lekcija**: kad se `translateX`/`translateY` procentima pomera element van granica RODITELJA (ne sopstvenih), uvek preračunaj krajnju vrednost u odnosu na razliku širina (sopstvena vs roditelj), ne pretpostavljaj da je npr. `150%` "dovoljno daleko" — proveri `getBoundingClientRect()` na oba elementa i uporedi.
- Istovremeno na korisnikov zahtev: ciklus skraćen sa 6s na **5s**, sam prelaz je BRŽI (sa 28% na **16%** od ciklusa, ~0.8s umesto ~1.68s), i traka je "mekša" — dodat `filter: blur(5px)` na traku + pojačan vrh providnosti (`0.45`→`0.55`) da kompenzuje omekšavanje.

### ⚠️⚠️ PREORIJENTACIJA SAJTA: sa "freelance web studio" na "Backend Developer" za prijave za posao (2026-12-22)
Korisnik šalje ovaj sajt uz CV (`C:\CV PROJECTS\CV\CV 1.9 BACK\Vukašin_Riznić_CV.pdf`) kad se prijavljuje za software engineer pozicije. Klijentski deo je pokriven zasebnim sajtom aferadigital.rs, pa je ovaj portfolio potpuno prebačen na recruiter publiku. **Sav raniji "biznis/klijent" tekst (Web Design, E-Commerce usluge, "Treba vam web sajt?", Budžet/Hitnost) je zamenjen; ne vraćaj ga.**
- **Jezik: ceo sajt je sad NA ENGLESKOM** (korisnikova odluka, CV je na engleskom). `<html lang="en">`, OG `locale: en_US`. **URL slug-ovi `/kontakt` i `/projekti` NAMERNO ostali srpski** (Search Console je upravo indeksirao te URL-ove; promena traži redirekte, svesno odloženo).
- **Pozicioniranje (mora da se poklapa sa CV-jem, ne preteruj):** title "Backend Developer", opis "Backend-focused software engineer. I build REST APIs, databases and web applications that run in production." Badge "Open to work". CTA "Got an open role?" / "Get in touch". Docker je "basic", Java samo "familiar" u CV-ju, ne pišu se jače na sajtu.
- **Usluge -> "Stack"** (nav link i `/Stack` naslov; podaci i dalje u `services` nizu): Backend & APIs, Databases, Security, Integrations, Deployment. Naslovi namerno kratki (`sm:truncate` + clearance za preview kutiju). Slike: Ancora, MealMuse, TahoService, Daj Peticu, Matiola. Preview `key` u preload bloku je sad `service.title` (ne `image`).
- **Projekti:** Webflow projekti (Elevation Worship, Provenance, TealFather, Patriot Winery) IZBAČENI iz podataka, a slike obrisane iz `public/projects/` (ostaju u git istoriji, npr. `git show 7a6917a:public/projects/provenance.jpg`). Početna (featured): Ancora, TahoService, Daj Peticu, MealMuse (2x2). `/projekti` još ima Matiola (nije u CV-ju, nije featured). **MealMuse vraćen** (`https://mealmuserecipe.vercel.app/login`, slika `public/projects/mealmuse.jpg` iz korisnikovog screenshot-a, konvertovana `sharp`-om koji već postoji u `node_modules`). `projects` stavke sad imaju `description` polje (tehnička rečenica iz CV bulleta) koje `ProjectCard` prikazuje; tagovi su backend stack (npr. FastAPI / PostgreSQL / React).
- **CV je javan:** `public/Vukasin_Riznic_CV.pdf` (kopija korisnikovog CV-ja, sadrži email + Beograd). `CV_PATH` u `lib/links.ts`. **Kad korisnik ažurira CV, samo prepiši taj fajl.** "Download CV" pill je ZAMENIO "Afera Digital" pill u `socialLinks` (prvi je), sa `download` atributom (Hero desktop, Hero mobilni, CTA, kontakt). Uklonjen je i `Afera`/`Digital` 372px hack u `SocialLinks.tsx`; `mobileSocialPosition` u `Hero.tsx` sad koristi ključeve `"Download CV"` i `Phone`. Afera Digital je i dalje u JSON-LD `worksFor`/`sameAs`.
- **Kontakt forma:** izbačeni Budžet/Hitnost (recruiter nije mogao da pošalje bez njih) i `PillGroup`. Polja: Full name, Email, Company (opciono, `organization`), Message (`message`). **Honeypot input je preimenovan `company` -> `website`** (da ne kolidira sa novim poljem); API (`route.ts`) čita `{name, email, organization, message, website, startedAt}`. Poruke grešaka i mejl (subject "New message from your portfolio: ...") na engleskom. Spam zaštita (honeypot/timing/rate limit) nepromenjena.
- `AvailabilityBadge` više nema `fullTextOnMobile` prop (uvek "Open to work").
- About tekst (kratak zbog GSAP word-by-word animacije; 28 reči staje i na 320x568): "I build backends in Python, Java and Node.js, with FastAPI, PostgreSQL and clean APIs. From a live store with 100+ customers to an AI app with real-time streaming." (2026-12-22, posle izbacivanja Afera). **Java je u tekstu jer korisnik planira sledeći projekat u Javi; do tada na GitHub-u nema Java projekta, CV kaže samo "familiar with Java". Kad Java projekat bude gotov, dodati ga u `projects`.** (`paragraphWords` je sad `.split(" ")` stringa).
- **Pravilo ostaje:** bez em-dash (—) u tekstu koji se prikazuje na sajtu.
- **GitHub "Code" dugme na karticama (2026-12-22):** `ProjectCard` više NIJE ceo `<a>`. Sad je `div.group.relative` sa "stretched link" overlay-em (`<a class="absolute inset-0 z-10" aria-label="X, open live site">`) koji vodi na live sajt, a "Code" pill (`relative z-20`) vodi na GitHub, tako da linkovi nisu ugnježdeni (nevalidan HTML). `projects` stavke imaju obavezno `repo` polje. Provereno: `elementFromPoint` na dugmetu vraća GitHub link, na slici live link.
- **OG slika:** `public/images/og.jpg` (1200x630, ime + "Backend Developer" + stack + fotka), povezana u `layout.tsx` (openGraph + twitter). Napravljena iz HTML-a (Syne + Inter) renderovanog headless Chrome-om (`chrome --headless=new --window-size=1200,630 --virtual-time-budget=12000 --screenshot`), pa `sharp` -> JPEG. **LinkedIn/Slack keširaju preview:** posle deploy-a treba "Post Inspector" (linkedin.com/post-inspector) da se osveži.
- **Beli prostor ispod kratkih stranica (npr. kontakt posle slanja):** uzrok je `lenis.css` (`html.lenis, html.lenis body { height: auto }`) pa `min-h-full` na `<body>` ne radi. Fix: `min-h-screen` na body u `layout.tsx`.
- **Badge:** "Open to work · Belgrade" (korisnik potvrdio). `" · Belgrade"` je sakriveno ispod 360px (`min-[360px]:inline`) jer se na 320px badge prelamao u 2 reda pored "Back" dugmeta; `whitespace-nowrap` je dodat. Remote/relokacija rečenica u CTA NIJE dodata (korisnik nije odgovorio šta želi).
- **Case studies (plan, NIJE implementirano):** `/projekti/[slug]` za Ancora, TahoService, Daj Peticu, MealMuse (Matiola ne, biće izbačena kad bude novi projekat). Sadržaj kao markdown fajlovi u repou portfolija (korisnik lepi `CASE_STUDY.md` iz chatova projekata), "Case study" link na kartici samo gde postoji. Dijagrami kao SVG/PNG, ne mermaid. MealMuse chat je vratio plan: repo nema testove/Docker/CI, ima drift `schema.prisma` vs migracije (`recipeTitle`, `recipeImage`), a Docker nije instaliran na toj mašini pa će Dockerfile biti označen kao neproveren (README to mora da kaže iskreno).
- **TahoService ispravka (2026-12-22):** kartica je tvrdila "automated PDF certificates" i tag MySQL. README audit (chat projekta, proveren u kodu) pokazao: PDF sertifikati NE postoje (nema PDF biblioteke, `repairs.pdf_path` se nikad ne piše; postoji samo Print dugme na izveštajima), a produkcija je PostgreSQL (Supabase, `render.yaml` pgsql), MySQL/MariaDB je samo lokalno. Opis i tag ispravljeni u `data.ts`. **Javni CV (`public/Vukasin_Riznic_CV.pdf`) i dalje sadrži staru tvrdnju o PDF sertifikatima (DomPDF), "TahoServis ... MySQL", Afera Digital i "two live products". Zameniti fajl čim korisnik da novi CV.**
- Ideje koje NISU urađene: link na GitHub repo po projektu (zahteva stretched-link pattern jer je `ProjectCard` ceo `<a>`), SR/EN prekidač, preimenovanje slug-ova uz redirekte, link na FastAPI `/docs` Ancore ako je javan.

## Nerešeno/napomene za oprez

- ✅ **Google Search Console ZAVRŠEN** (verifikovan, sitemap predat, sve stranice zatražene za indeksiranje) — vidi punu sekciju gore. Nema više radnji potrebnih. Ako se ikad doda NOVA stranica na sajt, samo proveri da je uključena u `src/app/sitemap.ts` (Google će je sam pokupiti preko već predatog sitemap-a, ne treba ponovo submit-ovati).
- ⚠️ **NOVO — `Hero.tsx` mobile foto kutija visina se sad meri preko JS-a jednom pri mount-u (`window.innerHeight * 0.52`, zaključano u px), NE preko `svh`/`dvh` CSS jedinice** — vidi punu sekciju gore. Razlog: Instagram in-app browser nepouzdano tretira `svh`, izazivalo je vizuelni "zum" bag pri skrolu. Ako se ikad ponovo pojavi sličan "vizuelni skok" bag specifično u nekom in-app webview-u (Instagram/TikTok/Facebook), a NE u regularnom mobilnom Chrome/Safari-ju, prvo posumnjaj na `vh`-porodicu CSS jedinica.
- ⚠️ **NOVO — font-loading dev-mode problem, vidi punu sekciju gore** — ako se sajt na localhost-u ikad opet "skupi"/čudno renderuje bez očigledne veze sa nedavnim izmenama koda, PRVO posumnjaj na ovo (font fallback), ne na CSS/layout kod. Dijagnostika: `document.fonts` + `.next/dev/logs/next-development.log`.
- ⚠️ **`ProjectCard.tsx`/`Services.tsx` slike — pre bilo koje izmene `sizes`/aspect-ratio/dimenzija, pročitaj pune sekcije gore.** Korisnikovo pravilo za Services preview kutiju: širina se sme menjati, visina NE.
- ⚠️ **`document.hidden`/pozadinski tab throttling u ovoj browser-alat sesiji**: kad je Browser pane "u pozadini" (`document.visibilityState === "hidden"`), rAF-driven animacije (Framer Motion `whileInView`, Lenis `scrollTo`) izgledaju KAO DA SU ZAGLAVLJENE ako se provere odmah (`opacity:0` ostaje satima u testu) — ali **NISU pokvarene**, samo throttle-ovane. Ako se sačeka dovoljno (~5s+), animacija SE ZAVRŠI (potvrđeno više puta ovu sesiju: `getAttribute('style')` pre/posle pokazuje tačan prelaz `opacity:0;transform:translateY(28px)` → `opacity:1;transform:none`). **Ne zaključuj da je animacija pokvarena na osnovu trenutne provere** — proveri strukturno (početno stanje se poklapa sa "hidden" varijantom) i/ili sačekaj i proveri ponovo, ili zamoli korisnika da proveri lokalno u svom browseru (najpouzdanije). **VAŽNIJE: ako korisnik pošalje VIDEO snimak sa telefona koji pokazuje realan jank/bug, TO je pouzdaniji dokaz od bilo koje provere u ovoj sesiji — vidi "MOBILE ANIMACIJA JANK" sekciju gore za tehniku analize.**
- ⚠️ **Sve je pushovano na kraju sesije od 2026-08-17** (poslednji commit `039fcd6`) — proveri `git status` na početku svake nove sesije samo kao rutinsku naviku, ne očekuj zaostatak.
- **Vidi "⚠️⚠️ MOBILE ANIMACIJA JANK" gore** — pre bilo kakve izmene reveal/scroll animacija, pročitaj to (CSS transition-all + Framer variants konflikt, i margin/amount trade-off).
- **Vidi "⚠️ NAJVAŽNIJI poznat problem" gore** (rAF zamrznut) — pre bilo kakvog animacionog debug-a, pročitaj to.
- **Vidi "⚠️⚠️ CONTAINER WIDTH SAGA" gore** — pre bilo kakve izmene max-width/padding na sekcijama, pročitaj to. `NameWidthSync.tsx` u root layout-u je sad jedini izvor istine za `--name-width`.
- Screenshot alat (`computer` sa `action:"screenshot"`) je često nepouzdan ("Browser pane is not displayed", ili prazan/beo screenshot odmah posle hot-reload-a — sačekaj i probaj ponovo, ili veruj DOM merenju umesto tome). `javascript_tool` (DOM/computed style/getBoundingClientRect/getAttribute) je glavni način verifikacije.
- `read_console_messages` je "lepljiv" — stare greške ostaju vidljive posle fix-a u ISTOM tabu. Uvek proveri u SVEŽEM tabu (`tabs_create`) pre nego što zaključiš da fix nije upalio.
- `preview_start` često prijavljuje pogrešan/nasumičan port — probaj DIREKTNO `http://localhost:3000` bez obzira šta alat vrati, server skoro uvek na kraju završi tamo.
- Pre SVAKOG `git push`: pokreni `npm run build` lokalno (ne samo `next dev`) — TS greške koje `next dev` ne hvata mogu srušiti Vercel deploy (vidi git+deploy sekciju gore).
- Sajt je sada DELIMIČNO preveden na srpski (Hero, Navbar, Work/Projekti, Services/Usluge, About, CTA) — nastavi sekciju-po-sekciju istim workflow-om (predlog → odobrenje → ubacivanje). Naslovi usluga i "Web developer" NAMERNO ostaju na engleskom (korisnikova odluka).
- Korisnik komunicira na srpskom. Copy stil: BEZ em-dash (—) karaktera u tekstu koji se prikazuje na sajtu — korisnik smatra da to "izgleda kao AI generisano". Piši kao jednu prirodnu rečenicu.
- Korisnik daje vrlo precizan, iterativan feedback — često šalje screenshot ili traži da se referentni sajt izmeri pre nego što nešto stilizuješ. Ne nagađaj piksele/boje, izmeri ih (bundle fetch tehnika ili DOM inspekcija).
- Korisnik ponekad da nepotpuno/isprekidano uputstvo (npr. "padding treba da bude X" bez broja) — u tom slučaju je razumno posegnuti za već izmerenim referentnim vrednostima ako postoje u kontekstu, ali JASNO napisati u odgovoru šta si pretpostavio da korisnik može ispraviti.
- Korisnik ponekad SAM menja kod direktno (preko editora/hook-a, vidljivo kroz system-reminder poruke usred sesije) — to su NAMERNE izmene, ne prepisuj ih nazad bez pitanja, samo ih uzmi u obzir i nastavi.

## Stack accordion: ikonice umesto screenshota (2026-12-23)
- Otvoreno polje u Stack sekciji više ne prikazuje sliku projekta nego 2x2 mrežu ikonica sa nazivom (Backend & APIs: FastAPI/Node.js/Java/Laravel (Java je lucide Coffee ikonica, jer Simple Icons više nema Java logo); Databases: PostgreSQL/MySQL/Prisma/SQLAlchemy; Security: JWT/bcrypt/Email verification/RBAC; Integrations: Gemini/Resend/Google Maps/Spoonacular; Deployment: Vercel/Render/GitHub Actions/Docker).
- `services[]` u `data.ts` ima `stack: {label, icon}[]` umesto `image`. Logoi su u `src/components/icons/brand-icons.ts` (SVG putanje iz Simple Icons, CC0, generisane jednom, bez runtime zavisnosti); bez brand logoa (bcrypt, mail, RBAC, Spoonacular) koriste lucide ikonice (`lucideIcons` mapa u `Services.tsx`).
- Preload skrivenih slika u Services uklonjen. Otvoren red ima `md:min-h-[210px] lg:min-h-[300px]` da 2x2 mreža uvek staje i kod kratkih opisa (Security).
- Panel se i dalje vidi samo od `md` naviše (kao i ranije slika).

## Stack accordion: glatkije animacije (2026-12-23)
- Sve je sada CSS prelaz u istoj krivoj (500ms, `ACCORDION_EASE_CSS`), ništa se više ne mount-uje/unmount-uje: uklonjen `AnimatePresence`.
- Visina opisa ide preko `grid-template-rows` (0fr na 1fr) umesto `height: auto` iz Motion-a. Pre toga su se mešali Motion visina, CSS `min-height` prelaz i fade slike, pa je zatvaranje starog i otvaranje novog polja "cuklo".
- Panel sa ikonicama je uvek renderovan, fiksne visine (`md:h-[162px] lg:h-[204px]`), fade + stagger po pločicama (`transitionDelay` 150ms + 60ms po pločici).
- Minimalna visina otvorenog reda je sada na unutrašnjem omotaču opisa (`md:min-h-[117px] lg:min-h-[148px]`), tako da ulazi u isti prelaz. Ako se menja padding ili veličina naslova, preračunaj ove dve vrednosti (cilj: red >= panel + 2x top padding).
- Naslov ima `max-width` prelaz (zatvoreno `md:max-w-full`), da se ne seče naglo.
- Provereno: zbir visina starog i novog reda je konstantan tokom prelaza (476px), pa se stranica ispod ne trza.

## Case study stranice (2026-12-23)
- Nova ruta `/projekti/[slug]` (`src/app/projekti/[slug]/page.tsx`), `dynamicParams = false`, sadržaj u `src/lib/case-studies.ts` kao strukturisani podaci (sekcije: paragraphs, steps, decisions {chose, cost}, bullets). Svaki unos u sitemap-u (`sitemap.ts`).
- `projects[]` u `data.ts` ima opciona polja `repo` i `caseStudy`. `ProjectCard`: ako postoji `caseStudy`, prikazuje se pill "Case study" (interni link) umesto "Code"; inače "Code" ako postoji `repo`.
- Daj Peticu: `repo` uklonjen (repo je sada PRIVATAN), `caseStudy: "dajpeticu"`. Stranica NE sadrži slabosti koje olakšavaju zloupotrebu (nema pragova rate limita, CSP detalja, honeypot ponašanja).
- Namerno izostavljeno dok se grane ne spoje i deploy-uju: Resend greška (SDK vraća `{data,error}`) i unit testovi/CI. Dodati u case study TEK posle merge-a Daj Peticu PR-a.
- TODO: case study za Ancora, MealMuse i TahoService (materijal: njihovi CASE_STUDY.md/README na GitHub-u), pa im dodati `caseStudy` pored `repo` (oba pill-a ili samo Code, odluka).

## Case study: Ancora i MealMuse (2026-12-23)
- Dodate stranice `/projekti/ancora` i `/projekti/mealmuse` u `case-studies.ts` (izvor: njihovi CASE_STUDY.md na GitHub-u, sve tvrdnje proverene u kodu; bez detalja koji olakšavaju zloupotrebu).
- `CaseStudy` ima opciono `repoUrl` -> dugme "View source" na stranici (Daj Peticu ga nema jer je repo privatan).
- `ProjectCard`: kad projekat ima i `caseStudy` i `repo`, prikazuju se OBA pill-a (Case study + Code). Header kartice je `flex-wrap`, a naslov `min-w-[9rem]`, pa pill-ovi prelaze u novi red umesto da zgnječe naslov.
- TahoService: `/projekti/tahoservice` dodat (izvor: README spojen na main, `/reports` potvrđen na produkciji). Sve 4 kartice sa case study-jem imaju oba pill-a osim Daj Peticu (samo Case study, repo privatan).

## Matiola izbačena, mejl, jednake kartice (2026-12-23)
- Matiola uklonjena iz `data.ts` i `public/projects/matiola.jpg` obrisan. Na sajtu je 4 projekta (Ancora, TahoService, Daj Peticu, MealMuse), sva četiri sa case study stranicom.
- Kontakt mejl je `riznicvukasin@gmail.com` (`api/contact/route.ts` i `ContactForm.tsx`). Resend i dalje šalje sa `onboarding@resend.dev` na tu adresu, pa MORA biti adresa vlasnika Resend naloga; ako nije, forma vraća grešku (proveriti slanjem probne poruke).
- `ProjectCard` ima jednaku visinu u mreži: `Reveal className="h-full"`, kartica `flex h-full flex-col`, tagovi `mt-auto`. Pill-ovi su uvek u redu ispod naslova.

## Novi CV (2026-12-23)
- `public/Vukasin_Riznic_CV.pdf` zamenjen novim (bez Afera Digital, bez tvrdnje o PDF sertifikatima, mejl riznicvukasin@gmail.com, case study linkovi). Link na sajtu i Resume dugme na GitHub profilu rade na istoj adresi `/Vukasin_Riznic_CV.pdf`.
- CV i sajt pominju Javu (Spring Boot) kao jezik/framework; Java projekat je planiran u roku od 2 nedelje, treba ga dodati kao peti projekat kad bude gotov.

