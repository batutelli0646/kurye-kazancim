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
  ${mod('paid') ? `<h2>Platform alacakları</h2>` + (gl.length ? gl.map(([k, L, tot]) => platCard(k, L, tot)).join('') : '<div class="card"><div class="empty"><div class="e1">✅</div>Bekleyen hakediş yok.<br><span class="sm">Gelir eklerken "Ödemesi hesaba geçti" kutusunu kapatırsan burada görünür.</span></div></div>') : ''}
  ${mod('cari') ? cariCard() : ''}
  ${mod('payday') ? paydayCard() : ''}
  ${mod('reconc') ? reconcCard() : ''}`;
}
/* Platformun yatırdığı tutarı en eski kayıtlardan başlayarak eşleştirir */
function depForm(p) {
  openForm('💰 Yatan tutar · ' + esc(p || 'Platform belirtilmemiş'), [{id: 'amount', l: 'Platformun yatırdığı tutar (₺)', t: 'number', p: 'örn. 4200'}], g => {
    const amt = num(g('amount')); if (!(amt > 0)) return 'Tutarı gir';
    const L = S.entries.filter(e => e.type === 'income' && e.paid === false && (e.platform || '') === p).sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
    if (!L.length) return 'Bu platformda bekleyen kayıt yok';
    let rest = amt; const hit = [];
    for (const e of L) { if (e.amount <= rest + 0.5) { rest -= e.amount; hit.push(e); } else break; }
    if (!hit.length) return 'Yatan tutar en eski kayıttan (' + m0(L[0].amount) + ') küçük';
    hit.forEach(e => { e.paid = true; });
    S.recs.push({id: uid(), platform: p, from: hit[0].date, to: hit[hit.length - 1].date, amount: amt});
    const left = L.length - hit.length;
    ui.fmsg = hit.length + ' kayıt tahsil edildi' + (rest > 0.5 ? ' · ' + m0(rest) + ' fazla yattı' : '') + (left ? ' · ' + left + ' kayıt bekliyor' : '');
    return true;
  });
}
