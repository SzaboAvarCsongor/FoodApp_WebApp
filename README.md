# FoodApp

Online ételrendelő platform, amely összeköti a vásárlókat, a helyi éttermeket és a futárokat. A vásárló mobilalkalmazásból vagy böngészőből rendel, az étterem a webes felületen látja és kezeli a beérkező rendeléseket, a futár pedig a mobilalkalmazásban veszi fel és szállítja ki az ételt. A rendelés állapotát a vásárló végig követheti, kiszállítás közben a futár élő helyzetét is látja a térképen.

A rendszer egy Node.js szerverből, egy React Native mobilalkalmazásból és egy React webes felületből áll, az adatokat Supabase (PostgreSQL) tárolja.

![Architektúra](docs/images/architektura.drawio.png)

## Főbb funkciók

**Vásárló** (mobil és web)
- Éttermek böngészése keresővel és kategóriaszűrővel, az értékelés szerinti sorrendben.
- Étlap kalória- és makróadatokkal (fehérje, szénhidrát, zsír), a kosárban összesítéssel.
- Happy Hour kedvezmény: az étterem által beállított időablakban az ételek kedvezményes ára az áthúzott alapár mellett jelenik meg.
- Kosár, rendelés leadása, a szállítási cím megadása vagy kiválasztása térképen.
- Rendelés követése lépésjelzővel, kiszállítás közben a futár élő helyzetével a térképen.
- Rendelési előzmények, újrarendelés, csillagos értékelés.
- Kedvenc éttermek jelölése (a mobilalkalmazásban a kedvencek a lista elején jelennek meg).
- **Surprise Meal** (web): a megadott keretösszeg, kalóriacél és minimális fehérjemennyiség alapján mesterséges intelligencia (Google Gemini) állít össze menüt egy étterem étlapjából. A szerver ellenőrzi a javaslatot, és ha az AI nem elérhető, tartalék algoritmussal készíti el a menüt.
- Jelentkezés az éttermek álláshirdetéseire.

**Étterem admin** (web)
- A beérkező rendelések listája, amely maga frissül, az állapot gombokkal léptethető.
- Étlapkezelés kalória- és makróadatokkal.
- Happy Hour beállítása (0–50 százalék kedvezmény és időablak).
- Álláshirdetések közzététele és a jelentkezők megtekintése.

**Futár** (mobil)
- A felvehető és az aktív rendelések listája, rendelés felvétele, kiszállítás lezárása.
- Élő GPS helymegosztás a kiszállítás alatt, Google Maps navigáció a címzetthez.

**Szuperadmin** (web)
- Éttermek felvétele meghívókóddal, elrejtése és törlése, a felhasználók kezelése, rendszerszintű statisztikák.

**Tervezett funkciók:** közös rendelés, Mystery Box, hűségprogram.

## Képernyőképek

<table>
  <tr>
    <td><img src="docs/images/mobile2.jpg" width="190" alt="Főoldal"></td>
    <td><img src="docs/images/mobile3.jpg" width="190" alt="Étlap"></td>
    <td><img src="docs/images/mobile4.jpg" width="190" alt="Kosár"></td>
    <td><img src="docs/images/futar2.jpg" width="190" alt="Rendelés követése"></td>
    <td><img src="docs/images/mobile5.jpg" width="190" alt="Futár képernyő"></td>
  </tr>
  <tr>
    <td align="center">Főoldal</td>
    <td align="center">Étlap</td>
    <td align="center">Kosár</td>
    <td align="center">Rendelés követése</td>
    <td align="center">Futár</td>
  </tr>
</table>

## Megvalósítás

- **Szerver (`src/backend`)**: Node.js és Express 5, REST API az `/api` útvonal alatt. A vezérlők funkció szerint külön fájlokban vannak (hitelesítés, éttermek, rendelések, értékelések, álláshirdetések, kezelőfelületek, Surprise Meal). A `middleware/auth.js` ellenőrzi a bejelentkezési tokent és a szerepkört.
- **Adatbázis**: Supabase által üzemeltetett PostgreSQL kilenc táblával, a hitelesítést a Supabase Auth végzi. A séma és a módosítások a `src/backend/schema.sql` fájlban és a `src/backend/migrations` mappában vannak.
- **Mobilalkalmazás (`src/mobile`)**: React Native és Expo. Külső navigációs könyvtár nélkül, saját előzményverem váltja a képernyőket. A térképek (címválasztás, élő követés) és a navigáció Google Maps alapúak, platformfüggő fájlokkal (`.native.js`, `.web.js`).
- **Webes felület (`src/web`)**: React és Vite, react-router-dom oldalakkal, szerepkör szerint védett útvonalakkal.
- **Üzleti szabályok a szerveren**: az árakat a szerver az adatbázisból olvassa, a kliensből érkező árat nem fogadja el. A jogosultságot, a rendelés megengedett állapotváltásait és a Happy Hour kedvezményt (romániai idő szerint) is a szerver ellenőrzi és számolja.
- **Követés**: a futár telefonja 10 másodpercenként elküldi a helyzetét a szervernek, a rendeléslisták 10 másodpercenként frissülnek.
- **Surprise Meal**: a szerver az étlapot és a vásárló céljait elküldi a Google Gemini API-nak, a választ pedig ellenőrzi (az ételeknek szerepelniük kell az étlapon, az összár nem lépheti túl a keretet, a kalória legfeljebb 25 százalékkal térhet el a céltól). Az összegeket mindig a szerver számolja újra.

### Technológiák

| Terület | Technológia |
|---|---|
| Szerver | Node.js, Express 5 |
| Adatbázis, hitelesítés | Supabase (PostgreSQL, Supabase Auth) |
| Mobilalkalmazás | React Native 0.88, Expo 58, React 19, react-native-maps, expo-location |
| Webes felület | React 19, Vite 8, react-router-dom 7 |
| Térkép, navigáció | Google Maps |
| AI | Google Gemini API (Surprise Meal) |
| Fejlesztési folyamat | Git, GitHub (Issues, Projects Kanban, Pull Requests) |

## Mappaszerkezet

```
FoodApp_WebApp/
├── docs/                dokumentáció és ábrák
├── src/
│   ├── backend/         Node.js (Express) szerver, SQL séma és migrációk
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/    külső szolgáltatások (Gemini)
│   │   ├── utils/
│   │   └── migrations/
│   ├── mobile/          React Native (Expo) mobilalkalmazás
│   └── web/             React (Vite) webes felület
└── package.json         közös indítóparancsok
```

## Futtatás

### Előfeltételek

- Node.js és npm
- egy Supabase projekt
- a mobilalkalmazáshoz Expo Go egy telefonon, vagy Android emulátor / iOS szimulátor

### Telepítés

```bash
npm install
npm install --prefix src/backend
npm install --prefix src/web
npm install --prefix src/mobile
```

### Adatbázis

A Supabase SQL Editorában futtasd le a `src/backend/schema.sql` fájlt, majd a `src/backend/migrations` mappa fájljait a nevük sorrendjében. A `src/backend/data.sql` mintaadatokat tartalmaz.

### Környezeti változók

A `.env` fájlok nem kerülnek verziókezelés alá.

`src/backend/.env`

| Változó | Leírás |
|---|---|
| `SUPABASE_URL` | a Supabase projekt címe |
| `SUPABASE_ANON_KEY` | nyilvános (anon) kulcs, a bejelentkezéshez |
| `SUPABASE_SERVICE_ROLE_KEY` | service role kulcs, csak a szerveren szabad használni |
| `PORT` | a szerver portja, alapértelmezetten 3000 |
| `GEMINI_API_KEY` | a Surprise Meal AI hívásához, nem kötelező: nélküle a tartalék algoritmus készíti a menüt |
| `GEMINI_MODEL` | a modell neve, alapértelmezetten `gemini-2.5-flash` |

`src/web/.env`

| Változó | Leírás |
|---|---|
| `VITE_API_URL` | a szerver címe |
| `VITE_SUPABASE_URL` | a Supabase projekt címe |
| `VITE_SUPABASE_ANON_KEY` | nyilvános (anon) kulcs |

`src/mobile/.env`

| Változó | Leírás |
|---|---|
| `EXPO_PUBLIC_API_URL` | a szerver címe, például `http://<a-gép-IP-címe>:3000/api` |

### Indítás

A repó gyökeréből a `npm run dev` parancs elindítja a szervert, az Expo fejlesztői szerverét és a webes felületet is. A Ctrl+C mindhármat leállítja. A mobilalkalmazás megnyitásához olvasd be a terminálban megjelenő QR-kódot az Expo Go alkalmazással, a webes felület címét a Vite írja ki.

Külön is indíthatók:

```bash
npm run start:backend
npm run start:mobile
npm run start:web
```

A mobilalkalmazás alapértelmezetten az Android emulátornál a `10.0.2.2`, iOS szimulátornál a `localhost` címet használja. Fizikai telefonon, Expo Go-val a `src/mobile/.env` fájlban add meg a számítógéped helyi hálózati IP-címét az `EXPO_PUBLIC_API_URL` változóban, hogy a telefon elérje a szervert.

## Fejlesztési folyamat

A feladatokat GitHub Issue-ként vettük fel, és GitHub Projects Kanban táblán követtük. Minden feladathoz külön ág készült `feature/#<issue száma>-<rövid név>` formában, a kész munkát pull requesten keresztül egyesítettük a `develop` ággal. A `main` ág a stabil változatot tartalmazza.

## Dokumentáció

A részletes terv (követelmények, architektúra, osztály-, állapot- és szekvencia diagram, adatbázis terv, a felületek bemutatása) a [`docs/FoodAppDokumentacio.pdf`](docs/FoodAppDokumentacio.pdf) fájlban található.

## További fejlesztési lehetőségek

- Helymegosztás a háttérben (egyéni fejlesztői buildet igényel).
- A 10 másodperces lekérdezés felváltása Supabase Realtime vagy WebSocket kapcsolattal, push értesítésekkel.
- A Surprise Meal a mobilalkalmazásban is.
- Közös rendelés, Mystery Box, hűségprogram.
- Online fizetés.
- Automatikus tesztek a szerver végpontjaira és az állapotváltásokra.

## Szerzők

- Buksa Áron
- Szabó Avar
