/* =========================================================
   6. PENCERELER (gelir/gider ve genel formlar)
   ========================================================= */
function openSheet(type, e) {
  const sh = ui.sheet = {id: e && e.id, type, catI: 'Paket geliri', catE: 'Yakıt'};
  if (e) sh[type === 'income' ? 'catI' : 'catE'] = e.cat;
  const chips = (obj, cur) => Object.keys(obj).map(c => `<button data-act="cat" data-v="${esc(c)}" class="${c === cur ? 'on' : ''}">${obj[c]} ${c}</button>`).join('');
  const v = e || {}, pl = plats(); if (v.platform && !pl.includes(v.platform)) pl.push(v.platform);
  $('#sheet').innerHTML = `<div class="scrim" data-act="close"></div><div class="sheet" data-type="${type}"><div class="grab"></div>
    <div class="seg t"><button data-act="stype" data-v="income" class="${type === 'income' ? 'on' : ''}">Gelir</button><button data-act="stype" data-v="expense" class="${type === 'expense' ? 'on' : ''}">Gider</button></div>
    <div class="f"><input id="f-amt" class="amtin" inputmode="decimal" placeholder="₺ 0" value="${v.amount || ''}"></div>
    <div class="f"><label>Kategori</label><div class="chips inc-only" data-k="catI">${chips(INC, sh.catI)}</div><div class="chips exp-only" data-k="catE">${chips(EXP, sh.catE)}</div></div>
    ${mod('plat') ? `<div class="f inc-only"><label>Platform</label><select id="f-plat"><option value="">— seç —</option>${pl.map(p => `<option ${p === v.platform ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></div>` : ''}
    <div class="f inc-only"><label>Paket sayısı</label><input id="f-ord" type="number" inputmode="numeric" value="${e ? v.orders || '' : 1}"></div>
    <div class="f"><label>Not (isteğe bağlı)</label><input id="f-note" placeholder="örn. Zincir restoran, gece mesaisi" value="${esc(v.note)}"></div>
    <div class="f g2"><div><label>Tarih</label><input id="f-date" type="date" value="${v.date || ui.date}"></div><div><label>Saat</label><input id="f-time" type="time" value="${e ? v.time || '' : nowTime()}"></div></div>
    ${mod('kdv') && S.set.kdv > 0 ? `<div class="f inc-only"><label class="chk"><input type="checkbox" id="f-kdv" ${e ? (v.kdv ? 'checked' : '') : (v.cat === 'Bahşiş' ? '' : 'checked')}> 🧾 Tutar KDV dahil (%${S.set.kdv})</label></div>` : ''}
    ${mod('cash') ? `<div class="f inc-only"><label class="chk"><input type="checkbox" id="f-cash" ${v.cash ? 'checked' : ''}> 💵 Elden nakit aldım</label></div>` : ''}
    ${mod('paid') ? `<div class="f inc-only"><label class="chk"><input type="checkbox" id="f-paid" ${v.paid === false ? '' : 'checked'}> Ödemesi hesaba geçti</label></div>` : ''}
    <div class="actions">${e ? '<button class="btn g" style="color:var(--exp);flex:.6" data-act="del">Sil</button>' : ''}<button class="btn p" data-act="save">${e ? 'Güncelle' : 'Kaydet'}</button></div></div>`;
  if (!e) setTimeout(() => $('#f-amt') && $('#f-amt').focus(), 280);
}
const closeSheet = () => { ui.sheet = null; ui.form = null; $('#sheet').innerHTML = ''; };
const val = id => { const el = $('#' + id); return el ? el.value.trim() : ''; };

function saveEntry() {
  const sh = ui.sheet, amt = num($('#f-amt').value);
  if (!(amt > 0)) return toast('Önce tutarı gir');
  const old = S.entries.find(x => x.id === sh.id) || {};
  const e = {...old, id: sh.id || uid(), date: val('f-date') || today(), time: val('f-time'), type: sh.type, cat: sh.type === 'income' ? sh.catI : sh.catE, amount: amt, note: val('f-note')};
  if (sh.type === 'income') { e.orders = parseInt(val('f-ord')) || 0; e.kdv = !!($('#f-kdv') && $('#f-kdv').checked); e.platform = val('f-plat'); e.paid = $('#f-paid') ? $('#f-paid').checked : true; e.cash = !!($('#f-cash') && $('#f-cash').checked); if (e.cash) e.paid = true; }
  else { delete e.orders; delete e.from; delete e.to; delete e.kdv; delete e.platform; delete e.paid; delete e.cash; }
  const i = S.entries.findIndex(x => x.id === e.id);
  if (i >= 0) S.entries[i] = e; else S.entries.push(e);
  ui.date = e.date; ui.tab = 'today';
  save(); closeSheet(); render(); toast(sh.id ? 'Güncellendi' : (e.type === 'income' ? 'Gelir eklendi' : 'Gider eklendi'));
}

/* Genel form: alanlar [{id,l,t,p,v,opts}] — onSave(get) true dönerse kapanır, metin dönerse hata gösterir */
function openForm(title, fields, onSave) {
  ui.form = {onSave};
  $('#sheet').innerHTML = `<div class="scrim" data-act="close"></div><div class="sheet"><div class="grab"></div><h1 style="margin:0 0 4px">${title}</h1>
    ${fields.map(f => `<div class="f"><label>${f.l}</label>${f.opts ? `<select id="ff-${f.id}">${f.opts.map(([v, t]) => `<option value="${v}" ${v == f.v ? 'selected' : ''}>${t}</option>`).join('')}</select>` :
      `<input id="ff-${f.id}" type="${f.t || 'text'}" ${f.t === 'number' ? 'inputmode="decimal"' : ''} placeholder="${esc(f.p || '')}" value="${esc(f.v ?? '')}">`}</div>`).join('')}
    <div class="actions"><button class="btn p" data-act="fsave">Kaydet</button></div></div>`;
}
function fuelForm() {
  openForm('⛽ Yakıt ekle', [{id: 'date', l: 'Tarih', t: 'date', v: today()}, {id: 'liters', l: 'Litre', t: 'number', p: 'örn. 6,5'}, {id: 'total', l: 'Toplam tutar (₺)', t: 'number', p: 'örn. 290'},
    {id: 'odo', l: 'Km sayacı (tüketim hesabı için)', t: 'number', p: odo() ? 'Son: ' + nf0.format(odo()) + ' km' : 'örn. 24500'}], g => {
    const liters = num(g('liters')), total = num(g('total'));
    if (!(liters > 0 && total > 0)) return 'Litre ve tutarı gir';
    const od = num(g('odo')), dt = g('date') || today(), before = Math.max(0, ...S.fuel.filter(x => x.date <= dt).map(x => x.odo || 0));
    if (od > 0 && od <= before) return 'Km sayacı önceki yakıttan (' + nf0.format(before) + ') büyük olmalı. Bilmiyorsan boş bırak.';
    const f = {id: uid(), date: g('date') || today(), liters, total, odo: num(g('odo'))};
    S.fuel.push(f); if (f.odo > (S.odo || 0)) S.odo = f.odo;
    S.entries.push({id: uid(), ref: f.id, date: f.date, time: nowTime(), type: 'expense', cat: 'Yakıt', amount: total, note: nf1.format(liters) + ' L' + (mod('multi') && S.vehicles.length > 1 ? ' · ' + vname() : '')});
    return true;
  });
}
function maintForm(name, kind, every) {
  openForm('🔧 Bakım hatırlatması', [{id: 'name', l: 'Ne için?', v: name || '', p: 'örn. Yağ değişimi'},
    {id: 'kind', l: 'Tür', v: kind || 'km', opts: [['km', 'Kilometreye göre'], ['date', 'Tarihe göre']]},
    {id: 'every', l: 'Kaç km’de bir? (km türü için)', t: 'number', v: every || '', p: 'örn. 3000'},
    {id: 'last', l: 'En son kaç km’de yapıldı? (km türü için)', t: 'number', v: odo() || '', p: 'örn. 24000'},
    {id: 'due', l: 'Bitiş / son tarih (tarih türü için)', t: 'date', v: addDays(today(), 365)}], g => {
    if (!g('name')) return 'Bir ad yaz';
    if (g('kind') === 'km') { if (!(num(g('every')) > 0)) return 'Kaç km’de bir olduğunu yaz'; S.maint.push({id: uid(), name: g('name'), kind: 'km', every: num(g('every')), last: num(g('last'))}); }
    else { if (!g('due')) return 'Tarih seç'; S.maint.push({id: uid(), name: g('name'), kind: 'date', due: g('due')}); }
    return true;
  });
}
function fixedForm() {
  openForm('🏠 Sabit gider', [{id: 'name', l: 'Gider adı', p: 'örn. Motor taksiti, Bağ-Kur, Kira'}, {id: 'amount', l: 'Aylık tutar (₺)', t: 'number', p: 'örn. 4500'}], g => {
    if (!g('name') || !(num(g('amount')) > 0)) return 'Ad ve tutarı gir';
    S.fixed.push({id: uid(), name: g('name'), amount: num(g('amount'))}); return true;
  });
}

/* =========================================================
   6b. EK MODÜLLER
   ========================================================= */
const clock = () => { const m = Math.max(0, Math.floor((Date.now() - S.shift) / 6e4)); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
function paydayCard() {
  const rows = Object.entries(S.set.payday || {}).filter(([, w]) => w !== '').map(([p, w]) => { let d = today(); while (wdi(d) !== +w) d = addDays(d, 1);
    return [d, p, S.entries.filter(e => e.type === 'income' && e.paid === false && (e.platform || '') === p).reduce((a, e) => a + e.amount, 0)]; }).sort();
  return `<h2>📆 Hakediş takvimi</h2><div class="card" style="padding:6px 14px">${rows.length ? rows.map(([d, p, a]) => `<div class="row" style="cursor:default"><div class="ico">📆</div><div class="rt"><b>${esc(p)}</b><small>${fdate(d, {weekday: 'long', day: 'numeric', month: 'long'})}</small></div><div class="amt ${a ? 'inc' : ''}">${a ? '+' + m0(a) : '—'}</div></div>`).join('') : '<div class="empty">Ayarlar › Hakediş günleri’nden platformların ödeme gününü seç.</div>'}</div>`;
}
function records() {
  const dn = {}; S.entries.forEach(e => dn[e.date] = (dn[e.date] || 0) + (e.type === 'income' ? e.amount : -e.amount));
  const ks = Object.keys(dn).sort(); if (!ks.length) return null;
  const bestD = ks.reduce((a, d) => dn[d] > dn[a] ? d : a); let bestW = 0, lng = 0, run = 0, cur = 0;
  ks.forEach(d => { let w = 0; for (let i = 0; i < 7; i++) w += dn[addDays(d, -i)] || 0; bestW = Math.max(bestW, w); });
  if (S.goal > 0) {
    for (let d = ks[0]; d <= today(); d = addDays(d, 1)) { if (isOff(d)) continue; if ((dn[d] || 0) >= S.goal) lng = Math.max(lng, ++run); else run = 0; }
    let d = today(); if (!isOff(d) && (dn[d] || 0) < S.goal) d = addDays(d, -1); while (d >= ks[0] && (isOff(d) || (dn[d] || 0) >= S.goal)) { if (!isOff(d)) cur++; d = addDays(d, -1); }
  }
  return {bestD, bd: dn[bestD], bestW, cur, lng, days: ks.length, total: ks.reduce((a, d) => a + dn[d], 0)};
}
function recCard() {
  const r = records(); if (!r) return '';
  const k = (b, l) => `<div><b>${b}</b><small>${l}</small></div>`;
  return `<h2>🏆 Rekorlar</h2><div class="card"><div class="kv" style="margin:0">${k(m0(r.bd), 'En iyi gün · ' + fdate(r.bestD, {day: 'numeric', month: 'short'}))}${k(m0(r.bestW), 'En iyi 7 gün')}${k(r.cur + ' 🔥', 'Hedef serisi (gün)')}${k(r.lng, 'En uzun seri')}${k(r.days, 'Kayıtlı gün')}${k(m0(r.total), 'Toplam net')}</div></div>`;
}
function taxCard() {
  const out = [], t = new Date(); let y = t.getFullYear(), q = Math.floor(t.getMonth() / 3);
  for (let i = 0; i < 4; i++) { const s2 = sum(inRange(y + '-' + pad(q * 3 + 1) + '-01', y + '-' + pad(q * 3 + 3) + '-31')); out.push([`${y} · ${q + 1}. çeyrek`, Math.max(s2.net, 0), `Net ${m0(s2.net)}`, `Gelir ${m0(s2.inc)} · Gider ${m0(s2.exp)}`]); if (--q < 0) { q = 3; y--; } }
  return `<h2>📑 Çeyreklik özet <span class="sm">vergi hazırlığı</span></h2><div class="card">${bars(out)}<p class="hint">Muhasebeci için Ayarlar › CSV ile tüm kayıtları dışa aktarabilirsin.</p></div>`;
}
const vname = () => (S.vehicles.find(v => v.id === S.vid) || {}).name || '';
function stash() { const c = S.vehicles.find(v => v.id === S.vid); if (c) Object.assign(c, {odo: S.odo, price: S.set.motorPrice, resale: S.set.motorResale, life: S.set.motorLife, fuel: S.fuel, maint: S.maint}); }
function switchVeh(id) {
  const n = S.vehicles.find(v => v.id === id); if (!n) return;
  stash(); S.vid = id; S.odo = n.odo || 0; S.set.motorPrice = n.price || 0; S.set.motorResale = n.resale || 0; S.set.motorLife = n.life || 0; S.fuel = n.fuel || []; S.maint = n.maint || [];
  save(); render();
}
function vehCard() {
  if (!S.vehicles.length) { S.vehicles = [{id: 'v0', name: 'Motor'}]; S.vid = 'v0'; }
  return `<div class="card" style="margin-bottom:10px"><label>Aktif araç</label><div class="chips">${S.vehicles.map(v => `<button data-act="veh" data-v="${esc(v.id)}" class="${v.id === S.vid ? 'on' : ''}">${esc(v.name)}</button>`).join('')}<button data-act="vehnew">＋ Araç</button></div>
    ${S.vehicles.length > 1 ? '<button class="btn g s" style="margin-top:10px" data-act="vdel">Aktif aracı sil</button>' : ''}
    <p class="hint">Km sayacı, yakıt, bakım ve amortisman seçili araca göre tutulur. Gelir ve giderler tek hesapta toplanır; raporlar seçili aracın amortismanını kullanır.</p></div>`;
}
function dailyData(d) {
  const L = S.entries.filter(e => e.date === d), grp = (f, k) => { const o = {}; L.filter(f).forEach(e => o[k(e)] = (o[k(e)] || 0) + e.amount); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  return {L, t: sum(L), di: dayInfo(d), wh: workH(d), pl: grp(e => e.type === 'income' && e.platform, e => e.platform), ex: grp(e => e.type === 'expense', e => e.cat), zn: grp(e => e.type === 'income' && e.from, e => e.from)};
}
function dailyText(d) {
  const {t, di, wh, pl, ex} = dailyData(d);
  return [`📄 Günlük rapor · ${fdate(d, {day: 'numeric', month: 'long', weekday: 'long'})}`, `Net: ${money(t.net)} (Gelir ${money(t.inc)} · Gider ${money(t.exp)})`,
    t.orders ? `Paket: ${t.orders} · paket başı ${m0(t.net / t.orders)}` : '', wh ? `Çalışma: ${nf1.format(wh)} sa · saatlik ${m0(t.net / wh)}` : '', di.km ? `Km: ${nf0.format(di.km)} · km başı ₺${nf2.format(t.net / di.km)}` : '',
    pl.length ? 'Platform: ' + pl.map(([p, v]) => p + ' ' + m0(v)).join(', ') : '', ex.length ? 'Giderler: ' + ex.map(([c, v]) => c + ' ' + m0(v)).join(', ') : ''].filter(Boolean).join('\n');
}
function dailySheet(d) {
  const {L, t, di, wh, pl, ex, zn} = dailyData(d), k = (v, l) => `<div><b>${v}</b><small>${l}</small></div>`;
  const cmp = (l, d2) => { const n2 = sum(S.entries.filter(e => e.date === d2)).net, ch = n2 ? Math.round((t.net - n2) / Math.abs(n2) * 100) : null;
    return `<div class="note"><span>${l}</span><b>${m0(n2)} <i class="${t.net >= n2 ? 'inc' : 'exp'}" style="font-style:normal;font-size:12px">${ch === null ? '' : (t.net >= n2 ? '▲' : '▼') + ' %' + Math.abs(ch)}</i></b></div>`; };
  const hr = Array(24).fill(0); L.forEach(e => { if (e.type === 'income' && e.time) hr[+e.time.slice(0, 2)] += e.amount; });
  const times = L.filter(e => e.time).map(e => e.time).sort(), big = L.filter(e => e.type === 'income').sort((a, b) => b.amount - a.amount)[0];
  $('#sheet').innerHTML = `<div class="scrim" data-act="close"></div><div class="sheet"><div class="grab"></div>
    <div class="sm">📄 Günlük rapor</div><h1 style="margin:2px 0 6px;text-transform:capitalize">${fdate(d, {day: 'numeric', month: 'long', weekday: 'long'})}</h1>
    <div class="sumline"><span class="num ${t.net < 0 ? 'exp' : ''}">${money(t.net)}</span><span class="sm">net kazanç</span></div>
    <div class="kv">${k(m0(t.inc), 'Gelir')}${k(m0(t.exp), 'Gider')}${k(t.orders, 'Paket')}</div>
    <div class="kv">${k(wh ? nf1.format(wh) + ' sa' : '—', 'Çalışma' + (mod('break') && di.brk ? ' (molasız)' : ''))}${k(rate(t.net, wh), 'Saatlik net')}${k(di.km ? '₺' + nf2.format(t.net / di.km) : '—', 'Km başı net')}</div>
    <h2>Karşılaştırma</h2><div class="card" style="padding:6px 14px">${cmp('Bir önceki gün', addDays(d, -1))}${cmp('Geçen hafta aynı gün', addDays(d, -7))}</div>
    ${L.length ? '' : '<div class="empty">Bu gün için kayıt yok.</div>'}
    ${pl.length ? `<h2>Platformlar</h2><div class="card">${bars(pl.map(([p, v]) => [esc(p), v, m0(v)]))}</div>` : ''}
    ${ex.length ? `<h2>Giderler</h2><div class="card">${bars(ex.map(([c, v]) => [(ICON[c] || '') + ' ' + esc(c), v, m0(v)]), 'e')}</div>` : ''}
    ${zn.length ? `<h2>Çıkış bölgeleri</h2><div class="card">${bars(zn.slice(0, 4).map(([z, v]) => ['📍 ' + esc(z), v, m0(v)]))}</div>` : ''}
    ${hr.some(v => v) ? `<h2>Saat dağılımı</h2><div class="card">${chart(hr.slice(6), hr.slice(6).map((_, i) => (i + 6) % 3 === 0 ? i + 6 : ''), false)}</div>` : ''}
    ${times.length ? `<p class="hint">İlk kayıt ${times[0]} · son kayıt ${times[times.length - 1]}${big ? ' · en büyük gelir ' + m0(big.amount) : ''}</p>` : ''}
    <div class="actions"><button class="btn g" data-act="dcopy" data-v="${d}">📋 Kopyala</button><button class="btn p" data-act="close">Kapat</button></div></div>`;
}
function weekBar(d) {
  const ws = addDays(d, -wdi(d)), n = sum(inRange(ws, addDays(ws, 6))).net, g = S.set.weekGoal, p = Math.max(0, Math.min(100, n / g * 100));
  return `<div class="card" style="margin-top:10px;padding:12px 15px"><div class="note" style="padding:0 0 8px"><span>📅 Bu hafta</span><b>${m0(n)} / ${m0(g)}</b></div><div class="bar d"><i style="width:${p}%"></i></div></div>`;
}
function weekStats(k) {
  const ws = addDays(addDays(today(), -wdi(today())), k * 7), we = addDays(ws, 6), l = inRange(ws, we), by = {};
  l.forEach(e => by[e.date] = (by[e.date] || 0) + (e.type === 'income' ? e.amount : -e.amount));
  const ds = Object.keys(by).filter(d => l.some(e => e.date === d && e.type === 'income')), best = ds.length ? ds.reduce((a, d) => by[d] > by[a] ? d : a) : null;
  return {ws, we, t: sum(l), days: ds.length, best, bn: best ? by[best] : 0};
}
function weeklyCard() {
  const a = weekStats(0), b = weekStats(-1), wg = S.set.weekGoal, ch = b.t.net ? Math.round((a.t.net - b.t.net) / Math.abs(b.t.net) * 100) : null, k = (v, l) => `<div><b>${v}</b><small>${l}</small></div>`;
  return `<h2>📅 Haftalık özet <button data-act="wcopy">Kopyala</button></h2><div class="card"><div class="sumline"><span class="num ${a.t.net < 0 ? 'exp' : ''}">${money(a.t.net)}</span><span class="sm">${fdate(a.ws, {day: 'numeric', month: 'short'})} – ${fdate(a.we, {day: 'numeric', month: 'short'})}</span></div>
    ${wg > 0 ? `<div class="bar d" style="margin-top:10px"><i style="width:${Math.max(0, Math.min(100, a.t.net / wg * 100))}%"></i></div><div class="sm" style="margin-top:6px">Haftalık hedef ${m0(wg)} · %${Math.round(a.t.net / wg * 100)}</div>` : ''}
    <div class="kv">${k(m0(a.t.inc), 'Gelir')}${k(m0(a.t.exp), 'Gider')}${k(a.days, 'Çalışılan gün')}</div>
    <div class="kv">${k(a.t.orders, 'Paket')}${k(a.best ? m0(a.bn) : '—', 'En iyi gün' + (a.best ? ' · ' + fdate(a.best, {weekday: 'short'}) : ''))}${k(ch === null ? '—' : (ch >= 0 ? '▲' : '▼') + ' %' + Math.abs(ch), 'Geçen haftaya göre')}</div></div>`;
}
function endBreak() { const k = iso(new Date(S.brk)), d = S.days[k] = S.days[k] || {}; d.brk = (d.brk || 0) + Math.round((Date.now() - S.brk) / 6e4); S.brk = null; }
function mcompCard(y, m, t) {
  const cm = ui.month === today().slice(0, 7), dd = +today().slice(8), d = new Date(y, m - 2, 1), pm = d.getFullYear() + '-' + pad(d.getMonth() + 1);
  const pl = inRange(pm + '-01', pm + '-' + (cm ? pad(dd) : '31')), cl = inRange(ui.month + '-01', ui.month + '-31'), p = sum(pl);
  const days = l => new Set(l.filter(e => e.type === 'income').map(e => e.date)).size;
  const row = (l, a, b, bad, f) => { const up = a >= b, ch = b ? Math.abs(Math.round((a - b) / Math.abs(b) * 100)) : null;
    return `<div class="note"><span>${l}</span><b>${f(a)} <i class="${up !== !!bad ? 'inc' : 'exp'}" style="font-style:normal;font-size:12px">${ch === null ? '' : ch === 0 ? '=' : (up ? '▲' : '▼') + ' %' + ch}</i> <i class="sm" style="font-style:normal;font-weight:500">(${f(b)})</i></b></div>`; };
  return `<h2>📊 ${d.toLocaleDateString('tr-TR', {month: 'long'})} ayıyla karşılaştırma${cm ? ' <span class="sm">aynı güne kadar</span>' : ''}</h2><div class="card" style="padding:8px 14px">${row('Net', t.net, p.net, 0, m0)}${row('Gelir', t.inc, p.inc, 0, m0)}${row('Gider', t.exp, p.exp, 1, m0)}${row('Paket', t.orders, p.orders, 0, nf0.format)}${row('Çalışılan gün', days(cl), days(pl), 0, nf0.format)}</div>`;
}
function reconcCard() {
  const rows = S.recs.slice().sort((a, b) => b.to.localeCompare(a.to)).map(r => {
    const mine = S.entries.filter(e => e.type === 'income' && e.platform === r.platform && e.date >= r.from && e.date <= r.to).reduce((a, e) => a + e.amount, 0), df = r.amount - mine, ok = Math.abs(df) < 1;
    return `<div class="row" style="cursor:default"><div class="rt"><b>${esc(r.platform)}</b><small style="white-space:normal">${fdate(r.from, {day: 'numeric', month: 'short'})} – ${fdate(r.to, {day: 'numeric', month: 'short'})} · kaydın ${m0(mine)} · yatan ${m0(r.amount)}</small></div><div class="amt ${ok ? 'inc' : df < 0 ? 'exp' : ''}">${ok ? '✓' : (df > 0 ? '+' : '') + m0(df)}</div><button class="btn g s" data-act="recdel" data-id="${esc(r.id)}">Sil</button></div>`; });
  return `<h2>🧾 Hakediş karşılaştırma <button data-act="recnew">＋ Ekle</button></h2><div class="card" style="padding:6px 14px">${rows.length ? rows.join('') : '<div class="empty">Platformun yatırdığı tutarı girersen kendi kaydınla farkı gösteririm. Eksik yatan para hemen belli olur.</div>'}</div>`;
}
function recForm() {
  openForm('🧾 Hakediş karşılaştır', [{id: 'platform', l: 'Platform', opts: plats().map(p => [p, p])}, {id: 'from', l: 'Dönem başı', t: 'date', v: addDays(today(), -6)},
    {id: 'to', l: 'Dönem sonu', t: 'date', v: today()}, {id: 'amount', l: 'Platformun yatırdığı tutar (₺)', t: 'number'}], g => {
    const a = g('from'), b = g('to'), p = g('platform'), amt = num(g('amount'));
    if (!p || !a || !b || a > b || !(amt > 0)) return 'Platform, tarihler ve tutarı kontrol et';
    S.recs.push({id: uid(), platform: p, from: a, to: b, amount: amt});
    S.entries.forEach(e => { if (e.type === 'income' && e.platform === p && e.date >= a && e.date <= b) e.paid = true; });
    return true;
  });
}
function fineForm() {
  openForm('🚨 Ceza / kaza kaydı', [{id: 'type', l: 'Tür', opts: [['Trafik cezası', 'Trafik cezası'], ['Kaza / Hasar', 'Kaza / Hasar'], ['Sigorta dosyası', 'Sigorta dosyası']]},
    {id: 'desc', l: 'Açıklama', p: 'örn. Kırmızı ışık, 15 Kasım'}, {id: 'amount', l: 'Tutar (₺)', t: 'number'}, {id: 'due', l: 'Son ödeme tarihi (isteğe bağlı)', t: 'date'}], g => {
    if (!(num(g('amount')) > 0)) return 'Tutarı gir';
    S.fines.push({id: uid(), type: g('type'), desc: g('desc'), amount: num(g('amount')), due: g('due'), paid: false}); return true;
  });
}

