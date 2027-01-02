# Coolvarko Óra nyilvántartó (v3.9)

Órabéres munkaidő-nyilvántartó app, saját adatokkal. Ugyanazt a Firebase-projektet (`coolvarko-kft`) használja, mint a napidíjas napló, de minden adatát `v3_` kezdetű gyűjteményekbe írja: `v3_naplo`, `v3_munkasok`, `v3_projektek`, `v3_autok`, `v3_beallitasok`, `v3_modositasok`, `v3_pushTokenek`. A napidíjas napló adatait csak olvassa, és csak akkor, ha megnyomod az „Átmásolás a napidíjas naplóból” gombot.

Webcím a telepítés után: `https://ktgrofficial-dotcom.github.io/coolvarko-ora-nyilvantarto/`

---

## 1. GitHub-repó létrehozása

1. github.com → jobb felül **+** → **New repository**.
2. Owner: `ktgrofficial-dotcom`, Repository name: **`coolvarko-ora-nyilvantarto`**.
3. Public (mint a napidíjas napló). A „Add a README” maradjon üresen. → **Create repository**.

## 2. Fájlok feltöltése

1. Csomagold ki a zipet a gépeden.
2. A repó oldalán: **uploading an existing file** (vagy **Add file → Upload files**).
3. Húzd be a kicsomagolt mappa **teljes tartalmát**, a mappákkal együtt (`push/`, `.github/`). Fontos, hogy a fájlok a repó gyökerébe kerüljenek, ne egy almappába.
   - A `.github` mappa rejtett lehet: Windowson Fájlkezelő → Nézet → Rejtett elemek; Macen Cmd+Shift+pont.
4. Lent **Commit changes**.

## 3. GitHub Pages bekapcsolása

1. A repóban **Settings → Pages**.
2. Source: **Deploy from a branch**, Branch: **main**, mappa: **/ (root)** → **Save**.
3. 1–3 perc múlva megnyílik a fenti webcímen. Ha még 404-et ad, várj még pár percet.

## 4. Firestore-szabályok (csak ha mentéskor hibát ír)

Ha a Firebase-szabályaid gyűjteménynév szerint engedélyeznek, a `v3_` gyűjteményeket is engedélyezni kell. Firebase konzol → Firestore Database → **Szabályok**, és a meglévő szabályok mellé tedd be ezt:

```
match /{col}/{doc=**} {
  allow read, write: if col.matches('v3_.*');
}
```

Ha a szabályaid most mindent engedélyeznek, nincs teendő.

## 5. Első belépés és átmásolás

1. Nyisd meg az appot → **Admin belépés**. Az első belépés PIN-je **1234**.
2. **Beállítások → Átmásolás a napidíjas naplóból.** Átkerülnek a munkavállalók (PIN-kóddal, bérbesorolással), a projektek, a bérkulcsok, az emlékeztető kulcsa (kikapcsolt állapotban) és az admin PIN. A korábbi naplóbejegyzések és távollétek nem kerülnek át. Ezután a megszokott admin PIN-nel lépsz be.
3. **Munkavállalók:** nézd át az órabéreket (átmásoláskor napidíj ÷ 8 lett), és jelöld be, kinek van jogosítványa.

## 6. Beállítások

**Órabér, túlóra és utazási díj**
- Napi rendes munkaidő (8 óra).
- Túlórapótlék: 25% vagy 50%.
- **Sofőrdíj és utasdíj (Ft/óra):** írd át, és nyomd meg a Mentés gombot. Az új díj az ezután rögzített napokra érvényes, a korábbi napok a mentéskori díjjal maradnak.
- Az utazási idő kerekítése (percre pontos / negyedóra / félóra).
- Ebédszünet levonása: be/ki, és a szünet hossza (20/30/45/60 perc). 6 óra jelenlét felett vonja le.

- **Adó és járulék – ki fizeti?** Két kapcsoló, mindenkire egyszerre: „TB-járulékot a munkavállaló fizeti” és „SZJA-t a munkavállaló fizeti”. Bejelentetteknél és egyéni vállalkozóknál levonódik a kifizetésből, a cég költsége ennyivel kisebb. A szocho, az alkalmi közteher és az EV könyvelési díja a cégé marad. Csak az ezután rögzített napokra hat.

**Saját autó km-térítése:** kiküldetési rendelvény szerinti, adómentes elszámolás: km (a projekt távolsága oda-vissza) × fogyasztási alapnorma (60/1992. Korm. r., a vezető autójának üzemanyaga és hengerűrtartalma alapján – Munkavállalók) × NAV havi üzemanyagár + 15 Ft/km általános normaköltség. A 2026-os NAV-árak beépítve; új hónapra a Beállításokban írd be a nav.gov.hu-n közzétett árat. Kapcsoló: a saját autó vezetője sofőrdíjat is kap-e.

**Céges autók:** autótípus (kötelező), rendszám (nem kötelező). A rögzítésnél a „Saját autóval” gomb mindig elérhető: aki a saját autójával ment, sofőrdíjat kap, a vele utazók utasdíjat.

**Menetidő számítása:** kiindulási pont (most „Várpalota”), reggeli és délutáni indulási idő, Google API-kulcs (lásd 7. pont), a végén **Kipróbálás**.

## 7/a. OpenRouteService-kulcs (ingyenes, bankkártya nélkül)

1. openrouteservice.org → **Sign up** → regisztráció e-mail-címmel, majd erősítsd meg a kapott levelet.
2. Belépés után a **Dashboard** → **Tokens**: típus **Standard**, név pl. `coolvarko` → **Create Token**.
3. Másold ki a kulcsot. Az appban: Beállítások → Menetidő számítása → **OpenRouteService** → kulcs beillesztése → Mentés → **Kipróbálás**.
4. Projektek → Szerkesztés → **Menetidő újraszámolása** → Mentés.

Az OpenRouteService forgalom nélküli, átlagos menetidőt ad; ha nem reális, a projektnél kézzel felülírható.

## 7/b. Google Térkép API-kulcs (ha forgalommal számolnál)

1. console.cloud.google.com → felül a projektválasztóban válaszd a **coolvarko-kft** projektet (ez ugyanaz, mint a Firebase).
2. **Számlázás (Billing)** → kapcsold össze egy számlázási fiókkal (bankkártya kell).
3. **API-k és szolgáltatások → Könyvtár** → keresd: **Routes API** → **Engedélyezés**.
4. **API-k és szolgáltatások → Hitelesítő adatok → Hitelesítő adatok létrehozása → API-kulcs.**
5. A kulcs szerkesztésénél:
   - Alkalmazáskorlátozás: **Webhelyek (HTTP referrer)** → `https://ktgrofficial-dotcom.github.io/*`
   - API-korlátozás: **Kulcs korlátozása** → csak a **Routes API**.
6. **Számlázás → Költségkeretek és riasztások:** állíts be egy kis keretet riasztással (pl. 5 000 Ft).
7. Másold be a kulcsot az app Beállítások → Menetidő mezőjébe → Mentés → **Kipróbálás**.

A forgalmat figyelembe vevő útvonal a „Compute Routes Pro” díjkategória. Projektenként két lekérés kell (oda és vissza), ez az ingyenes havi kereten belül marad.

## 8. Projektek menetideje

Projektek → **Szerkesztés** → a Cím mezőben pontos cím → **Menetidő lekérése** → Mentés. Ha az idő nem reális, a „Kézi menetidő” mezőben felülírhatod.

## 9. Értesítések (napi emlékeztető + eltérő munkaidő az adminnak)

Ugyanaz a rendszer, mint a napidíjas naplóban, de a saját (`v3_`) adataiból dolgozik. Az emlékeztető alapból KI van kapcsolva; az eltérés-értesítés az adminnak alapból BE.

1. **GitHub-titok:** repó → Settings → Secrets and variables → Actions → New repository secret. Név: `FIREBASE_SERVICE_ACCOUNT`, érték: ugyanaz a JSON, mint a napidíjas napló repójában (ha nincs meg: Firebase konzol → Projektbeállítások → Szolgáltatásfiókok → Új privát kulcs).
2. **GitHub-token a cron-job.org-hoz:** github.com → Settings → Developer settings → Personal access tokens → Fine-grained tokens → a meglévő token → Repository access: add hozzá a `coolvarko-ora-nyilvantarto` repót, jogosultság: Actions: Read and write → Save.
3. **cron-job.org:** a meglévő feladatot másold le (Clone), és módosítsd:
   - Cím: `Óra nyilvántartó emlékeztető`
   - URL: `https://api.github.com/repos/ktgrofficial-dotcom/coolvarko-ora-nyilvantarto/actions/workflows/emlekezteto.yml/dispatches`
   - Ütemezés: minden óra 5. perce, **7–22 óra**, hétfő–szombat, Europe/Budapest (így az eltérés-jelzés napközben is kimegy)
   - Fejlécek és törzs ugyanaz: `{"ref":"main","inputs":{"mod":"normal"}}`
4. **Első futás kézzel:** repó → Actions → „Napi emlékeztető (Óra nyilvántartó)” → Run workflow → mod: `proba`. A napló végén „Próba elküldve: 0/0” – rendben, még senki nem iratkozott fel.
5. **Admin feliratkozás:** a telefonodon nyisd meg az appot (telepítve a kezdőképernyőre), lépj be adminként → Beállítások → „Értesítés ezen az eszközön” → bekapcsolás → engedélyezés.
6. **Beállítások → Automatikus emlékeztető:** kapcsold be, állítsd az időpontot és az ismétlést; „Értesítés eltérő munkaidőről” maradjon bekapcsolva.
7. **Dolgozók:** a telefonjukon telepítik az appot, belépnek, és a Saját oldalon a „Kérsz emlékeztetőt? – Kérem” gombra bökve engedélyezik.
8. **Napidíjas napló emlékeztetője:** ha átálltatok, ott kapcsold ki, különben a dolgozók két emlékeztetőt kapnak.

## 10. Telepítés a telefonokra

Küldd ki a dolgozóknak a webcímet (Beállítások → Emlékeztető üzenet kézzel → Másolás vagy WhatsApp). Androidon Chrome-ban a menüben „Telepítés”, iPhone-on Safariban Megosztás → „Főképernyőhöz adás”. Az app neve a telefonon: **Óra nyilvántartó**.

---

## 11. Helymeghatározás – autókba épített GPS-nyomkövető

Az app a napló kitöltésekor az autó nyomkövetője alapján magától beírja az indulást, az érkezést és a munka végét. Ha valaki ettől a tűrésnél (alapból 15 perc) jobban eltérő időt ír be, az admin jelzést kap. Csak a mérési időben veszi át az adatot (alapból hétfőtől szombatig 5:30 és 18:00 között). Autónként ki-be kapcsolható, a beépített eszköz a helyén maradhat.

**Előtte:** a dolgozókat írásban tájékoztatni kell (adatkezelési tájékoztató, Mt. 11/A. §).

### Az eszköz: Teltonika FTC920 (vagy az elődje, az FMC920)
- Litván gyártó, Európában az egyik legelterjedtebb flottakövető márka. 4G-s, kicsi (79×43×12 mm), belső antennás, tartalék akkuval.
- Bekötés: három vezeték (+12 V állandó, test, gyújtás). Műszerfal mögé rejthető, autóvillamossági szakember vagy gyakorlott szerelő 30–60 perc alatt beköti.
- Kell bele egy micro-SIM adatkeret (IoT/M2M SIM, havi néhány 10 MB elég).
- Van magáncélú/üzleti út kapcsolója (Private/Business mode). Ha az autót magáncélra is használják, ez eltakarja a helyadatot.
- Kereskedelmi terjesztéshez: a Teltonikának partnerprogramja van, az eszköz saját szolgáltatásként továbbadható.

### 11/a Traccar-szerver
A nyomkövető a helyet egy szerverre küldi, onnan veszi át az app.
1. Vagy a traccar.org fizetős tárhelye (eszközönként kis havidíj), vagy saját szerver (egy kis virtuális gép havi néhány euróért, több eszköznél és kereskedelmi szolgáltatásnál ez éri meg).
2. Traccarban: Eszközök → Hozzáadás → azonosító = az eszköz **IMEI-száma** (a dobozon és a címkén).

### 11/b Az eszköz beállítása
1. Teltonika Configurator (ingyenes, Windows) → USB-n csatlakoztatod az eszközt.
2. GPRS: a SIM APN-je; Szerver: a Traccar címe, port **5027**, protokoll TCP.
3. Adatküldés: mozgás közben 60 másodpercenként, álló helyzetben 5 percenként.
4. Gyújtás forrása: DIN1 (ha be van kötve a gyújtás), különben a tápfeszültség.

### 11/c Az appban
1. Autók → autó szerkesztése → „GPS-nyomkövető azonosítója”: az IMEI-szám → „Nyomkövetés bekapcsolva”.
2. Beállítások → Helymeghatározás (GPS) → bekapcsolás, napok, időablak, tűrés.

### 11/d GitHub-titkok (egyszer)
A repó → Settings → Secrets and variables → Actions → New repository secret:
- `TRACCAR_URL`: a szerver címe (pl. `https://...`);
- `TRACCAR_TOKEN`: Traccar → Fiók → Token (vagy helyette `TRACCAR_USER` és `TRACCAR_PASS`).

Próba: Actions → „Helyadatok – Traccar-szinkron” → Run workflow. Az app Beállítások → Helymeghatározás kártyáján megjelenik: „Traccar-szinkron: utoljára …”. Utána óránként magától fut. Csak a bekapcsolt autók eszközeit veszi át.

### Később
Ha más márkát vagy saját márkás eszközt választunk: ha Traccar-kompatibilis (GT06, Queclink stb.), semmi nem változik. Más szolgáltatónál egy új szinkron-modul kell a `push/helyszinkron.mjs` mintájára.

## Ellenőrzés

Beállítások → Számítás ellenőrzése: 44 beépített próbaszámítás, mind egyezik, és a teljes napló önellenőrzése is fut.

## Egyeztetni a könyvelővel

- A 25%-os túlórapótlék eltér az Mt. 50%-os alapszabályától. Ezt csak munkaszerződés vagy kollektív szerződés teszi lehetővé.
- Hogyan jelenik meg a túlórapótlék és az utazási díj a bejelentett bérben. Az app a valós kifizetett nettóval és a meglévő közteher-számítással dolgozik.
- Ha a telephelyről indulnak, az utazás bizonyos esetekben munkaidőnek számíthat.
