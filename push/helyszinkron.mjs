// Coolvarko Óra nyilvántartó — helyadatok átvétele a Traccar-nyomkövető rendszerből (autókba épített GPS-nyomkövetők, alapból Teltonika).
// GitHub Actions futtatja óránként. Csak azokat az eszközöket veszi át, amelyek az appban dolgozóhoz (Munkavállalók → „Telefonos
// helymeghatározó”) vagy autóhoz (Autók → „GPS-nyomkövető azonosítója”) vannak rendelve, és csak a beállított mérési napokon és
// időablakban (Beállítások → Helymeghatározás). Minden futáskor a mai nap teljes időablakát írja újra (egy dokumentum / eszköz / nap),
// így egy kimaradt futás sem okoz hiányt. Forrásfüggetlen formátum: {t, a, o, p} – egy másik szolgáltató ugyanígy beköthető.
//
// Titkok (GitHub → Settings → Secrets → Actions): FIREBASE_SERVICE_ACCOUNT (már megvan), TRACCAR_URL (pl. https://demo.traccar.org),
// és vagy TRACCAR_TOKEN (Traccar: Fiók → Token), vagy TRACCAR_USER + TRACCAR_PASS.
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const ELOTAG = process.env.ELOTAG ?? "v3_", C = n => ELOTAG + n;
const URL = (process.env.TRACCAR_URL || "").replace(/\/+$/, "");
if (!URL) { console.log("Nincs TRACCAR_URL titok – a Traccar-szinkron nincs beállítva, kihagyom."); process.exit(0); }
const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || "null");
if (!sa) { console.error("Hiányzik a FIREBASE_SERVICE_ACCOUNT titok."); process.exit(1); }
initializeApp({ credential: cert(sa) });
const db = getFirestore();
const auth = process.env.TRACCAR_TOKEN ? `Bearer ${process.env.TRACCAR_TOKEN}`
  : process.env.TRACCAR_USER ? "Basic " + Buffer.from(`${process.env.TRACCAR_USER}:${process.env.TRACCAR_PASS || ""}`).toString("base64") : "";
const api = async p => { const r = await fetch(URL + p, { headers: { Accept: "application/json", ...(auth ? { Authorization: auth } : {}) } });
  if (!r.ok) throw new Error(`Traccar ${p.split("?")[0]}: HTTP ${r.status}`); return r.json(); };

// Budapesti idő → UTC: a mai nap mérési ablaka
const bp = d => Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false, weekday: "short" }).formatToParts(d).map(x => [x.type, x.value]));
const most = new Date(), r0 = bp(most), MA = `${r0.year}-${r0.month}-${r0.day}`, HETNAP = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(r0.weekday);
// adott budapesti helyi idő (MA, hh:mm) UTC-pillanata
const bpPillanat = hm => { const [h, m] = hm.split(":").map(Number), cel = Date.UTC(+r0.year, +r0.month - 1, +r0.day, h, m); let t = cel;
  for (let i = 0; i < 3; i++) { const x = bp(new Date(t)); t -= Date.UTC(+x.year, +x.month - 1, +x.day, +x.hour % 24, +x.minute) - cel; }
  return new Date(t); };

const statusz = async (o) => db.collection(C("helyszinkron")).doc("traccar").set({ utolso: new Date().toISOString(), ...o }, { merge: true });
try {
  const cfg = { helyBe: false, helyNapok: [1, 2, 3, 4, 5, 6], helyTol: "05:30", helyIg: "18:00", ...((await db.collection(C("beallitasok")).doc("ora").get()).data() || {}) };
  if (!cfg.helyBe) { console.log("A helymeghatározás ki van kapcsolva az appban."); await statusz({ pontok: 0, eszkozok: 0, hiba: "" }); process.exit(0); }
  if (!(cfg.helyNapok || []).includes(HETNAP)) { console.log(`Ma (${MA}) nem mérési nap.`); process.exit(0); }
  const tol = bpPillanat(cfg.helyTol), igBe = bpPillanat(cfg.helyIg), ig = new Date(Math.min(+igBe, +most));
  if (ig <= tol) { console.log("Még nem kezdődött el a mai mérési ablak."); process.exit(0); }

  // hozzárendelések: eszköz-azonosító → dolgozó / autó
  const hoz = {};
  (await db.collection(C("autok")).get()).docs.forEach(d => { const x = d.data(); if ((x.gpsEszkoz || "").trim() && x.gpsAktiv !== false) hoz[x.gpsEszkoz.trim()] = { autoId: d.id, nev: [x.tipus, x.rendszam].filter(Boolean).join(" ") }; });

  const eszkozok = await api("/api/devices");
  let pontDb = 0, eszkDb = 0;
  for (const e of eszkozok) {
    const h = hoz[String(e.uniqueId || "").trim()] || hoz[String(e.name || "").trim()];
    if (!h) continue; // hozzá nem rendelt eszköz adatát nem vesszük át
    const pos = await api(`/api/reports/route?deviceId=${e.id}&from=${tol.toISOString()}&to=${ig.toISOString()}`);
    const pontok = (pos || []).filter(p => p.valid !== false && isFinite(p.latitude) && isFinite(p.longitude))
      .map(p => ({ t: Date.parse(p.fixTime || p.deviceTime), a: +(+p.latitude).toFixed(6), o: +(+p.longitude).toFixed(6), p: Math.round(p.accuracy || 0) }))
      .filter(p => p.t >= +tol && p.t <= +ig).sort((x, y) => x.t - y.t);
    // legfeljebb percenként egy pont (a dokumentum mérete miatt)
    const rit = []; pontok.forEach(p => { if (!rit.length || p.t - rit[rit.length - 1].t >= 55000) rit.push(p); });
    const id = `${MA}_traccar_${String(e.uniqueId).replace(/[^A-Za-z0-9_-]/g, "_")}`;
    await db.collection(C("helyzetek")).doc(id).set({ datum: MA, forras: "traccar", eszkoz: String(e.uniqueId), ...h, pontok: rit, frissitve: new Date().toISOString() });
    await db.collection(C("helyeszkozok")).doc("traccar_" + String(e.uniqueId).replace(/[^A-Za-z0-9_-]/g, "_")).set({ forras: "traccar", nev: e.name || "", ...h, utolso: rit.length ? new Date(rit[rit.length - 1].t).toISOString() : (e.lastUpdate || "") }, { merge: true });
    pontDb += rit.length; eszkDb++;
    console.log(`${h.nev}: ${rit.length} pont`);
  }
  await statusz({ pontok: pontDb, eszkozok: eszkDb, hiba: "" });
  console.log(`Kész: ${eszkDb} eszköz, ${pontDb} pont (${MA}).`);
} catch (e) { console.error(e); await statusz({ hiba: String(e.message || e) }).catch(() => {}); process.exit(1); }
