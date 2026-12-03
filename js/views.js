/* =========================================================
   4. ORTAK PARÇALAR
   ========================================================= */
function entryRow(e, showDate) {
  const route = e.from || e.to ? (e.from || '?') + ' → ' + (e.to || '?') : '';
  const sub = [showDate ? fdate(e.date, {day: 'numeric', month: 'short'}) : (e.time || ''), e.platform, route, e.type === 'income' && e.orders > 0 ? e.orders + ' paket' : '', e.cash ? '💵 nakit' : '', e.note].filter(Boolean).join(' · ');
  const pend = mod('paid') && e.type === 'income' && e.paid === false;
  return `<div class="row" data-act="edit" data-id="${esc(e.id)}"><div class="ico">${ICON[e.cat] || '•'}</div>
    <div class="rt"><b>${esc(e.cat)}${pend ? '<span class="pend">⏳ bekliyor</span>' : ''}</b><small>${esc(sub) || '&nbsp;'}</small></div>
    <div class="amt ${e.type === 'income' ? 'inc' : 'exp'}">${e.type === 'income' ? '+' : '−'}${money(e.amount).replace('−', '')}</div></div>`;
}
function bars(items, cls) {
  if (!items.length) return '';
  const mx = Math.max(...items.map(i => i[1]), 1);
  return items.map(([l, v, s, x]) => `<div class="cat ${cls || ''}"><div class="h"><span>${l}</span><span>${s}</span></div><div class="b"><i style="width:${Math.max(2, v / mx * 100)}%"></i></div>${x ? `<div class="sm" style="margin-top:4px">${x}</div>` : ''}</div>`).join('');
}
function chart(vals, labels, showVals) {
  const W = 320, H = 100, top = 16;
  const mx = Math.max(0, ...vals), mn = Math.min(0, ...vals), rg = (mx - mn) || 1;
  const y = v => top + (mx - v) / rg * H, bw = W / vals.length;
  let s = `<svg viewBox="0 0 ${W} 138" class="chart" role="img" aria-label="Grafik"><line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>`;
  vals.forEach((v, i) => {
    const w = bw * .62, x = i * bw + bw * .19, y1 = y(Math.max(v, 0)), y2 = y(Math.min(v, 0));
    s += `<rect x="${x}" y="${y1}" width="${w}" height="${Math.max(v ? 2 : 0, y2 - y1)}" rx="3" fill="${v < 0 ? 'var(--exp)' : 'var(--acc)'}"/>`;
    if (showVals && v) s += `<text x="${x + w / 2}" y="${v < 0 ? y2 + 11 : y1 - 4}" text-anchor="middle" font-size="9" font-weight="700" fill="var(--ink)">${nf0.format(v)}</text>`;
    if (labels[i] !== '' && labels[i] != null) s += `<text x="${x + w / 2}" y="132" text-anchor="middle" font-size="9" fill="var(--mut)">${labels[i]}</text>`;
  });
  return s + '</svg>';
}

/* =========================================================
   5. EKRANLAR
   ========================================================= */
function toolsOn() { return mod('fuel') || mod('maint') || mod('calc') || mod('fines') || mod('fixed') || mod('multi') || mod('cari'); }
const duesOn = () => mod('paid') || mod('payday') || mod('reconc') || mod('cari');
function render() {
  if (ui.tab === 'dues' && !duesOn()) ui.tab = 'today';
  const nav = [['today','🏍️','Bugün'],['history','🗓️','Kayıtlar'],['report','📊','Raporlar'], ...(duesOn() ? [['dues','💰','Hakediş']] : []), ['more','⚙️','Daha fazla']];
  $('#nav').innerHTML = nav.map(([k, i, l]) => `<button data-act="tab" data-v="${k}" class="${ui.tab === k ? 'on' : ''}"><span>${i}</span>${l}</button>`).join('');
  $('#app').innerHTML = ({today: vToday, history: vHistory, report: vReport, dues: vDues, more: vMore})[ui.tab]();
  if (ui.tab === 'more' && ui.more === 'tools' && mod('calc')) calc();
}
function vMore() {
  if (!toolsOn()) ui.more = 'settings';
  const sub = toolsOn() ? `<div class="seg" style="margin-bottom:12px"><button data-act="more" data-v="tools" class="${ui.more === 'tools' ? 'on' : ''}">🧰 Araçlar</button><button data-act="more" data-v="settings" class="${ui.more === 'settings' ? 'on' : ''}">⚙️ Ayarlar</button></div>` : '';
  return sub + (ui.more === 'tools' ? vTools() : vSettings());
}

/* ---------- BUGÜN ---------- */
function vToday() {
  const d = ui.date, list = S.entries.filter(e => e.date === d), t = sum(list), di = dayInfo(d), isToday = d === today();
  const pct = S.goal > 0 ? Math.max(0, Math.min(100, t.net / S.goal * 100)) : 0;
  const label = isToday ? 'Bugün' : d === addDays(today(), -1) ? 'Dün' : fdate(d, {weekday: 'long'});
  const al = isToday ? alerts() : [];
  return `<h1>🏍️ Kurye Kazancım</h1>
  ${al.length ? `<div class="banner"><b>🔔 Bakım hatırlatması</b>${al.map(a => `<div><span>${esc(a[0])}</span><b class="${a[2] ? 'r' : ''}">${a[1]}</b></div>`).join('')}</div>` : ''}
  <div class="daynav"><button class="ar" data-act="day" data-v="-1">‹</button>
    <div class="t"><b>${label}</b><small>${fdate(d, {day: 'numeric', month: 'long', year: 'numeric', weekday: isToday ? 'long' : undefined})}</small></div>
    <button class="ar" data-act="day" data-v="1" ${isToday ? 'disabled style="opacity:.3"' : ''}>›</button></div>
  <div class="card hero"><small>NET KAZANÇ</small><div class="big">${money(t.net)}</div>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <div class="goaltxt"><span>${S.goal > 0 ? (t.net >= S.goal ? 'Hedef aşıldı 🎉' : 'Hedefe ' + m0(S.goal - t.net) + ' kaldı') : 'Hedef belirlenmedi'}</span><span>Hedef ${m0(S.goal)} · %${Math.round(pct)}</span></div></div>
  <div class="two"><div class="card mini"><small>Gelir</small><div class="num inc">${money(t.inc)}</div></div>
    <div class="card mini"><small>Gider</small><div class="num exp">${money(t.exp)}</div></div></div>
  ${isOff(d) ? '<div class="card" style="margin-top:10px;padding:10px 14px"><div class="note"><span>🏖️ İzin günü</span><b>seri ve tahmin etkilenmez</b></div></div>' : ''}
  <div class="addrow"><button class="btn i" data-act="new" data-v="income">＋ Gelir</button><button class="btn e" data-act="new" data-v="expense">＋ Gider</button></div>
  <h2>Vardiya</h2>
  <div class="card">${mod('shift') && isToday ? `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px"><div><div class="sm">Mesai sayacı</div><b class="num" id="shclock" style="font-size:24px">${S.shift ? clock() : '—'}</b></div><button class="btn ${S.shift ? 'e' : 'i'}" style="padding:12px 18px;font-size:14px" data-act="shift">${S.shift ? '⏹ Bitir' : '▶ Başlat'}</button></div>` : ''}${mod('break') && isToday && S.shift ? `<div style="display:flex;justify-content:space-between;align-items:center;margin:-4px 0 14px"><span class="sm">☕ Mola: ${di.brk || 0} dk <b id="bkclock">${S.brk ? '· şu an ' + Math.floor((Date.now() - S.brk) / 6e4) + ' dk' : ''}</b></span><button class="btn g s" data-act="brk">${S.brk ? 'Molayı bitir' : 'Mola ver'}</button></div>` : ''}<div class="shift">
    <div><label>Çalışılan saat</label><input type="number" inputmode="decimal" step="0.25" placeholder="örn. 9" value="${di.hours || ''}" data-bind="hours"></div>
    <div><label>Yapılan km</label><input type="number" inputmode="decimal" placeholder="örn. 120" value="${di.km || ''}" data-bind="km"></div></div>
    ${mod('tags') ? `<label style="margin-top:14px">Günün durumu</label><div class="chips">${Object.entries(TAGS).map(([k, [i, l]]) => `<button data-act="tag" data-v="${k}" class="${(di.tags || []).includes(k) ? 'on' : ''}">${i} ${l}</button>`).join('')}</div>` : ''}${mod('off') ? `<button class="btn g" style="width:100%;margin-top:14px" data-act="off">${di.off ? '✓ İzin günü — kaldır' : '🏖️ Bu günü izin günü yap'}</button>` : ''}</div>
  <h2>Kayıtlar (${list.length})</h2>
  <div class="card" style="padding:6px 14px">${list.length ? list.slice().sort((a, b) => (b.time || '').localeCompare(a.time || '') || b.id.localeCompare(a.id)).map(e => entryRow(e)).join('') :
    '<div class="empty"><div class="e1">🛵</div>Bu gün için kayıt yok.<br>Yukarıdan gelir veya gider ekle.</div>'}</div>`;
}

/* ---------- GEÇMİŞ ---------- */
function histList() {
  const q = ui.q.trim().toLowerCase();
  let list = inRange(ui.month + '-01', ui.month + '-31');
  if (ui.f === 'income' || ui.f === 'expense') list = list.filter(e => e.type === ui.f);
  if (ui.f === 'pending') list = list.filter(e => e.type === 'income' && e.paid === false);
  if (q) list = list.filter(e => [e.cat, e.note, e.from, e.to, e.platform].join(' ').toLowerCase().includes(q));
  if (ui.f === 'all' && !q) {
    const by = {}; list.forEach(e => (by[e.date] = by[e.date] || []).push(e));
    const days = Object.keys(by).sort().reverse();
    return days.length ? days.map(d => {
      const s = sum(by[d]), tags = mod('tags') ? (dayInfo(d).tags || []).map(k => TAGS[k][0]).join('') : '';
      return `<div class="dayrow" data-act="goday" data-v="${d}"><div class="d"><b>${d.slice(8)}</b><small>${fdate(d, {weekday: 'short'})}</small></div>
        <div class="rt"><b>${money(s.net)} ${tags}</b><small>Gelir ${m0(s.inc)} · Gider ${m0(s.exp)}${s.orders ? ' · ' + s.orders + ' paket' : ''}</small></div><span style="color:var(--mut)">›</span></div>`;
    }).join('') : '<div class="empty"><div class="e1">📭</div>Bu ay kayıt yok.</div>';
  }
  list.sort((a, b) => b.date.localeCompare(a.date) || (b.time || '').localeCompare(a.time || ''));
  const s = sum(list);
  return list.length ? `<div class="note" style="padding:4px 4px 8px"><span>${list.length} kayıt</span><b>Gelir ${m0(s.inc)} · Gider ${m0(s.exp)}</b></div>` + list.map(e => entryRow(e, true)).join('') : '<div class="empty"><div class="e1">🔍</div>Eşleşen kayıt yok.</div>';
}
function vHistory() {
  const [y, m] = ui.month.split('-').map(Number), L = inRange(ui.month + '-01', ui.month + '-31'), n = new Set(L.map(e => e.date)).size;
  const title = new Date(y, m - 1, 1).toLocaleDateString('tr-TR', {month: 'long', year: 'numeric'});
  return `<h1>🗓️ Kayıtlar</h1>
  <div class="daynav"><button class="ar" data-act="month" data-v="-1">‹</button><div class="t"><b>${title}</b><small>${n} gün · ${L.length} kayıt</small></div><button class="ar" data-act="month" data-v="1">›</button></div>
  <input id="hq" placeholder="🔍 Ara: not, platform…" value="${esc(ui.q)}" style="margin-bottom:10px">
  <div class="chips" style="margin-bottom:10px">${[['all','Tümü'],['income','Gelir'],['expense','Gider'], ...(mod('paid') ? [['pending','⏳ Bekleyen']] : [])].map(([k, l]) => `<button data-act="filt" data-v="${k}" class="${ui.f === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  <div class="card" style="padding:4px 14px" id="hl">${histList()}</div>`;
}

/* ---------- RAPOR ---------- */
function vReport() {
  const n = ui.days > 0 ? ui.days : +today().slice(8), end = today(), start = addDays(end, -(n - 1)), list = inRange(start, end), t = sum(list);
  const ds = Array.from({length: n}, (_, i) => addDays(start, i));
  const nets = ds.map(d => sum(list.filter(e => e.date === d)).net);
  const step = n <= 31 ? 5 : 15;
  const labels = ds.map((d, i) => n <= 7 ? fdate(d, {weekday: 'short'}) : (i % step === 0 || i === n - 1 ? +d.slice(8) : ''));
  const worked = ds.filter(d => list.some(e => e.date === d && e.type === 'income'));
  const hrs = ds.reduce((a, d) => a + workH(d), 0), km = ds.reduce((a, d) => a + (+dayInfo(d).km || 0), 0);
  const best = worked.length ? worked.reduce((a, d) => nets[ds.indexOf(d)] > nets[ds.indexOf(a)] ? d : a) : null;
  const ex = {}; list.filter(e => e.type === 'expense').forEach(e => ex[e.cat] = (ex[e.cat] || 0) + e.amount);
  const exL = Object.entries(ex).sort((a, b) => b[1] - a[1]);
  const fuel = ex['Yakıt'] || 0;
  const fx = mod('fixed') ? fixedTotal() / 30 * n : 0, real = t.net - fx;
  const tax = mod('tax') && S.set.tax > 0 ? Math.max(0, real) * S.set.tax / 100 : 0;
  const prev = sum(inRange(addDays(start, -n), addDays(start, -1)));
  const am = amort() * km, cashSum = mod('cash') ? list.filter(e => e.type === 'income' && e.cash).reduce((a, e) => a + e.amount, 0) : 0, kv = [];
  if (fx > 0) kv.push([m0(real), 'Gerçek net (sabit gider düşülmüş)']);
  if (am > 0) kv.push([m0(am), 'Motor amortismanı (bilgi)']);
  const kdvR = kdvOf(list);
  if (kdvR > 0) kv.push([m0(kdvR), 'İçindeki KDV (%' + S.set.kdv + ')'], [m0(t.inc - kdvR), 'KDV hariç gelir']);
  if (tax > 0) kv.push([m0(tax), 'Vergi / SGK payı'], [m0(real - tax), 'Cebinde kalan']);
  if (cashSum > 0) kv.push([m0(cashSum), 'Elden nakit']);

  /* son 90 günlük analizler */
  const L90 = inRange(addDays(end, -89), end), dn = {};
  L90.forEach(e => { const x = dn[e.date] = dn[e.date] || {inc: 0, net: 0}; x.net += e.type === 'income' ? e.amount : -e.amount; if (e.type === 'income') x.inc += e.amount; });
  const wd = Array.from({length: 7}, () => ({s: 0, c: 0}));
  Object.entries(dn).forEach(([d, x]) => { if (x.inc > 0) { const i = wdi(d); wd[i].s += x.net; wd[i].c++; } });
  const wdAvg = wd.map(x => x.c ? Math.round(x.s / x.c) : 0);
  const hr = Array(24).fill(0); L90.forEach(e => { if (e.type === 'income' && e.time) hr[+e.time.slice(0, 2)] += e.amount; });
  const hrTotal = hr.reduce((a, b) => a + b, 0);
  let bw = {s: 0, h: 0}; for (let h = 0; h < 22; h++) { const s = hr[h] + hr[h + 1] + hr[h + 2]; if (s > bw.s) bw = {s, h}; }

  /* platform ve bölge */
  const pl = {}; list.filter(e => e.type === 'income').forEach(e => { const k = e.platform || 'Belirtilmemiş'; const x = pl[k] = pl[k] || {s: 0, o: 0}; x.s += e.amount; x.o += e.orders || 0; });
  const plL = Object.entries(pl).sort((a, b) => b[1].s - a[1].s);
  const zn = {}; list.filter(e => e.type === 'income' && e.from).forEach(e => { const z = zn[e.from] = zn[e.from] || {s: 0, c: 0}; z.s += e.amount; z.c += e.orders || 1; });
  const znL = Object.entries(zn).sort((a, b) => b[1].s - a[1].s).slice(0, 5);
  const rt = {}; list.filter(e => e.type === 'income' && e.from && e.to).forEach(e => { const k = e.from + ' → ' + e.to; const x = rt[k] = rt[k] || {s: 0, c: 0}; x.s += e.amount; x.c += e.orders || 1; });
  const rtL = Object.entries(rt).sort((a, b) => b[1].c - a[1].c).slice(0, 4);

  /* etiket etkisi */
  const dayKeys = Object.keys(dn).filter(d => dn[d].inc > 0);
  const avg = a => a.length ? a.reduce((x, d) => x + dn[d].net, 0) / a.length : 0;
  const tagRows = Object.entries(TAGS).map(([k, [i, l]]) => {
    const w = dayKeys.filter(d => (dayInfo(d).tags || []).includes(k)); if (!w.length) return null;
    const o = dayKeys.filter(d => !(dayInfo(d).tags || []).includes(k));
    return [`${i} ${l}`, avg(w), `${m0(avg(w))}/gün (${w.length} gün) · diğer ${m0(avg(o))}`];
  }).filter(Boolean);

  /* akıllı yorumlar */
  const ins = [];
  const bi = wdAvg.indexOf(Math.max(...wdAvg)); if (wd[bi].c >= 2) ins.push(['📅', `En kazançlı günün <b>${['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'][bi]}</b> (ortalama ${m0(wdAvg[bi])} net).`]);
  if (bw.s > 0 && hrTotal > 0) ins.push(['🕒', `En verimli saatlerin <b>${pad(bw.h)}:00–${pad(bw.h + 3)}:00</b>; gelirinin %${Math.round(bw.s / hrTotal * 100)}'i bu aralıkta geliyor.`]);
  if (t.inc > 0 && fuel > 0) ins.push(['⛽', `Yakıt, gelirinin <b>%${Math.round(fuel / t.inc * 100)}</b>'ini götürüyor.`]);
  if (prev.net !== 0 && t.net !== 0) { const ch = (t.net - prev.net) / Math.abs(prev.net) * 100; ins.push([ch >= 0 ? '📈' : '📉', `${n === 1 ? 'Düne' : 'Önceki ' + n + ' güne'} göre net kazancın <b>%${Math.abs(Math.round(ch))} ${ch >= 0 ? 'arttı' : 'azaldı'}</b>.`]); }
  if (plL.length > 1 && plL[0][0] !== 'Belirtilmemiş') ins.push(['🏢', `En çok kazandıran platform <b>${esc(plL[0][0])}</b> (%${Math.round(plL[0][1].s / t.inc * 100)}).`]);

  return `<h1>📊 Raporlar</h1>
  <div class="seg" style="margin-bottom:12px">${[[1, 'Bugün'], [7, '7 gün'], [0, 'Bu ay'], [90, '90 gün']].map(([k, l]) => `<button data-act="range" data-v="${k}" class="${ui.days === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  <div class="card"><span class="sm">Toplam net · günlük kazanç</span>
    <div class="sumline"><span class="num ${t.net < 0 ? 'exp' : ''}">${money(t.net)}</span><span class="sm">${n === 1 ? fdate(end, {day: 'numeric', month: 'long'}) : worked.length + ' gün çalışıldı'}</span></div>
    ${n > 1 ? `<div style="margin-top:10px">${chart(nets, labels, n <= 7)}</div>` : ''}
    ${kv.length ? `<div class="kv">${kv.map(k => `<div><b>${k[0]}</b><small>${k[1]}</small></div>`).join('')}</div>` : ''}</div>
  <div class="stats" style="margin-top:10px">
    <div class="card mini"><small>Toplam gelir</small><div class="num inc">${m0(t.inc)}</div></div>
    <div class="card mini"><small>Toplam gider</small><div class="num exp">${m0(t.exp)}</div></div>
    <div class="card mini"><small>Çalışılan gün başı net</small><div class="num">${worked.length ? m0(t.net / worked.length) : '—'}</div></div>
    <div class="card mini"><small>En iyi gün</small><div class="num">${best ? m0(nets[ds.indexOf(best)]) : '—'}</div><small>${best ? fdate(best, {day: 'numeric', month: 'long'}) : ''}</small></div>
    <div class="card mini"><small>Paket sayısı</small><div class="num">${t.orders}</div><small>${t.orders ? 'Paket başı ' + m0(t.net / t.orders) : ''}</small></div>
    <div class="card mini"><small>Saatlik net</small><div class="num">${rate(t.net, hrs)}</div><small>${hrs ? nf0.format(hrs) + ' saat' : 'Vardiya saati gir'}</small></div>
    <div class="card mini"><small>Km başı net</small><div class="num">${km ? '₺' + nf2.format(t.net / km) : '—'}</div><small>${km ? nf0.format(km) + ' km' : 'Km gir'}</small></div>
    <div class="card mini"><small>Günlük ortalama gider</small><div class="num">${m0(t.exp / n)}</div><small>${t.inc ? 'Gelirin %' + Math.round(t.exp / t.inc * 100) + "'i" : ''}</small></div></div>
  ${goalsBlock()}
  ${ui.days === 0 && mod('mcomp') ? mcompBlock(t) : ''}
  ${mod('daily') ? `<button class="btn g" style="width:100%;margin-top:10px" data-act="daily">📄 Günlük rapor · ${fdate(ui.date, {day: 'numeric', month: 'short'})}</button>` : ''}
  ${mod('insight') && ins.length ? `<h2>💡 Yorumlar</h2><div class="card" style="padding:6px 14px">${ins.map(i => `<div class="ins"><span>${i[0]}</span><span>${i[1]}</span></div>`).join('')}</div>` : ''}
  ${mod('weekly') ? weeklyCard() : ''}
  ${mod('records') ? recCard() : ''}
  ${calBlock()}
  ${mod('plat') && plL.length ? `<h2>Platformlar</h2><div class="card">${bars(plL.map(([k, v]) => [esc(k), v.s, m0(v.s) + (v.o ? ' · ' + v.o + ' paket' : '')]))}</div>` : ''}
  <h2>Gider dağılımı</h2><div class="card">${exL.length ? bars(exL.map(([c, v]) => [(ICON[c] || '') + ' ' + esc(c), v, m0(v) + ' · %' + Math.round(v / t.exp * 100)]), 'e') : '<div class="empty">Bu dönemde gider yok.</div>'}</div>
  ${mod('taxprep') ? taxCard() : ''}
  ${mod('tags') && tagRows.length ? `<h2>Hava ve gün etkisi</h2><div class="card">${bars(tagRows.map(r => [r[0], Math.max(r[1], 0), r[2]]), 'w')}</div>` : ''}`;
}

/* ---------- ARAÇ ---------- */
const PRESETS = [
  ['Yağ değişimi', 'km', 3000], ['Zincir / dişli', 'km', 15000], ['Balata', 'km', 8000], ['Lastik', 'km', 20000], ['Genel bakım', 'km', 6000],
  ['Muayene', 'date'], ['Trafik sigortası', 'date'], ['Kasko', 'date'], ['MTV', 'date']
];
function vTools() {
  const o = odo(), fs = fuelStats();
  const fl = fuelSorted().reverse().slice(0, 8), fm = S.fuel.filter(f => f.date.startsWith(today().slice(0, 7))), fmo = {l: fm.reduce((a, f) => a + f.liters, 0), t: fm.reduce((a, f) => a + f.total, 0)};
  return `<h1>🧰 Araç ve Hesaplar</h1>
  ${mod('multi') ? vehCard() : ''}
  <div class="card"><label>Km sayacı (kilometre saati)</label><input type="number" inputmode="numeric" placeholder="örn. 24500" value="${S.odo || ''}" data-bind="odo">
    <p class="hint">Bakım hatırlatmaları bu değere göre çalışır. Yakıt alırken sayaç yazarsan otomatik güncellenir. Şu an: <b>${o ? nf0.format(o) + ' km' : '—'}</b></p></div>
  ${mod('calc') ? `<h2>🧮 Sipariş hesaplayıcı</h2><div class="card">
    <div class="g2"><div><label>Sipariş ücreti (₺)</label><input id="c-fee" type="number" inputmode="decimal" placeholder="85"></div>
    <div><label>Toplam mesafe (km)</label><input id="c-km" type="number" inputmode="decimal" placeholder="7"></div></div>
    <div style="margin-top:10px"><label>Tahmini süre (dk) — isteğe bağlı</label><input id="c-min" type="number" inputmode="numeric" placeholder="25"></div>
    <div id="cres"></div></div>` : ''}
  ${mod('fuel') ? `<h2>⛽ Yakıt günlüğü <button data-act="fuelnew">＋ Yakıt ekle</button></h2><div class="card">
    <div class="kv" style="margin:0 0 6px"><div><b>${fs.cons ? nf1.format(fs.cons) : '—'}</b><small>Tüketim (L / 100 km)</small></div><div><b>${fs.perKm ? '₺' + nf2.format(fs.perKm) : '—'}</b><small>Km başı yakıt</small></div><div><b>${lastPrice() ? '₺' + nf2.format(lastPrice()) : '—'}</b><small>Son litre fiyatı</small></div></div>
    ${fmo.l ? `<div class="sm" style="margin:0 0 8px">Bu ay: <b>${nf1.format(fmo.l)} L</b> · <b>${m0(fmo.t)}</b></div>` : ''}
    ${fs.n ? '' : `<div class="hint" style="margin:0 0 8px">${fs.withKm < 2 ? 'Tüketimi hesaplamak için en az 2 yakıt kaydında km sayacı olmalı (şu an ' + fs.withKm + ').' : 'Yakıtlar arasında yalnızca ' + nf0.format(fs.span) + ' km var. Tüketim için en az ' + MINKM + ' km yol gerekir.'} Km, kilometre saatindeki toplam değer olmalı (örn. 24.500), günlük km değil. Depoyu her seferinde ağzına kadar doldur.</div>`}
    ${fl.length ? fl.map(f => `<div class="row" style="cursor:default"><div class="ico">⛽</div><div class="rt"><b>${nf1.format(f.liters)} L · ${m0(f.total)}</b><small>${fdate(f.date, {day: 'numeric', month: 'short'})} · ₺${nf2.format(f.total / f.liters)}/L${f.odo ? ' · ' + nf0.format(f.odo) + ' km' : ''}${fs.per[f.id] ? ' · ' + nf1.format(fs.per[f.id]) + ' L/100 km' : ''}</small></div><button class="btn g s" data-act="fdel" data-id="${esc(f.id)}">Sil</button></div>`).join('') : '<div class="empty">Henüz yakıt kaydı yok.</div>'}</div>` : ''}
  ${mod('maint') ? `<h2>🔧 Bakım hatırlatıcı <button data-act="maintnew">＋ Özel ekle</button></h2><div class="card">
    ${S.maint.length ? S.maint.map(m => {
      let st, p;
      if (m.kind === 'km') { const used = o - m.last, left = m.last + m.every - o; p = Math.max(0, Math.min(100, used / m.every * 100)); st = !o ? 'Km sayacını gir' : left <= 0 ? `<b class="exp">${nf0.format(-left)} km geçti</b>` : nf0.format(left) + ' km kaldı'; }
      else { const dd = Math.round((parse(m.due) - parse(today())) / 864e5); p = Math.max(0, Math.min(100, 100 - dd / 365 * 100)); st = dd < 0 ? `<b class="exp">${-dd} gün geçti</b>` : dd + ' gün kaldı · ' + fdate(m.due, {day: 'numeric', month: 'short', year: 'numeric'}); }
      return `<div class="cat ${p > 90 ? 'e' : ''}"><div class="h"><span>${esc(m.name)}</span><span>${st}</span></div><div class="b"><i style="width:${p}%"></i></div>
        <div style="display:flex;gap:8px;margin-top:8px"><button class="btn g s" data-act="mdone" data-id="${esc(m.id)}">✓ Yapıldı</button><button class="btn g s" data-act="mdel" data-id="${esc(m.id)}">Sil</button></div></div>`;
    }).join('') : '<div class="empty">Henüz hatırlatma yok. Aşağıdan hızlıca ekle.</div>'}
    <div class="sm" style="margin:12px 0 6px">Hızlı ekle</div><div class="chips">${PRESETS.map((p, i) => `<button data-act="mpreset" data-v="${i}">${p[0]}</button>`).join('')}</div></div>` : ''}
  ${mod('fixed') ? `<h2>🏠 Sabit giderler <button data-act="fixednew">＋ Ekle</button></h2><div class="card" style="padding:6px 14px">
    ${S.fixed.length ? S.fixed.map(x => `<div class="row" style="cursor:default"><div class="rt"><b>${esc(x.name)}</b><small>her ay</small></div><div class="amt exp">${money(x.amount)}</div><button class="btn g s" data-act="xdel" data-id="${esc(x.id)}">Sil</button></div>`).join('') +
      `<div class="note" style="padding-top:10px"><span>Aylık toplam · günlük pay</span><b>${m0(fixedTotal())} · ${m0(fixedTotal() / 30)}</b></div>` : '<div class="empty">Kira, telefon faturası, motor taksiti gibi her ay çıkan giderleri ekle. Günlük net kazancından payı otomatik düşülür.</div>'}</div>` : ''}
  ${mod('fines') ? `<h2>🚨 Ceza ve kaza <button data-act="finenew">＋ Ekle</button></h2><div class="card" style="padding:6px 14px">${S.fines.length ? S.fines.map(f => `<div class="row" style="cursor:default"><div class="rt"><b>${f.type === 'Trafik cezası' ? '🚔' : f.type === 'Kaza / Hasar' ? '💥' : '📄'} ${esc(f.type)}</b><small>${f.paid ? '✓ ödendi · ' : '⏳ ödenmedi · '}${esc(f.desc)}${f.due ? ' · son ' + fdate(f.due, {day: 'numeric', month: 'short'}) : ''}</small></div><div class="amt exp">${m0(f.amount)}</div>${f.paid ? '' : `<button class="btn p s" data-act="finepay" data-id="${esc(f.id)}">Öde</button>`}<button class="btn g s" data-act="finedel" data-id="${esc(f.id)}">✕</button></div>`).join('') : '<div class="empty">Ceza, hasar veya sigorta dosyası kaydı yok.</div>'}</div>` : ''}`;
}
function calc() {
  const fee = num($('#c-fee').value), km = num($('#c-km').value), min = num($('#c-min').value), el = $('#cres');
  if (!(fee > 0 && km > 0)) { el.innerHTML = '<p class="hint">Ücret ve mesafeyi gir; yakıt ve yıpranma düşülmüş gerçek kazancını göstereyim.</p>'; return; }
  const cons = consVal(), price = priceVal(), fuel = km * cons / 100 * price, wear = km * ((S.set.kmCost || 0) + amort()), net = fee - fuel - wear;
  const ph = min > 0 ? net / (min / 60) : 0, ok = min > 0 ? ph >= S.set.hourly : net / km >= 8;
  el.innerHTML = `<div class="kv"><div><b>${m0(fuel)}</b><small>Yakıt</small></div><div><b>${m0(wear)}</b><small>Yıpranma</small></div><div><b class="${net >= 0 ? 'inc' : 'exp'}">${money(net)}</b><small>Net</small></div></div>
    <div class="kv" style="grid-template-columns:1fr 1fr"><div><b>₺${nf2.format(net / km)}</b><small>km başı net</small></div><div><b>${min > 0 ? m0(ph) : '—'}</b><small>saatlik net</small></div></div>
    <div class="verdict ${ok ? 'ok' : 'no'}">${ok ? '✅ Değer' : '⚠️ Düşük'}${min > 0 ? ` — hedef saatlik ${m0(S.set.hourly)}` : ' — süre girersen saatlik hedefle kıyaslarım'}</div>
    ${cons && price ? '' : '<p class="hint">Yakıt tüketimi veya litre fiyatı bilinmiyor; Ayarlar’dan gir ya da yakıt günlüğü tut.</p>'}`;
}

/* ---------- AYARLAR ---------- */
function vSettings() {
  const fs = fuelStats(), vl = mod('multi') && S.vehicles.length > 1 ? vname() : 'Motor';
  const inp = (l, b, v, ph) => `<div style="margin-bottom:12px"><label>${l}</label><input type="number" inputmode="decimal" data-bind="${b}" value="${v || ''}" placeholder="${ph || ''}"></div>`;
  return `<h1>⚙️ Ayarlar</h1>
  <div class="card">${inp('Günlük net kazanç hedefi (₺)', 'goal', S.goal)}${mod('goalm') ? inp('Aylık net kazanç hedefi (₺)', 'monthGoal', S.set.monthGoal) : ''}
    ${mod('weekly') ? inp('Haftalık net kazanç hedefi (₺)', 'weekGoal', S.set.weekGoal) : ''}
    ${mod('off') ? `<div style="margin-bottom:12px"><label>Haftalık izin günün</label><select data-bind="weekOff"><option value="">Yok</option>${WD.map((w, i) => `<option value="${i}" ${String(S.set.weekOff) === String(i) ? 'selected' : ''}>${w}</option>`).join('')}</select></div>` : ''}
    ${mod('kdv') ? inp('KDV oranı (%)', 'kdv', S.set.kdv, 'örn. 20') : ''}
    ${mod('tax') ? inp('Vergi / SGK için ayrılacak yüzde (%)', 'tax', S.set.tax, 'örn. 15') : ''}
    ${mod('plat') ? `<div><label>Platformlar (virgülle ayır)</label><input data-bind="plat" value="${esc(S.set.plat)}"></div>` : ''}</div>
  ${mod('calc') || mod('fuel') || mod('motor') ? `<h2>Araç değerleri</h2><div class="card">${inp('Yakıt tüketimi (L / 100 km)', 'cons', S.set.cons, fs.cons ? 'otomatik: ' + nf1.format(fs.cons) : 'örn. 3,2')}
    ${inp('Yakıt litre fiyatı (₺)', 'fuelPrice', S.set.fuelPrice, lastPrice() ? 'otomatik: ' + nf2.format(lastPrice()) : 'örn. 45')}
    ${inp('Yıpranma payı (₺ / km: lastik, bakım, yağ)', 'kmCost', S.set.kmCost)}${inp('Hedef saatlik net (₺)', 'hourly', S.set.hourly)}${mod('motor') ? inp(vl + ' alış fiyatı (₺)', 'motorPrice', S.set.motorPrice) + inp('Tahmini satış değeri (₺)', 'motorResale', S.set.motorResale) + inp('Tahmini toplam ömür (km)', 'motorLife', S.set.motorLife, 'örn. 120000') : ''}</div>` : ''}
  ${mod('payday') ? `<h2>Hakediş günleri</h2><div class="card">${plats().map(p => `<div class="g2" style="margin-bottom:8px;align-items:center"><span>${esc(p)}</span><select data-pd="${esc(p)}"><option value="">—</option>${WD.map((w, i) => `<option value="${i}" ${(S.set.payday || {})[p] === String(i) ? 'selected' : ''}>${w}</option>`).join('')}</select></div>`).join('')}<p class="hint">Platformun parayı hangi gün yatırdığını seç; Geçmiş sekmesinde takvim görünür.</p></div>` : ''}
  <h2>Görünüm ve güvenlik</h2>
  <div class="card"><label>Tema</label><div class="seg" style="margin-bottom:14px">${[['auto', 'Otomatik'], ['light', 'Açık'], ['dark', 'Koyu']].map(([k, l]) => `<button data-act="theme" data-v="${k}" class="${(S.set.theme || 'auto') === k ? 'on' : ''}">${l}</button>`).join('')}</div>
    <label>Açılış PIN’i (4 hane)</label>${S.set.pin ? '<button class="btn g" data-act="pinoff" style="width:100%">PIN’i kaldır</button>' : '<input id="newpin" type="password" inputmode="numeric" maxlength="4" placeholder="Yeni PIN"><button class="btn g" data-act="pinset" style="width:100%;margin-top:8px">PIN ayarla</button>'}
    <p class="hint">Telefonu başkası eline alırsa bakmasın diye basit bir kilittir; güçlü şifreleme değildir.</p></div>
  <h2>Modüller <span class="sm">istemediğini kapat</span></h2>
  <div class="card" style="padding:4px 14px">${MODS.map(([k, n, d]) => `<div class="tg" data-act="mod" data-v="${k}"><div>${n}<small>${d}</small></div><i class="sw ${mod(k) ? 'on' : ''}"></i></div>`).join('')}</div>
  <h2>Yedek ve dışa aktarma</h2>
  <div class="card"><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px"><button class="btn g" data-act="export">Yedek</button><button class="btn g" data-act="csv">CSV</button><button class="btn g" data-act="import">Yükle</button></div>
    <textarea id="bk" placeholder="Yedek veya CSV metni burada görünür. Yedekten dönmek için metni buraya yapıştırıp “Yükle”ye bas." spellcheck="false">${esc(ui.backup)}</textarea>
    <p class="hint">Veriler bu cihazda saklanır; giriş yaptıysan hesabına da yedeklenir. CSV’yi muhasebeciye gönderebilirsin.</p></div>
  <h2>Tehlikeli bölge</h2>
  <div class="card"><button class="btn g" style="width:100%;color:var(--exp)" data-act="wipe">${ui.wipe ? 'Emin misin? Tüm kayıtlar silinecek — tekrar dokun' : 'Tüm verileri sil'}</button></div>
  <p class="hint" style="text-align:center;margin-top:18px">${S.entries.length} kayıt · İstanbul kurye defteri</p>`;
}


/* Raporlar: hedefler, ay sonu tahmini, geçen ayla karşılaştırma */
function goalsBlock() {
  const td = today(), ms = td.slice(0, 7) + '-01', g = [];
  if (S.goal > 0) g.push(['Bugün', sum(inRange(td, td)).net, S.goal]);
  if (mod('goalm') && S.set.monthGoal > 0) g.push(['Bu ay', sum(inRange(ms, td)).net, S.set.monthGoal]);
  if (!g.length) return '';
  let fc = '';
  if (mod('forecast')) {
    const [y, m] = td.split('-').map(Number), dd = +td.slice(8), dim = new Date(y, m, 0).getDate(), md = k => td.slice(0, 7) + '-' + pad(k), net = sum(inRange(ms, td)).net;
    let we = 0, left = 0; for (let k = 1; k <= dd; k++) if (!isOff(md(k))) we++; we = Math.max(1, we); for (let k = dd + 1; k <= dim; k++) if (!isOff(md(k))) left++;
    fc = `<div class="note" style="margin-top:8px"><span>🔮 Ay sonu tahmini</span><b>${m0(net + net / we * left)}</b></div>` + (S.set.monthGoal > 0 && left > 0 && net < S.set.monthGoal ? `<div class="note"><span>Aylık hedef için günde</span><b>${m0((S.set.monthGoal - net) / left)}</b></div>` : '');
  }
  return `<h2>🎯 Hedefler</h2><div class="card">${g.map(([l, v, h]) => { const p = Math.max(0, Math.min(100, v / h * 100)); return `<div class="note" style="padding:0 0 6px"><span>${l}</span><b>${m0(v)} / ${m0(h)} · %${Math.round(p)}</b></div><div class="bar d" style="margin-bottom:12px"><i style="width:${p}%"></i></div>`; }).join('')}${fc}</div>`;
}
function mcompBlock(t) {
  const sv = ui.month; ui.month = today().slice(0, 7); const [y, m] = ui.month.split('-').map(Number);
  const h = mcompCard(y, m, sum(inRange(ui.month + '-01', ui.month + '-31'))); ui.month = sv; return h;
}

/* Raporlar: aylık takvim, her günün cirosu (gelir) ve kazancı (net) */
const kf = v => { const a = Math.abs(v), s = a >= 10000 ? Math.round(a / 1000) + 'K' : a >= 1000 ? (a / 1000).toFixed(1).replace('.', ',') + 'K' : String(Math.round(a)); return (v < 0 ? '−' : '') + s; };
function calBlock() {
  const ym = ui.cal || today().slice(0, 7), [y, m] = ym.split('-').map(Number), dim = new Date(y, m, 0).getDate(), lead = wdi(ym + '-01');
  const L = inRange(ym + '-01', ym + '-' + pad(dim)), tot = sum(L), td = today();
  const title = new Date(y, m - 1, 1).toLocaleDateString('tr-TR', {month: 'long', year: 'numeric'});
  let cells = '<i></i>'.repeat(lead);
  for (let k = 1; k <= dim; k++) {
    const d = ym + '-' + pad(k), l = L.filter(e => e.date === d), s = sum(l), has = l.length > 0;
    cells += `<button class="cd${has ? '' : ' z'}${d === td ? ' t' : ''}" data-act="goday" data-v="${d}"${d > td ? ' disabled' : ''}><i>${k}</i>${has ? `<b>${kf(s.inc)}</b><span class="${s.net < 0 ? 'exp' : 'inc'}">${kf(s.net)}</span>` : ''}</button>`;
  }
  return `<h2>🗓️ Takvim</h2><div class="card">
    <div class="daynav" style="margin:0 0 10px"><button class="ar" data-act="calm" data-v="-1">‹</button><div class="t"><b>${title}</b><small>Ciro ${m0(tot.inc)} · Kazanç ${m0(tot.net)}</small></div><button class="ar" data-act="calm" data-v="1" ${ym >= td.slice(0, 7) ? 'disabled style="opacity:.3"' : ''}>›</button></div>
    <div class="cal">${WD.map(w => `<small>${w}</small>`).join('')}${cells}</div>
    <div class="sm" style="margin-top:10px">Her günde üstteki rakam <b>ciro</b> (gelir), alttaki <b>kazanç</b> (gelir − gider). Güne dokununca o günün kayıtları açılır.</div></div>`;
}
