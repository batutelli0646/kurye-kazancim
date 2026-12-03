/* =========================================================
   7. OLAYLAR
   ========================================================= */
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2000); }
const done = (msg) => { save(); closeSheet(); render(); if (msg) toast(msg); };
function csv() {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = [['Tarih', 'Saat', 'Tür', 'Kategori', 'Platform', 'Tutar', 'Paket', 'Nereden', 'Nereye', 'Ödendi', 'Not']];
  S.entries.slice().sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || '')).forEach(e =>
    rows.push([e.date, e.time || '', e.type === 'income' ? 'Gelir' : 'Gider', e.cat, e.platform || '', e.amount, e.orders || '', e.from || '', e.to || '', e.type === 'income' ? (e.paid === false ? 'Hayır' : 'Evet') : '', e.note || '']));
  return rows.map(r => r.map(q).join(';')).join('\n');
}
function showBackup(text, label) {
  ui.backup = text; render(); const b = $('#bk'); b.focus(); b.select();
  try { navigator.clipboard.writeText(text).then(() => toast(label + ' kopyalandı')).catch(() => toast('Metni seçip kopyala')); } catch (e) { toast('Metni seçip kopyala'); }
}

const DEL = ['pay', 'payall', 'del', 'fdel', 'mdel', 'xdel', 'finedel', 'recdel', 'vdel', 'ctxdel', 'cfdel'];
let ut;
function undoBar(before, msg) { $('#undobar span').textContent = msg || 'Silindi'; ui.undo = before; $('#undobar').classList.add('show'); clearTimeout(ut); ut = setTimeout(() => { $('#undobar').classList.remove('show'); ui.undo = null; }, 7000); }
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-act]'); if (!t) return;
  const a = t.dataset.act, v = t.dataset.v, id = t.dataset.id;
  const A = {
    calm: () => { const [y, m] = (ui.cal || today().slice(0, 7)).split('-').map(Number), d = new Date(y, m - 1 + +v, 1), k = d.getFullYear() + '-' + pad(d.getMonth() + 1); if (k <= today().slice(0, 7)) { ui.cal = k; render(); } },
    more: () => { ui.more = v; ui.wipe = false; scrollTo(0, 0); render(); },
    payall: () => { S.entries.forEach(e => { if (e.type === 'income' && e.paid === false && (e.platform || '') === v) e.paid = true; }); save(); render(); toast('Hepsi tahsil edildi ✓'); },
    depnew: () => depForm(v),
    tab: () => { ui.tab = v; ui.wipe = false; scrollTo(0, 0); render(); },
    day: () => { const d = addDays(ui.date, +v); if (d <= today()) { ui.date = d; render(); } },
    month: () => { const [y, m] = ui.month.split('-').map(Number); const d = new Date(y, m - 1 + +v, 1); ui.month = d.getFullYear() + '-' + pad(d.getMonth() + 1); render(); },
    range: () => { ui.days = +v; render(); },
    calday: () => { if (mod('daily')) dailySheet(v); else { ui.date = v; ui.tab = 'today'; scrollTo(0, 0); render(); } },
    goday: () => { closeSheet(); ui.date = v; ui.tab = 'today'; scrollTo(0, 0); render(); },
    filt: () => { ui.f = v; render(); },
    tag: () => { const d = S.days[ui.date] = S.days[ui.date] || {}, tg = d.tags = d.tags || []; const i = tg.indexOf(v); if (i >= 0) tg.splice(i, 1); else tg.push(v); save(); render(); },
    pay: () => { const e = S.entries.find(x => x.id === id); if (e) { e.paid = true; save(); render(); toast('Tahsil edildi ✓'); } },
    new: () => openSheet(v),
    edit: () => { const e = S.entries.find(x => x.id === id); if (e) openSheet(e.type, e); },
    close: closeSheet,
    save: saveEntry,
    del: () => { S.entries = S.entries.filter(x => x.id !== ui.sheet.id); done('Silindi'); },
    stype: () => { ui.sheet.type = v; $('.sheet').dataset.type = v; t.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === t)); },
    cat: () => { ui.sheet[t.parentNode.dataset.k] = v; t.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === t)); },
    fsave: () => { const r = ui.form.onSave(k => { const el = $('#ff-' + k); return el ? el.value.trim() : ''; }); if (r === true) { const m = ui.fmsg; ui.fmsg = null; done(m || 'Kaydedildi'); } else toast(r); },
    fuelnew: fuelForm, maintnew: () => maintForm(), fixednew: fixedForm, finenew: fineForm, recnew: recForm,
    cfnew: () => openForm('🏢 Yeni firma', [{id: 'name', l: 'Firma adı', p: 'örn. Banabi Kurye'}], g => { if (!g('name')) return 'Bir ad yaz'; S.cfirms.push({id: uid(), name: g('name')}); return true; }),
    cborc: () => cariForm(S.cfirms.find(f => f.id === id), 'borc'),
    codeme: () => cariForm(S.cfirms.find(f => f.id === id), 'odeme'),
    ctxdel: () => { S.ctx = S.ctx.filter(t => t.id !== id); save(); render(); },
    cfdel: () => { S.cfirms = S.cfirms.filter(f => f.id !== id); S.ctx = S.ctx.filter(t => t.firm !== id); save(); render(); toast('Firma silindi'); },
    undo: () => { if (!ui.undo) return; S = merge(JSON.parse(ui.undo)); ui.undo = null; $('#undobar').classList.remove('show'); save(); closeSheet(); render(); toast('Geri alındı ↩️'); },
    veh: () => switchVeh(v),
    vehnew: () => openForm('🚗 Yeni araç', [{id: 'name', l: 'Araç adı', p: 'örn. Honda PCX, Araba, Bisiklet'}], g => {
      if (!g('name')) return 'Bir ad yaz'; S.vehicles.push({id: uid(), name: g('name'), odo: 0, price: 0, resale: 0, life: 0, fuel: [], maint: []}); switchVeh(S.vehicles[S.vehicles.length - 1].id); return true; }),
    vdel: () => { if (S.vehicles.length < 2) return toast('En az bir araç kalmalı'); S.vehicles = S.vehicles.filter(x => x.id !== S.vid); S.vid = ''; switchVeh(S.vehicles[0].id); toast('Araç silindi'); },
    daily: () => dailySheet(ui.date),
    dcopy: () => { try { navigator.clipboard.writeText(dailyText(v)).then(() => toast('Rapor kopyalandı')).catch(() => toast('Kopyalanamadı')); } catch (e) { toast('Kopyalanamadı'); } },
    off: () => { const d = S.days[ui.date] = S.days[ui.date] || {}; if (d.off) delete d.off; else d.off = true; save(); render(); },
    wcopy: () => { const a = weekStats(0), x = `📅 ${a.ws} – ${a.we}
Net: ${money(a.t.net)}
Gelir: ${money(a.t.inc)}
Gider: ${money(a.t.exp)}
Paket: ${a.t.orders}
Çalışılan gün: ${a.days}`;
      try { navigator.clipboard.writeText(x).then(() => toast('Özet kopyalandı')).catch(() => toast('Kopyalanamadı')); } catch (e) { toast('Kopyalanamadı'); } },
    recdel: () => { S.recs = S.recs.filter(r => r.id !== id); save(); render(); },
    brk: () => { if (S.brk) { endBreak(); toast('Mola bitti'); } else { S.brk = Date.now(); toast('Mola başladı ☕'); } save(); render(); },
    finepay: () => { const f = S.fines.find(x => x.id === id); if (f) { f.paid = true; S.entries.push({id: uid(), date: today(), time: nowTime(), type: 'expense', cat: 'Park / Ceza', amount: f.amount, note: f.type + (f.desc ? ' · ' + f.desc : '')}); save(); render(); toast('Ödendi, gidere eklendi'); } },
    finedel: () => { S.fines = S.fines.filter(x => x.id !== id); save(); render(); },
    theme: () => { S.set.theme = v; applyTheme(); save(); render(); },
    pinset: () => { const p = $('#newpin').value; if (!/^\d{4}$/.test(p)) return toast('4 haneli bir sayı gir'); S.set.pin = hashPin(p); save(); render(); toast('PIN ayarlandı'); },
    pinoff: () => { S.set.pin = ''; save(); render(); toast('PIN kaldırıldı'); },
    shift: () => { if (!S.shift) { S.shift = Date.now(); toast('Mesai başladı'); } else { if (S.brk) endBreak(); const h = Math.round((Date.now() - S.shift) / 36e5 * 4) / 4, k = iso(new Date(S.shift)), d = S.days[k] = S.days[k] || {}; d.hours = (d.hours || 0) + h; S.shift = null; toast('+' + h + ' saat eklendi'); } save(); render(); },
    mpreset: () => { const p = PRESETS[+v]; maintForm(p[0], p[1], p[2]); },
    fdel: () => { S.fuel = S.fuel.filter(f => f.id !== id); S.entries = S.entries.filter(e => e.ref !== id); save(); render(); toast('Yakıt kaydı silindi'); },
    mdel: () => { S.maint = S.maint.filter(m => m.id !== id); save(); render(); },
    mdone: () => { const m = S.maint.find(x => x.id === id); if (!m) return;
      if (m.kind === 'km') { if (!odo()) return toast('Önce km sayacını gir'); m.last = odo(); } else { const d = parse(m.due > today() ? m.due : today()); d.setFullYear(d.getFullYear() + 1); m.due = iso(d); }
      save(); render(); toast('Güncellendi ✓'); },
    xdel: () => { S.fixed = S.fixed.filter(x => x.id !== id); save(); render(); },
    mod: () => { S.set.mods[v] = !mod(v); save(); render(); },
    export: () => showBackup(JSON.stringify(S), 'Yedek'),
    csv: () => showBackup(csv(), 'CSV'),
    import: () => { try { const o = JSON.parse($('#bk').value); if (!Array.isArray(o.entries)) throw 0; S = merge(o); ui.backup = ''; save(); render(); toast(S.entries.length + ' kayıt yüklendi'); } catch (e) { toast('Yedek metni geçersiz'); } },
    wipe: () => { if (!ui.wipe) { ui.wipe = true; render(); } else { const keep = {goal: S.goal, set: S.set}; S = merge(keep); ui.wipe = false; save(); render(); toast('Tüm veriler silindi'); } }
  };
  if (A[a]) { const before = DEL.includes(a) && mod('undo') ? JSON.stringify(S) : null; A[a](); if (before && JSON.stringify(S) !== before) undoBar(before, a === 'pay' || a === 'payall' ? 'Tahsil edildi' : 'Silindi'); }
});

document.addEventListener('change', ev => {
  if (ev.target.dataset.pd) { S.set.payday[ev.target.dataset.pd] = ev.target.value; save(); render(); return; }
  const b = ev.target.dataset.bind; if (!b) return;
  const raw = ev.target.value, n = num(raw);
  if (b === 'hours' || b === 'km') { const d = S.days[ui.date] = S.days[ui.date] || {}; if (n > 0) d[b] = n; else delete d[b]; }
  else if (b === 'goal') S.goal = n;
  else if (b === 'odo') S.odo = n;
  else if (b === 'plat') S.set.plat = raw;
  else if (b === 'weekOff') S.set.weekOff = raw;
  else S.set[b] = n;
  save(); render();
});
document.addEventListener('input', ev => {
  const id = ev.target.id;
  if (id === 'hq') { ui.q = ev.target.value; $('#hl').innerHTML = histList(); }
  else if (id && id.startsWith('c-')) calc();
  else if (id === 'pin' && ev.target.value.length === 4) { if (hashPin(ev.target.value) === S.set.pin) $('#lock').style.display = 'none'; else { $('#perr').textContent = 'Yanlış PIN'; ev.target.value = ''; } }
});

render();
lock();
dbSync();
document.addEventListener('visibilitychange', () => { if (document.hidden) lock(); });
setInterval(() => { const el = $('#shclock'); if (el && S.shift) el.textContent = clock(); const b = $('#bkclock'); if (b && S.brk) b.textContent = '· şu an ' + Math.floor((Date.now() - S.brk) / 6e4) + ' dk'; }, 20000);
