/* =========================================================
   1. YARDIMCILAR
   ========================================================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const iso = t => t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
const parse = d => new Date(d + 'T12:00:00');
const today = () => iso(new Date());
const nowTime = () => { const t = new Date(); return pad(t.getHours()) + ':' + pad(t.getMinutes()); };
const addDays = (d, n) => { const t = parse(d); t.setDate(t.getDate() + n); return iso(t); };
const nf0 = new Intl.NumberFormat('tr-TR', {maximumFractionDigits: 0});
const nf1 = new Intl.NumberFormat('tr-TR', {maximumFractionDigits: 1});
const nf2 = new Intl.NumberFormat('tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const m0 = v => (v < 0 ? '−' : '') + '₺' + nf0.format(Math.abs(v));
const money = v => { const a = Math.abs(Math.round(v * 100) / 100); return (v < 0 ? '−' : '') + '₺' + (a % 1 ? nf2 : nf0).format(a); };
const fdate = (d, o) => parse(d).toLocaleDateString('tr-TR', o);
const num = s => parseFloat(String(s ?? '').replace(',', '.')) || 0;
const uid = () => 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const WD = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const wdi = d => (parse(d).getDay() + 6) % 7;

const ILCE = ["Adalar","Arnavutköy","Ataşehir","Avcılar","Bağcılar","Bahçelievler","Bakırköy","Başakşehir","Bayrampaşa","Beşiktaş","Beykoz","Beylikdüzü","Beyoğlu","Büyükçekmece","Çatalca","Çekmeköy","Esenler","Esenyurt","Eyüpsultan","Fatih","Gaziosmanpaşa","Güngören","Kadıköy","Kağıthane","Kartal","Küçükçekmece","Maltepe","Pendik","Sancaktepe","Sarıyer","Silivri","Sultanbeyli","Sultangazi","Şile","Şişli","Tuzla","Ümraniye","Üsküdar","Zeytinburnu"];
$('#ilce').innerHTML = ILCE.map(i => `<option value="${i}">`).join('');
const INC = {'Paket geliri':'🛵','Bahşiş':'💝','Bonus / Prim':'🎯','Diğer gelir':'➕'};
const EXP = {'Yakıt':'⛽','Bakım / Servis':'🔧','Lastik / Parça':'🛞','Sigorta / Muayene':'🛡️','HGS / Köprü':'🌉','Yemek':'🍔','Telefon / İnternet':'📱','Vergi / SGK':'🧾','Park / Ceza':'🅿️','Diğer gider':'➖'};
const ICON = {...INC, ...EXP};
const TAGS = {rain:['🌧️','Yağmurlu'], cold:['🥶','Soğuk / Kar'], hot:['🥵','Çok sıcak'], holiday:['🎉','Tatil / Bayram'], traffic:['🚦','Yoğun trafik']};
/* Modüller: Ayarlar'dan açılıp kapatılır. Çıkartmak istediğini buradan sil. */
const MODS = [
  ['plat','🏢 Platform','Her gelirde hangi platformdan olduğunu seç'],
  ['kdv','🧾 KDV','Gelirdeki KDV payını ayır, pakette göster'],
  ['paid','⏳ Ödeme takibi','Henüz hesaba geçmeyen hakedişler'],
  ['tags','🌧️ Gün etiketleri','Yağmur, bayram vb. etkisini ölç'],
  ['tax','🧾 Vergi / SGK payı','Gelirden ayrılacak yüzde'],
  ['fixed','🏠 Sabit giderler','Aylık kira, telefon, motor taksiti'],
  ['fuel','⛽ Yakıt günlüğü','Litre, tüketim, ₺/km'],
  ['maint','🔧 Bakım hatırlatıcı','Km veya tarihe göre uyarı'],
  ['calc','🧮 Sipariş hesaplayıcı','Bu paket kârlı mı?'],
  ['goalm','🎯 Aylık hedef','Ay boyunca ilerleme çubuğu'],
  ['insight','💡 Akıllı yorumlar','Raporda otomatik çıkarımlar'],
  ['payday','📆 Hakediş takvimi','Platform ödeme günleri, beklenen para'],
  ['forecast','🔮 Ay sonu tahmini','Gidişata göre tahmin, günlük gereken'],
  ['shift','⏱️ Vardiya sayacı','Mesaiyi başlat/bitir, saat otomatik'],
  ['cash','💵 Nakit / kart','Elden alınan parayı ayır'],
  ['motor','🏍️ Motor amortismanı','Km başı gerçek motor maliyeti'],
  ['fines','🚨 Ceza ve kaza','Ceza, hasar, sigorta dosyaları'],
  ['records','🏆 Rekorlar','En iyi gün, hedef serisi'],
  ['taxprep','📑 Vergi hazırlığı','Çeyreklik gelir/gider özeti'],
  ['mcomp','📊 Geçen ay karşılaştırması','Net, gelir, gider farkı'],
  ['break','☕ Mola sayacı','Saatlik net moladan arındırılır'],
  ['reconc','🧾 Hakediş karşılaştırma','Platformun yatırdığı ile kendi kaydın'],
  ['weekly','📅 Haftalık hedef ve özet','Haftalık ilerleme, özet ve kopyalama'],
  ['off','🏖️ İzin / tatil günü','İzin günleri tahmin ve serileri bozmaz'],
  ['multi','🚗 Çoklu araç','Araç başına km, yakıt, bakım, amortisman'],
  ['undo','↩️ Silmeyi geri al','Silinen kaydı birkaç saniye içinde geri getir'],
  ['daily','📄 Günlük rapor','Günün ayrıntılı raporu, kopyalanabilir'],
  ['cari','🏢 Cari hesaplar','Firmaların sana borcu ve tahsilatlar (Banabi Kurye vb.)']
];

/* =========================================================
   2. DURUM VE KAYIT
   ========================================================= */
const KEY = 'kurye-v1';
const DEF = () => ({entries: [], days: {}, goal: 2000, at: 0, odo: 0, fuel: [], maint: [], fixed: [], fines: [], shift: null, brk: null, recs: [], vehicles: [], vid: '', cfirms: [], ctx: [], cinit: false,
  set: {monthGoal: 0, tax: 0, kdv: 20, plat: 'Trendyol Go, Yemeksepeti, Getir, Migros Hemen, Banabi', cons: 0, fuelPrice: 0, kmCost: 0.6, hourly: 150, theme: 'auto', weekGoal: 0, weekOff: '', pin: '', payday: {}, motorPrice: 0, motorResale: 0, motorLife: 0, mods: {}}});
function merge(o) { const d = DEF(); o = o || {}; return {...d, ...o, set: {...d.set, ...(o.set || {}), mods: {...((o.set || {}).mods || {})}}}; }
let S = DEF();
let ui = {tab: 'today', more: 'tools', date: today(), month: today().slice(0, 7), days: 7, sheet: null, form: null, wipe: false, backup: '', q: '', f: 'all'};
try { const r = localStorage.getItem(KEY); if (r) S = merge(JSON.parse(r)); } catch (e) {}
const mod = k => S.set.mods[k] !== false;
const kdvOf = L => !mod('kdv') || !(S.set.kdv > 0) ? 0 : L.filter(e => e.type === 'income' && e.kdv).reduce((a, e) => a + e.amount * S.set.kdv / (100 + S.set.kdv), 0);
const plats = () => S.set.plat.split(',').map(s => s.trim()).filter(Boolean);
function applyTheme() { const th = S.set.theme || 'auto'; document.documentElement.dataset.theme = th === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light') : th; }
applyTheme(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', applyTheme);
const hashPin = p => { let h = 5381; for (const c of 'kurye' + p) h = (h * 33 + c.charCodeAt(0)) >>> 0; return String(h); };
function lock() { if (!S.set.pin) return; $('#lock').style.display = 'flex'; $('#pin').value = ''; $('#perr').textContent = ''; setTimeout(() => $('#pin').focus(), 100); }

let dbDoc = null, dbTimer = null;
function save() {
  S.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  if (dbDoc) { clearTimeout(dbTimer); dbTimer = setTimeout(() => dbDoc.set({json: JSON.stringify(S), at: S.at}).catch(() => {}), 900); }
}
/* Giriş yapılmışsa verileri hesabına özel olarak da yedekler */
async function dbSync() {
  try {
    if (!window.claude) return;
    const db = await claude.use('db'), u = await claude.use('user');
    if (!db || !u) return;
    const d = db.collection('data/users/' + await u.id()).doc('kurye');
    const snap = await d.get();
    const data = snap && (typeof snap.data === 'function' ? snap.data() : snap);
    if (data && data.json && (data.at || 0) > (S.at || 0)) {
      S = merge(JSON.parse(data.json));
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
      render();
    }
    dbDoc = d;
    if (!data || !data.json) save();
  } catch (e) {}
}

/* =========================================================
   3. HESAPLAR
   ========================================================= */
const inRange = (a, b) => S.entries.filter(e => e.date >= a && e.date <= b);
function sum(list) {
  let inc = 0, exp = 0, orders = 0, pend = 0;
  for (const e of list) {
    if (e.type === 'income') { inc += e.amount; orders += e.orders || 0; if (e.paid === false) pend += e.amount; } else exp += e.amount;
  }
  return {inc, exp, net: inc - exp, orders, pend};
}
const dayInfo = d => S.days[d] || {};
const rate = (net, base) => base > 0 ? m0(net / base) : '—';
const plist = () => plats();
const fixedTotal = () => S.fixed.reduce((a, x) => a + x.amount, 0);
const isOff = d => mod('off') && !S.entries.some(e => e.date === d && e.type === 'income') && (!!dayInfo(d).off || (String(S.set.weekOff ?? '') !== '' && wdi(d) === +S.set.weekOff));
const workH = d => Math.max(0, (+dayInfo(d).hours || 0) - (mod('break') ? (dayInfo(d).brk || 0) / 60 : 0));
const amort = () => mod('motor') && S.set.motorLife > 0 ? Math.max(0, S.set.motorPrice - S.set.motorResale) / S.set.motorLife : 0;
const odo = () => Math.max(S.odo || 0, ...S.fuel.map(f => f.odo || 0));
const fuelSorted = () => S.fuel.map((f, i) => [f, i]).sort((a, b) => a[0].date.localeCompare(b[0].date) || a[1] - b[1]).map(x => x[0]);
/* Tüketim: iki km'li kayıt arasındaki mesafe ve o aralıkta alınan litre (km'siz kayıtlar da sayılır).
   Kısa mesafeler güvenilmez: aralık en az MINKM olmadan hesaplanmaz, litreler birikir. Depo hep dolu doldurulmalı. */
const MINKM = 100;
function fuelStats() {
  let prev = null, ls = 0, cs = 0, L = 0, km = 0, cost = 0, n = 0, lo = 0, hi = 0; const per = {};
  for (const f of fuelSorted()) {
    if (f.odo > 0) { lo = lo ? Math.min(lo, f.odo) : f.odo; hi = Math.max(hi, f.odo); }
    if (prev) { ls += f.liters; cs += f.total; }
    if (f.odo > 0 && (!prev || f.odo - prev.odo >= MINKM)) {
      if (prev) { const d = f.odo - prev.odo; L += ls; km += d; cost += cs; n++; per[f.id] = ls / d * 100; }
      prev = f; ls = 0; cs = 0;
    }
  }
  return {cons: km ? L / km * 100 : 0, perKm: km ? cost / km : 0, km, n, per, span: hi - lo, withKm: S.fuel.filter(x => x.odo > 0).length};
}
const lastPrice = () => { const f = fuelSorted().pop(); return f ? f.total / f.liters : 0; };
const consVal = () => S.set.cons || fuelStats().cons || 0;
const priceVal = () => S.set.fuelPrice || lastPrice() || 0;
function alerts() {
  const out = [], vs = mod('multi') && S.vehicles.length > 1 ? S.vehicles.map(v => v.id === S.vid ? {n: v.name, maint: S.maint, o: odo()} : {n: v.name, maint: v.maint || [], o: Math.max(v.odo || 0, ...(v.fuel || []).map(f => f.odo || 0))}) : [{n: '', maint: S.maint, o: odo()}];
  vs.forEach(V => (mod('maint') ? V.maint : []).forEach(m => { const o = V.o, nm = (V.n ? V.n + ' · ' : '') + m.name;
    if (m.kind === 'km') { const left = m.last + m.every - o; if (o > 0 && left <= 300) out.push([nm, left <= 0 ? nf0.format(-left) + ' km geçti' : nf0.format(left) + ' km kaldı', left <= 0]); }
    else if (m.due) { const dd = Math.round((parse(m.due) - parse(today())) / 864e5); if (dd <= 30) out.push([nm, dd < 0 ? -dd + ' gün geçti' : dd + ' gün kaldı', dd < 0]); }
  }));
  if (mod('fines')) S.fines.filter(f => !f.paid && f.due).forEach(f => { const dd = Math.round((parse(f.due) - parse(today())) / 864e5); if (dd <= 7) out.push(['🚨 ' + f.type + (f.desc ? ' · ' + f.desc : ''), dd < 0 ? -dd + ' gün geçti' : dd + ' gün kaldı', dd < 0]); });
  return out;
}

