/* =========================================================
   CARİ HESAPLAR: firmaların sana borcu (alacak) ve tahsilatlar
   Bakiye = borçlandırdıkların − aldığın ödemeler
   ========================================================= */
const cariBal = id => S.ctx.filter(t => t.firm === id).reduce((a, t) => a + (t.type === 'borc' ? t.amount : -t.amount), 0);
const cariTotal = () => S.cfirms.reduce((a, f) => a + Math.max(0, cariBal(f.id)), 0);

function cariCard() {
  if (!S.cinit) { S.cinit = true; if (!S.cfirms.length) S.cfirms.push({id: uid(), name: 'Banabi Kurye'}); save(); }
  return `<h2>🏢 Cari hesaplar <button data-act="cfnew">＋ Firma</button></h2>` + (S.cfirms.length ? S.cfirms.map(f => {
    const b = cariBal(f.id), tx = S.ctx.filter(t => t.firm === f.id).sort((x, y) => y.date.localeCompare(x.date) || y.id.localeCompare(x.id));
    const st = Math.abs(b) < 0.5 ? '<span class="sm">Hesap kapalı ✓</span>' : b > 0 ? `<b style="color:var(--warn);font-size:16px">${esc(f.name)} sana ${m0(b)} borçlu</b>` : `<b class="exp">Fazla ödenmiş: ${m0(-b)}</b>`;
    return `<div class="card" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:17px">${esc(f.name)}</b><button class="btn g s" data-act="cfdel" data-id="${esc(f.id)}">Firmayı sil</button></div>
      <div style="margin:6px 0 12px">${st}</div>
      <div class="addrow" style="margin:0 0 6px"><button class="btn e" style="font-size:14px;padding:12px" data-act="cborc" data-id="${esc(f.id)}">＋ Borçlandır</button><button class="btn i" style="font-size:14px;padding:12px" data-act="codeme" data-id="${esc(f.id)}">💵 Ödeme al</button></div>
      ${tx.slice(0, 6).map(t => `<div class="row" style="cursor:default"><div class="ico">${t.type === 'borc' ? '📤' : '💵'}</div><div class="rt"><b>${t.type === 'borc' ? 'Borçlandırdın' : 'Ödeme aldın'}</b><small>${fdate(t.date, {day: 'numeric', month: 'short'})}${t.note ? ' · ' + esc(t.note) : ''}</small></div><div class="amt ${t.type === 'borc' ? '' : 'inc'}">${t.type === 'borc' ? '+' : '−'}${m0(t.amount)}</div><button class="btn g s" data-act="ctxdel" data-id="${esc(t.id)}">Sil</button></div>`).join('')}
      ${tx.length > 6 ? `<div class="sm" style="text-align:center;padding-top:6px">+${tx.length - 6} eski hareket</div>` : ''}${tx.length ? '' : '<div class="empty" style="padding:12px">Henüz hareket yok.</div>'}</div>`;
  }).join('') : '<div class="card"><div class="empty">Firma yok. Sağ üstten ekleyebilirsin.</div></div>');
}

function cariForm(firm, type) {
  if (!firm) return;
  openForm((type === 'borc' ? '📤 Borçlandır · ' : '💵 Ödeme al · ') + esc(firm.name), [
    {id: 'amount', l: 'Tutar (₺)', t: 'number', p: 'örn. 2500'}, {id: 'date', l: 'Tarih', t: 'date', v: today()},
    {id: 'note', l: 'Not (isteğe bağlı)', p: type === 'borc' ? 'örn. 1–7 Aralık hakediş' : 'örn. havale ile geldi'}], g => {
    if (!(num(g('amount')) > 0)) return 'Tutarı gir';
    S.ctx.push({id: uid(), firm: firm.id, type, date: g('date') || today(), amount: num(g('amount')), note: g('note')});
    return true;
  });
}
