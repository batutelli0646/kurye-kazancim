/* =========================================================
   HAKEDİŞ SEKMESİ: platform alacakları, tahsilat, cari, takvim, karşılaştırma
   Alacak rakamları yalnızca burada gösterilir.
   ========================================================= */
const pendAll = () => mod('paid') ? S.entries.filter(e => e.type === 'income' && e.paid === false).sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || '')) : [];
function nextPay(p) {
  const w = (S.set.payday || {})[p]; if (w === undefined || w === '') return null;
  let d = today(); while (wdi(d) !== +w) d = addDays(d, 1); return d;
}
function platCard(k, L, tot) {
  const np = nextPay(k), dl = np ? Math.round((parse(np) - parse(today())) / 864e5) : null;
  return `<div class="card" style="margin-bottom:10px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:17px">🏢 ${esc(k || 'Platform belirtilmemiş')}</b><b class="num" style="font-size:19px">${m0(tot)}</b></div>
    <div class="sm" style="margin:4px 0 12px">${L.length} kayıt · en eski ${fdate(L[0].date, {day: 'numeric', month: 'short'})}${np ? ' · ödeme günü ' + fdate(np, {weekday: 'long', day: 'numeric', month: 'short'}) + (dl ? ' (' + dl + ' gün)' : ' (bugün)') : ''}</div>
    <div class="addrow" style="margin:0 0 6px"><button class="btn i" style="font-size:14px;padding:12px" data-act="payall" data-v="${esc(k)}">✓ Hepsini tahsil et</button><button class="btn g" style="font-size:14px;padding:12px" data-act="depnew" data-v="${esc(k)}">💰 Yatan tutarı gir</button></div>
    ${L.slice(0, 5).map(e => `<div class="row" style="cursor:default"><div class="rt"><b>${fdate(e.date, {day: 'numeric', month: 'short'})}${e.orders > 0 ? ' · ' + e.orders + ' paket' : ''}</b><small>${esc(e.note || e.cat)}</small></div><div class="amt">${money(e.amount)}</div><button class="btn p s" data-act="pay" data-id="${esc(e.id)}">Tahsil</button></div>`).join('')}
    ${L.length > 5 ? `<div class="sm" style="text-align:center;padding-top:6px">+${L.length - 5} kayıt daha (en yeniler)</div>` : ''}</div>`;
}
function vDues() {
  const pend = pendAll(), pt = pend.reduce((a, e) => a + e.amount, 0), ct = mod('cari') ? cariTotal() : 0, g = {};
  pend.forEach(e => { const k = e.platform || ''; (g[k] = g[k] || []).push(e); });
  const gl = Object.entries(g).map(([k, L]) => [k, L, L.reduce((a, e) => a + e.amount, 0)]).sort((a, b) => b[2] - a[2]);
  const kv = (v, l) => `<div><b>${v}</b><small>${l}</small></div>`;
  return `<h1>💰 Hakediş</h1>
  ${mod('paid') || mod('cari') ? `<div class="card"><span class="sm">Toplam alacağın</span><div class="sumline"><span class="num">${m0(pt + ct)}</span></div>
    ${mod('paid') && mod('cari') ? `<div class="kv">${kv(m0(pt), 'Platformlardan bekleyen')}${kv(m0(ct), 'Firma carisi')}</div>` : ''}</div>` : ''}
  ${mod('paid') ? `<button class="btn i" style="width:100%;margin-bottom:10px" data-act="tahnew">💰 Tahsilat al</button>` : ''}
  ${mod('paid') ? `<h2>Platform alacakları</h2>` + (gl.length ? gl.map(([k, L, tot]) => platCard(k, L, tot)).join('') : '<div class="card"><div class="empty"><div class="e1">✅</div>Bekleyen hakediş yok.<br><span class="sm">Gelir eklerken "Ödemesi hesaba geçti" kutusunu kapatırsan burada görünür.</span></div></div>') : ''}
  ${mod('cari') ? cariCard() : ''}
  ${mod('payday') ? paydayCard() : ''}
  ${mod('paid') || mod('cari') ? tahsBlock() : ''}
`;
}
const addTahs = (plat, amount, note) => S.tahs.push({id: uid(), date: today(), plat, amount, note});
/* Tahsilat al: platformun yatırdığı tutarı en eski kayıtlardan başlayarak eşleştirir ve geçmişe yazar */
function depForm(p0) {
  const pl = [...new Set(pendAll().map(e => e.platform || ''))];
  if (p0 === undefined && !pl.length) return toast('Bekleyen hakediş yok');
  const f = [{id: 'amount', l: 'Platformun yatırdığı tutar (₺)', t: 'number', p: 'örn. 4200'}, {id: 'date', l: 'Tahsilat tarihi', t: 'date', v: today()}, {id: 'note', l: 'Not (isteğe bağlı)', p: 'örn. havale ile geldi'}];
  if (p0 === undefined) f.unshift({id: 'plat', l: 'Platform', opts: pl.map(x => [esc(x), esc(x || 'Platform belirtilmemiş')])});
  openForm('💰 Tahsilat al' + (p0 !== undefined ? ' · ' + esc(p0 || 'Platform belirtilmemiş') : ''), f, g => {
    const p = p0 !== undefined ? p0 : g('plat'), amt = num(g('amount')); if (!(amt > 0)) return 'Tutarı gir';
    const L = S.entries.filter(e => e.type === 'income' && e.paid === false && (e.platform || '') === p).sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
    if (!L.length) return 'Bu platformda bekleyen kayıt yok';
    let rest = amt; const hit = [];
    for (const e of L) { if (e.amount <= rest + 0.5) { rest -= e.amount; hit.push(e); } else break; }
    if (!hit.length) return 'Yatan tutar en eski kayıttan (' + m0(L[0].amount) + ') küçük';
    hit.forEach(e => { e.paid = true; });
    S.tahs.push({id: uid(), date: g('date') || today(), plat: p, amount: amt, note: g('note') || hit.length + ' kayıt'});
    const left = L.length - hit.length;
    ui.fmsg = hit.length + ' kayıt tahsil edildi' + (rest > 0.5 ? ' · ' + m0(rest) + ' fazla yattı' : '') + (left ? ' · ' + left + ' kayıt bekliyor' : '');
    return true;
  });
}
/* Tahsilat geçmişi: platform tahsilatları + cari ödemeleri, tarih aralığına göre */
function tahsBlock() {
  let a = ui.tf, b = ui.tt; if (a > b) [a, b] = [b, a];
  const firm = id => (S.cfirms.find(f => f.id === id) || {name: 'Firma'}).name;
  const L = [...S.tahs.map(t => ({...t, own: 1})), ...(mod('cari') ? S.ctx.filter(t => t.type === 'odeme').map(t => ({id: t.id, date: t.date, plat: firm(t.firm), amount: t.amount, note: t.note, cari: 1})) : [])]
    .filter(t => t.date >= a && t.date <= b).sort((x, y) => y.date.localeCompare(x.date));
  const tot = L.reduce((s, t) => s + t.amount, 0);
  return `<h2>🧾 Tahsilat geçmişi</h2><div class="card">
    <div class="g2" style="margin-bottom:10px"><div><label>Başlangıç</label><input type="date" data-ui="tf" value="${a}"></div><div><label>Bitiş</label><input type="date" data-ui="tt" value="${b}"></div></div>
    <div class="sumline"><span class="num inc">${m0(tot)}</span><span class="sm">${L.length} tahsilat</span></div>
    ${L.length ? L.map(t => `<div class="row" style="cursor:default"><div class="ico">${t.cari ? '🏢' : '💰'}</div><div class="rt"><b>${esc(t.plat || 'Platform belirtilmemiş')}</b><small>${fdate(t.date, {day: 'numeric', month: 'short', year: 'numeric'})}${t.note ? ' · ' + esc(t.note) : ''}</small></div><div class="amt inc">${m0(t.amount)}</div>${t.own ? `<button class="btn g s" data-act="tdel" data-id="${esc(t.id)}">Sil</button>` : ''}</div>`).join('') : '<div class="empty">Bu aralıkta tahsilat yok.</div>'}
    <p class="hint">Sil, sadece geçmiş satırını kaldırır; kapanan alacağı geri açmaz.</p></div>`;
}
