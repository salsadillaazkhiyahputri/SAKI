/* IT Support Akademi Garuda — PWA (vanilla JS, tanpa build step) */
(() => {
'use strict';

/* ================= state ================= */
const KEY = 'itsag-state';
const SKEY = 'itsag-session';
let S = load();
let session = JSON.parse(localStorage.getItem(SKEY) || 'null'); // {role:'cs'|'it', name}
const ui = { modal: null, dd: null, drawer: null, inboxTab: 'aktif', inboxSel: 'm1', assignSel: null, assignPage: 1,
  pTab: 'semua', pAge: 'Semua', pSearch: '', pPage: 1, solCat: 'Semua Kategori', solSearch: '', solSel: 's1',
  itCat: 'Semua', itStatus: 'Semua', itSearch: '', userMenu: false };

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.version === SEED().version) return s; } catch (e) {}
  return SEED();
}
function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
function resetAll() { S = SEED(); save(); }

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const pad = (n) => String(n).padStart(2, '0');
const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const nowFull = () => { const d = new Date(); return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}, ${nowHM()}`; };
const addMin = (hm, m) => { const [h, mi] = hm.split(':').map(Number); const t = h * 60 + mi + m; return `${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`; };
const staffBy = (n) => S.staff.find((s) => s.name === n);

const I = {
  mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  file: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
  chart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="13" width="3.5" height="7" rx="1"/><rect x="10.25" y="9" width="3.5" height="11" rx="1"/><rect x="16.5" y="4" width="3.5" height="16" rx="1"/></svg>',
  book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2zM22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z"/></svg>',
  ticket: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M13 6v2M13 11v2M13 16v2"/></svg>',
  clip: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  down: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  right: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
  checkc: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
  clock: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  bell: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a1.9 1.9 0 0 0 3.4 0"/></svg>',
  warn: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
  info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  send: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l16 8-16 8 3-8z"/><path d="M7 12h6"/></svg>',
  lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v2"/></svg>',
  copy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  pclip: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/></svg>',
  doc48: '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
};

/* ================= toast ================= */
function toast(msg, pos = 'tc', variant = '') {
  let box = $(`.toasts.${pos}`);
  if (!box) { box = document.createElement('div'); box.className = `toasts ${pos}`; document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = `toast ${variant}`;
  t.innerHTML = `${variant === 'outline' ? I.checkc : I.check}<span>${esc(msg)}</span>`;
  box.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 3200);
}

/* ================= router ================= */
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  return h.split('/').filter(Boolean);
}
function go(path) { location.hash = '#/' + path; }

function render() {
  const r = route();
  const app = $('#app');
  if (!session) { app.innerHTML = viewLogin(); return; }
  if (session.role === 'cs') {
    const page = ['inbox', 'assign', 'pantau', 'solusi'].includes(r[1]) && r[0] === 'cs' ? r[1] : null;
    if (!page) { go('cs/inbox'); return; }
    app.innerHTML = csShell(page, { inbox: viewInbox, assign: viewAssign, pantau: viewPantau, solusi: viewSolusi }[page]()) + csOverlays();
    if (page === 'inbox') { const th = $('.thread'); if (th) th.scrollTop = th.scrollHeight; }
  } else {
    if (r[0] !== 'it') { go('it/tiket'); return; }
    const code = r[1] === 'tiket' && r[2] ? r[2] : null;
    const body = code ? viewItDetail(code) : viewItList();
    app.innerHTML = itShell(body) + itOverlays(code);
  }
  const af = $('[autofocus]', app); if (af) af.focus();
}
window.addEventListener('hashchange', () => { ui.dd = null; ui.userMenu = false; if (!ui.keepModal) { ui.modal = null; ui.drawer = null; } ui.keepModal = false; render(); });

/* ================= login / role ================= */
function viewLogin() {
  const lay = localStorage.getItem('itsag-layout') || 'topbar';
  const staffBtns = S.staff.map((s) => `<button class="role" data-a="login" data-role="it" data-name="${esc(s.name)}"><span class="avatar">${esc(s.initials)}</span><div><b>${esc(s.name)}</b><span>Staff IT · ${esc(s.skills.join(', '))}</span></div></button>`).join('');
  return `<div class="login"><div class="card">
    <img src="icons/logo.png" alt="Logo Akademi Garuda">
    <h1>IT Support Akademi Garuda</h1>
    <p>Pilih akun untuk masuk.</p>
    <button class="role" data-a="login" data-role="cs" data-name="Dzakiyah"><span class="avatar">DZ</span><div><b>Dzakiyah</b><span>Customer Service</span></div></button>
    ${staffBtns}
    <div style="margin-top:16px;font-size:13px;color:var(--muted)">Navigasi Staff IT:
      <label style="margin-left:8px"><input type="radio" name="lay" data-a="layout" value="topbar" ${lay === 'topbar' ? 'checked' : ''}> Top bar</label>
      <label style="margin-left:8px"><input type="radio" name="lay" data-a="layout" value="sidebar" ${lay === 'sidebar' ? 'checked' : ''}> Sidebar</label>
    </div>
    <button class="reset" data-a="reset">Reset data demo</button>
  </div></div>`;
}

/* ================= CS shell ================= */
function csCounts() {
  return {
    inbox: S.cs.messages.filter((m) => m.box === 'aktif' && m.status === 'unread').length,
    assign: S.cs.unassigned.length,
    pantau: S.cs.monitor.filter((t) => t.status === 'staff_done').length,
  };
}
function csShell(page, content) {
  const c = csCounts();
  const item = (id, icon, label, n) => `<a href="#/cs/${id}" class="${page === id ? 'active' : ''}${n !== undefined ? ' has-count' : ''}">${icon}<span>${label}</span>${n !== undefined ? `<span class="count">${n}</span>` : ''}</a>`;
  return `<div class="shell">
    <aside class="sidebar">
      <div class="brand"><img src="icons/logo.png" alt=""><b>IT Support Akademi<br>Garuda</b></div>
      <nav class="nav">
        ${item('inbox', I.mail, 'Inbox Keluhan', c.inbox)}
        ${item('assign', I.file, 'Tiket Belum di-assign', c.assign)}
        ${item('pantau', I.chart, 'Pantau Tiket', c.pantau)}
        ${item('solusi', I.book, 'Solusi Lama')}
      </nav>
      <div class="side-foot"><button data-a="logout" title="Ganti akun"><b>Dzakiyah</b><span>Customer Service</span></button></div>
    </aside>
    <main class="main">${content}</main>
  </div>`;
}

/* ================= CS: Inbox ================= */
function catTag(m) { return `<span class="tag">${esc(m.category || 'Belum dikategorikan')}</span>`; }
function msgStatus(m) {
  if (m.status === 'unread') return '<span class="st unread">Belum dibaca</span>';
  if (m.status === 'await') return '<span class="st">Menunggu konfirmasi</span>';
  if (m.status === 'done') return '<span class="st">Selesai by client</span>';
  return '<span class="st">Sudah dibaca</span>';
}
function bubble(b) {
  const me = b.from === 'CS';
  let inner;
  if (b.kind === 'solution') {
    const items = b.text.split('\n').map((l) => l.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean);
    inner = `Solusi:<ol>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ol>${esc(b.outro || '')}`;
  } else inner = esc(b.text);
  return `<div class="bub-wrap ${me ? 'me' : ''}">
    <div class="bub-meta">${me ? 'CS' : 'Pelapor'}<span class="t">${esc(b.t)}</span></div>
    <div class="bubble">${inner}</div>
    ${b.chip ? `<div class="sys-chip">${esc(b.chip)}</div>` : ''}
  </div>`;
}
function viewInbox() {
  const all = S.cs.messages;
  const list = all.filter((m) => m.box === ui.inboxTab);
  let sel = all.find((m) => m.id === ui.inboxSel && m.box === ui.inboxTab) || list[0];
  if (sel) ui.inboxSel = sel.id;
  const nA = all.filter((m) => m.box === 'aktif').length, nD = all.filter((m) => m.box === 'done').length;
  const items = list.map((m) => `<button class="msg ${sel && m.id === sel.id ? 'sel' : ''}" data-a="pickMsg" data-id="${m.id}">
      <div class="top"><span class="nm">${esc(m.name)}</span>${msgStatus(m)}</div>
      <div class="pv">${esc(m.preview)}</div>
      <div class="bt">${catTag(m)}${m.ticket ? '<span class="tk">✓ Tiket</span>' : ''}</div>
    </button>`).join('') || '<div class="empty" style="padding:40px">Tidak ada pesan.</div>';

  return `<div class="page-head"><div><h1 class="page-title">Inbox Keluhan</h1><p class="page-sub">Baca pesan keluhan, kirim balasan, tetapkan kategori, lalu tentukan jalur penyelesaian.</p></div></div>
  <div class="card inbox">
    <section class="inbox-list">
      <div class="hd"><h2>Daftar Pesan</h2>
        <div class="tabs"><button class="${ui.inboxTab === 'aktif' ? 'on' : ''}" data-a="inboxTab" data-v="aktif">Aktif<span class="n">(${nA})</span></button>
        <button class="${ui.inboxTab === 'done' ? 'on' : ''}" data-a="inboxTab" data-v="done">Selesai<span class="n">(${nD})</span></button></div>
      </div>
      <div class="msgs">${items}</div>
    </section>
    <section class="detail">${sel ? inboxDetail(sel) : '<div class="empty">Pilih pesan untuk melihat detail.</div>'}</section>
  </div>`;
}
function inboxDetail(m) {
  const done = m.box === 'done';
  const head = `<div class="detail-h"><div><h2>${esc(m.name)}</h2><div class="ct">${esc(m.phone)} • ${esc(m.email)}</div>
      ${done ? `<div class="actrow" style="margin-top:12px;gap:8px"><span style="font-size:12px;color:var(--text-2)">Kategori Keluhan:</span><span class="tag out" style="background:var(--soft)">${esc(m.category)}</span></div>` : ''}
    </div><div class="tm" ${done ? 'style="align-self:center"' : ''}>${esc(m.time)}</div></div>`;
  const thread = `<div class="thread"><div class="cap">RIWAYAT PESAN</div>${m.thread.map(bubble).join('')}</div>`;
  if (done) return head + thread + `<div class="status-foot">Status: Selesai by client (dikonfirmasi pelapor) · Tersimpan di riwayat.</div>`;

  const canAct = m.replied && !!m.category;
  const open = ui.dd === 'cat';
  const catMenu = open ? `<div class="menu cat">${S.categories.map((c) => `<button data-a="setCat" data-v="${esc(c)}" class="${m.category === c ? 'on' : ''}">${esc(c)}${m.category === c ? I.check : ''}</button>`).join('')}</div>` : '';
  const btnSL = `<button class="btn btn-outline strong" data-a="openSL" ${canAct ? '' : 'disabled'}>Selesaikan Langsung</button>`;
  const btnBT = `<button class="btn btn-outline strong" data-a="openBT" ${canAct && !m.ticket ? '' : 'disabled'}>Buat Tiket</button>`;
  const actbar = `<div class="actbar"><div class="actrow">
      <span class="lb">Kategori Keluhan:</span>
      <div class="dd"><button class="cat-btn" data-a="dd" data-v="cat" ${m.replied ? '' : 'disabled'}>${m.replied && m.category ? esc(m.category) : 'Pilih kategori keluhan...'} ${I.down}</button>${catMenu}</div>
      <span class="sp"></span>
      ${btnSL + btnBT}
    </div>${m.replied ? '' : '<div class="hint">Kategori dan tindak lanjut tersedia setelah Anda membalas.</div>'}</div>`;
  const canClose = m.status === 'await' && m.pelaporReplied;
  const reply = `<div class="reply"><label class="label" for="reply">Balasan</label>
    <textarea id="reply" class="textarea" rows="${m.status === 'await' && m.pelaporReplied ? 1 : 3}" placeholder="${m.replied ? 'Tulis balasan untuk pelapor...' : 'Tulis balasan awal untuk pelapor agar kategori dan tindak lanjut aktif...'}"></textarea>
    <div class="reply-actions">
      <button class="btn btn-lg ${canClose ? 'btn-primary' : ''}" data-a="closeByClient" ${canClose ? '' : 'disabled'}>Selesai by client</button>
      <button class="btn btn-primary btn-lg" data-a="sendReply">Kirim Balasan</button>
    </div></div>`;
  return head + actbar + thread + reply;
}

/* ================= CS: Tiket Belum di-assign ================= */
function viewAssign() {
  const per = 6, total = S.cs.unassigned.length, pages = Math.max(1, Math.ceil(total / per));
  ui.assignPage = Math.min(ui.assignPage, pages);
  const start = (ui.assignPage - 1) * per;
  const rows = S.cs.unassigned.slice(start, start + per).map((t, i) => `<tr class="click ${ui.assignSel === t.code ? 'sel' : ''}" data-a="pickTicket" data-id="${t.code}">
    <td style="width:52px">${start + i + 1}</td><td class="code-t">${t.code}</td><td>${esc(t.cat)}</td>
    <td>${ageChipCS(t)}</td><td style="width:44px">${I.right}</td></tr>`).join('');
  const sel = S.cs.unassigned.find((t) => t.code === ui.assignSel);
  const pagesBtns = Array.from({ length: pages }, (_, i) => `<button class="${ui.assignPage === i + 1 ? 'on' : ''}" data-a="aPage" data-v="${i + 1}">${i + 1}</button>`).join('');
  const right = sel ? `<div class="rp-h"><div><b>${sel.code}</b><span>${esc(sel.cat)}</span></div><button class="icon-btn" data-a="closeTicket" aria-label="Tutup">${I.x}</button></div>
    <div class="rp-b">
      <p class="fl">Nama Pelapor</p><div class="ro-box">${esc(sel.pelapor)}</div>
      <p class="fl">Kontak Pelapor</p><div class="ro-box">${esc(sel.kontak)}</div>
      <p class="fl">Isi Keluhan</p><div class="ro-box">${esc(sel.isi)}</div>
      <p class="fl">Keterangan Tambahan</p><textarea id="ket" class="textarea" rows="3" placeholder="Tuliskan catatan tambahan untuk Staff IT...">${esc(sel.ket)}</textarea>
      <div style="display:flex;justify-content:flex-end;margin-top:14px"><button class="btn btn-outline btn-sm" data-a="saveKet">Simpan Keterangan</button></div>
    </div>
    <div class="rp-f"><button class="btn btn-outline btn-lg" data-a="closeTicket">Tutup</button><button class="btn btn-primary btn-lg" data-a="openPilih">Pilih Staff IT</button></div>`
    : `<div class="empty" style="gap:12px"><div>${I.doc48}<div style="margin-top:12px">Pilih tiket untuk melihat detail</div></div></div>`;
  return `<div class="assign-wrap"><div class="assign-left">
    <div class="page-head"><div><h1 class="page-title">Tiket Belum di-assign</h1><p class="page-sub">Tentukan staff IT penanggung jawab untuk setiap tiket keluhan.</p></div></div>
    <div class="card tbl-card"><h2>Tiket Belum di-assign (${total} tiket)</h2>
      ${total ? `<div class="tbl-box"><table class="table"><thead><tr><th>No.</th><th>Kode Tiket</th><th>Kategori Keluhan</th><th>Umur Tiket</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="pager"><span>Menampilkan ${start + 1}–${Math.min(start + per, total)} dari ${total} tiket</span><div class="pages"><button data-a="aPage" data-v="${ui.assignPage - 1}" ${ui.assignPage === 1 ? 'disabled' : ''}>&lt;</button>${pagesBtns}<button data-a="aPage" data-v="${ui.assignPage + 1}" ${ui.assignPage === pages ? 'disabled' : ''}>&gt;</button></div></div>`
      : '<div class="empty" style="padding:40px">Semua tiket sudah di-assign.</div>'}
    </div></div>
    <aside class="assign-right">${right}</aside></div>`;
}

/* ================= CS: Pantau Tiket ================= */
function ageGroup(t) { return t.age <= 2 ? 'Baru' : t.age <= 5 ? 'Normal' : 'Perlu Perhatian'; }
function ageChipCS(t) {
  if (t.status === 'client_done') return '<span class="chip-sq fill">Selesai</span>';
  const g = ageGroup(t), lbl = `${g} (${t.age} hari)`;
  if (g === 'Perlu Perhatian') return `<span class="chip-sq red">${lbl}</span>`;
  if (g === 'Normal') return `<span class="chip-sq fill">${lbl}</span>`;
  return `<span class="chip-sq blue">${lbl}</span>`;
}
function statusCS(t) {
  if (t.status === 'staff_done') return `<div class="stack"><span class="chip-sq staff-done">Selesai by staff IT</span><span class="chip-sq purple">${I.clock} Menunggu konfirmasi CS</span></div>`;
  if (t.status === 'client_done') return '<span class="chip-sq green-client">✓ Selesai by client</span>';
  if (t.status === 'assigned') return '<span class="chip-sq blue">Sudah di-assign</span>';
  return '<span class="chip-sq amber">Sedang dikerjakan</span>';
}
function viewPantau() {
  const M = S.cs.monitor;
  const nStaff = M.filter((t) => t.status === 'staff_done').length;
  let list = M.filter((t) => ui.pTab === 'semua' || (ui.pTab === 'sedang' && (t.status === 'progress' || t.status === 'assigned')) || t.status === ui.pTab);
  if (ui.pAge !== 'Semua') list = list.filter((t) => t.status !== 'client_done' && ageGroup(t) === ui.pAge);
  const q = ui.pSearch.trim().toLowerCase();
  if (q) list = list.filter((t) => [t.code, t.pelapor, t.staff].some((v) => v.toLowerCase().includes(q)));
  const tab = (id, label, extra = '') => `<button class="${ui.pTab === id ? 'on' : ''}" data-a="pTab" data-v="${id}">${label}${extra}</button>`;
  const ages = [['Semua', 'Semua'], ['Baru', 'Baru (0–2 hari)'], ['Normal', 'Normal (3–5 hari)'], ['Perlu Perhatian', 'Perlu Perhatian (> 5 hari)']];
  const ageMenu = ui.dd === 'age' ? `<div class="menu" style="min-width:224px">${ages.map(([v, l]) => `<button class="${ui.pAge === v ? 'on' : ''}" data-a="pAge" data-v="${v}">${l}${ui.pAge === v ? I.check : ''}</button>`).join('')}</div>` : '';
  const rows = list.map((t, i) => `<tr><td style="width:58px">${i + 1}</td><td><b>${t.code}</b></td><td>${esc(t.cat)}</td><td>${esc(t.staff)}</td><td>${ageChipCS(t)}</td><td>${statusCS(t)}</td>
    <td style="text-align:right"><button class="btn-aksi ${t.status === 'staff_done' ? 'btn-aksi-primary' : 'btn-aksi-secondary'}" data-a="openDrawer" data-id="${t.code}">Lihat Detail</button></td></tr>`).join('');
  return `<div class="page-head" style="margin-bottom:18px"><div><h1 class="page-title">Pantau Tiket</h1><p class="page-sub">Pantau progres pengerjaan staff IT, konfirmasi penyelesaian ke pelapor, dan lihat riwayat tiket selesai.</p></div></div>
  <div class="ptabs">${tab('semua', 'Semua')}${tab('sedang', 'Sedang Dikerjakan')}${tab('staff_done', 'Selesai by Staff IT', nStaff ? ` <span class="dot-n">${nStaff}</span>` : '')}${tab('client_done', 'Selesai by Client')}</div>
  <div class="filters"><div class="dd"><button class="sel-btn" data-a="dd" data-v="age">Umur Tiket: ${esc(ui.pAge)} ${I.down}</button>${ageMenu}</div>
    <div class="search" style="width:320px">${I.search}<input class="input" id="pSearch" placeholder="Cari kode tiket, pelapor, atau staff IT..." value="${esc(ui.pSearch)}" style="height:38px"></div></div>
  <div class="ptable"><div class="table-wrap"><table class="table"><thead><tr><th>No.</th><th>Kode Tiket</th><th>Kategori</th><th>Staff IT</th><th>Umur</th><th>Status Tiket</th><th style="text-align:right">Aksi</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="7" style="text-align:center;color:var(--muted)">Tidak ada tiket.</td></tr>'}</tbody></table></div>
    <div class="foot"><span>Menampilkan <b>${list.length ? 1 : 0}-${list.length}</b> dari <b>${list.length}</b> tiket</span>${ui.pTab === 'semua' ? '<div class="pages"><button disabled>&lt;</button><button class="on">1</button><button disabled>&gt;</button></div>' : ''}</div></div>`;
}
function drawerHTML() {
  const t = S.cs.monitor.find((x) => x.code === ui.drawer);
  if (!t) return '';
  const catFull = t.catFull || t.cat;
  const ageTag = t.status === 'client_done' ? '<span class="chip-sq fill">Selesai</span>' : t.status === 'staff_done' ? `<span class="chip-sq fill">${t.age} hari kerja</span>` : ageChipCS(t);
  const tags = t.status === 'staff_done'
    ? `<div style="display:flex;gap:8px;margin-top:8px"><span class="chip-sq staff-done">Selesai by staff IT</span>${ageTag}</div><div style="margin-top:8px"><span class="chip-sq purple">${I.clock} Menunggu konfirmasi CS</span></div>`
    : `<div style="display:flex;gap:8px;margin-top:8px">${statusCS(t)}${ageTag}</div>`;
  const hist = t.history.map((h, i) => `<div class="tl ${i === t.history.length - 1 ? 'cur' : ''}"><div class="h"><span class="chip-sq fill" style="font-weight:500">${esc(h.tag)}</span>${esc(h.date)}</div><p>${esc(h.text)}</p></div>`).join('');
  const foot = t.status === 'staff_done' ? `<button class="btn btn-outline btn-lg" data-a="closeDrawer">Tutup</button><button class="btn btn-primary btn-lg" data-a="openHubungi">Hubungi Pelapor</button>`
    : t.status === 'client_done' ? `<button class="btn btn-outline btn-lg" data-a="closeDrawer">Tutup</button>`
    : `<button class="btn btn-outline btn-lg" data-a="closeDrawer">Tutup</button><button class="btn btn-outline strong btn-lg" data-a="remind">Ingatkan Staff IT</button>`;
  return `<div class="drawer-ov" data-a="closeDrawer"></div><aside class="drawer" role="dialog" aria-label="Detail ${t.code}">
    <div class="drawer-h"><div><div style="display:flex;align-items:baseline;gap:8px"><b style="font-size:19px;font-weight:600">${t.code}</b><span style="font-size:13px;color:var(--text-2)">• ${esc(catFull)}</span></div>${tags}</div>
      <button class="icon-btn" data-a="closeDrawer" aria-label="Tutup">${I.x}</button></div>
    <div class="drawer-b">
      <div class="info-box"><p class="k">NAMA PELAPOR</p><p class="v">${esc(t.pelapor)}</p><p class="k">KONTAK PELAPOR</p><p class="v">${esc(t.kontak)}</p>
        <p class="k">ISI KELUHAN</p><p class="v">${esc(t.isi)}</p><hr><p class="k">STAFF IT PENANGGUNG JAWAB</p><p class="v" style="margin:0;font-weight:600">${esc(t.staff)}</p></div>
      ${t.solusi && t.status !== 'progress' ? `<div class="info-box" style="background:#fff;margin-top:16px"><p class="k">SOLUSI</p><p class="v" style="margin:0">${esc(t.solusi)}</p></div>` : ''}
      <h3 style="font-size:16px;font-weight:600;margin:22px 0 4px">Riwayat Progress</h3><div class="timeline">${hist}</div>
    </div>
    <div class="drawer-f">${foot}</div></aside>`;
}

/* ================= CS: Solusi Lama ================= */
function viewSolusi() {
  const cats = ['Semua Kategori', ...S.categories];
  const label = (c) => c;
  let list = S.cs.solutions.filter((s) => ui.solCat === 'Semua Kategori' || s.cat === ui.solCat);
  const q = ui.solSearch.trim().toLowerCase();
  if (q) list = list.filter((s) => (s.title + ' ' + s.steps.join(' ')).toLowerCase().includes(q));
  let sel = list.find((s) => s.id === ui.solSel) || list[0];
  if (sel) ui.solSel = sel.id;
  const cards = list.map((s) => `<button class="sol ${sel && s.id === sel.id ? 'on' : ''}" data-a="pickSol" data-id="${s.id}">
    <div class="c">${esc(label(s.cat))}</div><b>${esc(s.title)}</b><p>1. ${esc(s.steps[0])}</p>
    <div class="f"><span>Staff IT Penyelesai: ${esc(s.by)}</span>${sel && s.id === sel.id ? I.arrow : ''}</div></button>`).join('') || '<div class="empty card" style="padding:40px">Solusi tidak ditemukan.</div>';
  const det = sel ? `<div class="card sol-detail"><span class="tag" style="background:var(--soft-2);font-weight:500;padding:0 10px;height:24px">${esc(label(sel.cat))}</span>
      <h2>${esc(sel.title)}</h2><div class="by">Staff IT Penyelesai: <b style="color:var(--text)">${esc(sel.by)}</b></div>
      <h4 style="margin:22px 0 0;font-size:14px">Solusi</h4><div class="steps">${sel.steps.map((s, i) => `<p>${i + 1}. ${esc(s)}</p>`).join('')}</div>
      <div class="ft"><button class="btn btn-primary" data-a="copySol">${I.copy} Salin Solusi</button></div></div>` : '';
  return `<div class="page-head" style="margin-bottom:20px"><div><h1 class="page-title">Solusi Lama</h1><p class="page-sub">Cari referensi penyelesaian keluhan dan gunakan kembali solusi yang sudah tersedia.</p></div></div>
    <div class="search">${I.search}<input class="input" id="solSearch" placeholder="Cari solusi berdasarkan kata kunci keluhan..." value="${esc(ui.solSearch)}" style="height:42px"></div>
    <div class="chips">${cats.map((c) => `<button class="chip ${ui.solCat === c ? 'on' : ''}" data-a="solCat" data-v="${esc(c)}">${esc(label(c))}</button>`).join('')}</div>
    <div class="sol-grid"><div class="sol-list">${cards}</div>${det}</div>`;
}

/* ================= CS overlays (modals + drawer) ================= */
function curMsg() { return S.cs.messages.find((m) => m.id === ui.inboxSel); }
function csOverlays() {
  let h = ui.drawer ? drawerHTML() : '';
  const md = ui.modal;
  if (!md) return h;
  if (md.type === 'SL') {
    const m = curMsg();
    const q = (md.q || '').toLowerCase();
    let refs = S.cs.solutions.filter((s) => s.cat === m.category);
    const order = ['s5', 's6', 's2']; refs.sort((a, b) => (order.indexOf(a.id) + 1 || 99) - (order.indexOf(b.id) + 1 || 99));
    if (q) refs = refs.filter((s) => (s.title + ' ' + s.steps.join(' ')).toLowerCase().includes(q));
    h += modal(`<div><h3>Selesaikan Langsung</h3><p>${esc(m.name)} · ${esc(m.category)}</p></div>`,
      `<div class="split"><div><label class="label" for="slText">Solusi *</label>
        <textarea id="slText" class="textarea" rows="15" placeholder="Tulis langkah penyelesaian atau salin dari panel Solusi Lama di samping..." data-enable="#slSend" autofocus>${esc(md.text || '')}</textarea>
        <div class="helper">Kirim langkah ke pelapor lewat Balasan</div></div>
        <div class="ref-panel"><h4>Cari Solusi Lama</h4><input class="input" id="slQ" placeholder="Cari kata kunci solusi..." value="${esc(md.q || '')}" style="height:34px;font-size:13px">
          <div class="ref-list">${refs.map((s) => `<div class="ref"><span class="tag" style="border-radius:999px;padding:0 9px;background:var(--soft-2)">${esc(s.cat)}</span><b>${esc(s.title)}</b><p>${s.steps.map((x, i) => `${i + 1}. ${esc(x)}`).join('\n')}</p><div class="ft"><button class="btn btn-outline btn-sm strong" data-a="copyRef" data-id="${s.id}">Salin Solusi</button></div></div>`).join('') || '<div style="font-size:12px;color:var(--muted)">Tidak ada solusi untuk kategori ini.</div>'}</div></div></div>`,
      `<button class="btn btn-outline btn-lg strong" data-a="closeModal">Batal</button><button id="slSend" class="btn btn-primary btn-lg" data-a="sendSL" ${(md.text || '').trim() ? '' : 'disabled'}>Kirim Solusi</button>`, 880, 'white');
  }
  if (md.type === 'BT') {
    const m = curMsg();
    h += modal(`<div><h3>Buat Tiket</h3><p>Status awal tiket akan otomatis diatur sebagai <b style="color:var(--text)">Belum di-assign</b>.</p></div>`,
      `<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px 16px">
        <div><div class="label-row"><label class="label">Kode Tiket (Otomatis)</label><small>Dibuat otomatis</small></div><div style="position:relative"><input class="input ro mono" readonly value="${md.code}" style="font-size:13px">${'<span style="position:absolute;right:12px;top:11px;color:var(--muted)">' + I.lock + '</span>'}</div></div>
        <div><label class="label" for="btCat">Kategori Keluhan</label><select id="btCat" class="select">${S.categories.map((c) => `<option ${c === m.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
        <div><label class="label" for="btNama">Nama Pelapor</label><input id="btNama" class="input" value="${esc(m.name)}"></div>
        <div><label class="label" for="btKontak">Kontak Pelapor</label><input id="btKontak" class="input" value="${esc(m.phone + ' • ' + m.email)}"></div>
        <div style="grid-column:1/-1"><div class="label-row"><label class="label" for="btIsi">Isi Keluhan</label><small>Disalin dari pesan masuk</small></div><textarea id="btIsi" class="textarea" rows="4">${esc(m.complaint)}</textarea></div></div>`,
      `<button class="btn btn-outline strong" data-a="closeModal">Batal</button><button class="btn btn-primary" data-a="createTicket">${I.ticket} Buat Tiket</button>`, 720);
  }
  if (md.type === 'BTok') {
    const m = curMsg();
    const text = `Yth. ${m.short}, keluhan Anda telah dicatat dengan kode tiket ${md.code}. Mohon simpan kode ini untuk keperluan pengecekan. Tim IT akan segera menangani.`;
    h += modal(`<h3>Tiket Berhasil Dibuat</h3>`,
      `<div style="font-size:14px;color:var(--text-2)">Kode Tiket</div><div style="display:flex;align-items:center;gap:12px;margin:4px 0 22px"><span class="mono" style="font-size:30px;font-weight:700">${md.code}</span><span class="badge b-plain">Belum di-assign</span></div>
       <label class="label" for="btMsg" style="font-size:14px">Pesan untuk Pelapor</label><textarea id="btMsg" class="textarea" rows="4" style="background:var(--bg)">${esc(text)}</textarea>`,
      `<button class="btn btn-outline btn-lg" data-a="lanjutAssign">Lanjut Assign</button><button class="btn btn-primary btn-lg" data-a="kirimKode">Kirim ke Pelapor</button>`, 720);
  }
  if (md.type === 'pilih') {
    const t = S.cs.unassigned.find((x) => x.code === ui.assignSel);
    const rec = S.staff.filter((s) => s.skills.includes(t.cat)), other = S.staff.filter((s) => !s.skills.includes(t.cat));
    if (!md.pick) md.pick = (rec[0] || other[0]).name;
    const opt = (s, showSkills) => `<button class="staff-opt ${md.pick === s.name ? 'on' : ''}" data-a="pickStaff" data-v="${esc(s.name)}"><div class="r1"><span class="radio"></span><span class="nm">${esc(s.name)}</span><span class="ld">${staffLoad(s.name)} tiket sedang dikerjakan</span></div>
      ${showSkills ? `<div class="sk">${s.skills.map((k) => `<span class="tag out" style="font-weight:500">${esc(k)}</span>`).join('')}</div>` : ''}</button>`;
    h += modal(`<div><h3>Pilih Staff IT</h3><p style="font-size:14px">${t.code} • ${esc(t.cat)}</p></div>`,
      `<div class="ro-box" style="margin-bottom:6px"><b>${esc(t.pelapor)}</b> - ${esc(t.isi.length > 70 ? t.isi.slice(0, 70) + '...' : t.isi)}</div>
       <div class="sec-cap">DIREKOMENDASIKAN (SESUAI KEAHLIAN)</div>${rec.map((s) => opt(s, true)).join('') || '<div style="font-size:13px;color:var(--muted)">Tidak ada staff dengan keahlian ini.</div>'}
       <div class="sec-cap">STAFF IT LAIN</div>${other.map((s) => opt(s, false)).join('')}`,
      `<button class="btn btn-outline btn-lg" data-a="closeModal">Batal</button><button class="btn btn-primary btn-lg" data-a="doAssign">Assign Tiket</button>`, 540, 'white');
  }
  if (md.type === 'hubungi') {
    const t = S.cs.monitor.find((x) => x.code === md.code);
    const text = `Yth. ${t.pelapor}, tiket ${t.code} telah diselesaikan oleh tim IT. Mohon cek dan konfirmasi apakah masalah sudah teratasi.`;
    h += modal(`<div><h3>Hubungi Pelapor</h3><p style="font-size:13px">${t.code} · ${esc(t.pelapor)} · ${esc(t.kontak.split(' • ')[0])}</p><div style="display:flex;gap:8px;margin-top:10px"><span class="chip-sq staff-done">Selesai by staff IT</span><span class="chip-sq purple">${I.clock} Menunggu konfirmasi CS</span></div></div>`,
      `<label class="label" for="hbMsg" style="font-size:14px">Pesan untuk Pelapor</label><textarea id="hbMsg" class="textarea" rows="3">${esc(md.text || text)}</textarea>`,
      `<button class="btn btn-outline btn-lg" data-a="openRoom" ${t.contacted ? '' : 'disabled'}>Buka Room Chat</button><button class="btn btn-primary btn-lg" data-a="sendHubungi">${I.send} Kirim Pesan</button>`, 640);
  }
  return h;
}
function modal(head, body, foot, w = 576, footCls = '') {
  return `<div class="overlay" data-a="ovClose"><div class="modal" role="dialog" aria-modal="true" style="max-width:${w}px">
    <div class="modal-h">${head}<button class="icon-btn" data-a="closeModal" aria-label="Tutup">${I.x}</button></div>
    <div class="modal-b">${body}</div><div class="modal-f ${footCls}">${foot}</div></div></div>`;
}
function staffLoad(name) {
  return S.cs.monitor.filter((t) => t.staff === name && (t.status === 'assigned' || t.status === 'progress')).length;
}
function inboxMessageForTicket(t) {
  let m = S.cs.messages.find((x) => x.ticket === t.code);
  if (!m) {
    const [phone, email] = (t.kontak || '').split(' • ');
    m = {
      id: `ticket-${t.code}`, name: t.pelapor, short: t.pelapor, phone: phone || '', email: email || '',
      time: `Hari ini, ${nowHM()}`, box: 'aktif', status: 'read', category: t.cat, replied: true,
      ticket: t.code, preview: t.isi, complaint: t.isi, confirmReply: 'Sudah normal kembali, terima kasih tim IT.',
      thread: [{ from: 'Pelapor', t: nowHM(), text: t.isi }, ...(t.chat || [])],
    };
    S.cs.messages.unshift(m);
  }
  t.chat = m.thread;
  return m;
}

/* ================= Staff IT ================= */
const IT_STATUS = { assigned: ['Sudah di-assign', 'b-blue', 'Sudah di-assign'], progress: ['Sedang dikerjakan', 'b-amber', 'Sedang dikerjakan'], staff_done: ['Selesai by Staff IT', 'b-staff-done', 'Selesai by Staff IT'], client_done: ['Selesai by Client', 'b-green-client', 'Selesai by Client'] };
function myTickets() { return S.cs.monitor.filter((t) => t.staff === session.name || t.prevStaff === session.name); }
function isOwner(t) { return t.staff === session.name; }
function itAge(t) { const g = ageGroup(t); const cls = g === 'Perlu Perhatian' ? 'b-red' : g === 'Baru' ? 'b-blue' : 'b-gray'; return `<span class="badge ${cls}">${g} (${t.age} hari)</span>`; }
function itShell(body) {
  const lay = localStorage.getItem('itsag-layout') || 'topbar';
  const me = staffBy(session.name);
  const n = myTickets().length;
  if (lay === 'sidebar') {
    return `<div class="shell"><aside class="sidebar"><div class="brand"><img src="icons/logo.png" alt=""><b>IT Support Akademi<br>Garuda</b></div>
      <nav class="nav"><a href="#/it/tiket" class="active has-count">${I.clip}<span>Tiket Saya</span><span class="count">${n}</span></a></nav>
      <div class="side-foot"><button data-a="logout" title="Ganti akun"><b>${esc(session.name)}</b><span>Staff IT</span></button></div></aside>
      <main class="main">${body}</main></div>`;
  }
  return `<div class="it-wrap"><header class="topbar"><div class="topbar-brand"><img src="icons/logo.png" alt="Logo Akademi Garuda"><span class="app-name">IT Support Akademi Garuda</span></div>
    <div class="dd"><button class="who" data-a="userMenu"><span><b class="nm-b">${esc(session.name)}</b><span class="nm-s">Staff IT</span></span>${I.down}</button>
    ${ui.userMenu ? '<div class="menu right"><button data-a="logout">Ganti akun</button></div>' : ''}</div></header>
    <main class="it-main">${body}</main></div>`;
}
function remindedTicket() { return myTickets().find((t) => isOwner(t) && t.reminded && t.status === 'progress') || myTickets().find((t) => isOwner(t) && t.reminded && t.status === 'assigned'); }
function viewItList() {
  let list = myTickets();
  const total = list.length;
  if (ui.itCat !== 'Semua') list = list.filter((t) => t.cat === ui.itCat);
  if (ui.itStatus !== 'Semua') list = list.filter((t) => IT_STATUS[t.status][0].toLowerCase().replace(/[- ]/g, '') === ui.itStatus.toLowerCase().replace(/[- ]/g, ''));
  const q = ui.itSearch.trim().toLowerCase();
  if (q) list = list.filter((t) => t.code.toLowerCase().includes(q));
  const rem = remindedTicket();
  const cats = ['Semua', ...S.categories];
  const stats = ['Semua', 'Sudah di-assign', 'Sedang dikerjakan', 'Selesai by Staff IT', 'Selesai by Client'];
  const menu = (id, opts, cur, act) => ui.dd === id ? `<div class="menu right" style="min-width:200px">${opts.map((o) => `<button class="${cur === o ? 'on' : ''}" data-a="${act}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : '';
  const ket = (t) => {
    if (!isOwner(t)) return '<span class="badge b-gray">Dioper</span>';
    if (t.status === 'staff_done') return '<span class="badge b-purple">Menunggu konfirmasi CS</span>';
    if (t.reminded && (t.status === 'progress' || t.status === 'assigned')) return '<span class="badge b-amber">Diingatkan CS</span>';
    return '<span style="color:var(--muted)">-</span>';
  };
  const rows = list.map((t) => {
    const [lbl, cls] = IT_STATUS[t.status];
    const canWork = isOwner(t) && (t.status === 'assigned' || t.status === 'progress');
    return `<tr><td><b>${t.code}</b></td><td>${esc(t.cat)}</td><td>${itAge(t)}</td><td><span class="badge ${cls}">${lbl}</span></td><td>${ket(t)}</td>
      <td style="text-align:right"><a class="btn-aksi ${canWork ? 'btn-aksi-primary' : 'btn-aksi-secondary'}" href="#/it/tiket/${t.code}">${canWork ? 'Buka Tiket' : 'Lihat Detail'}</a></td></tr>`;
  }).join('');
  return `<h1 class="page-title">Tiket Saya</h1><p class="page-sub" style="margin-bottom:24px">Daftar tiket keluhan yang ditugaskan kepada Staff IT aktif.</p>
    ${rem ? `<div class="alert alert-warn" style="margin-bottom:20px">${I.warn}<span>Diingatkan CS: CS meminta Anda memperbarui progress tiket ini.</span><button class="act" data-a="goRemind">Laporkan Progress ${I.arrow}</button></div>` : ''}
    <div class="card"><div class="it-card-h"><h2>Daftar Penugasan (${total} tiket)</h2>
      <div class="it-filters"><div class="search">${I.search}<input class="input" id="itSearch" placeholder="Cari kode tiket..." value="${esc(ui.itSearch)}"></div>
        <div class="dd"><button class="btn-dark-select" data-a="dd" data-v="itCat">${ui.itCat === 'Semua' ? 'Kategori Keluhan' : esc(ui.itCat)} ${I.down}</button>${menu('itCat', cats, ui.itCat, 'itCat')}</div>
        <div class="dd"><button class="btn-dark-select" data-a="dd" data-v="itStatus">${ui.itStatus === 'Semua' ? 'Status Tiket' : esc(ui.itStatus)} ${I.down}</button>${menu('itStatus', stats, ui.itStatus, 'itStatus')}</div></div></div>
      <div class="table-wrap"><table class="table"><thead><tr><th>Kode</th><th>Kategori Keluhan</th><th>Umur Tiket</th><th>Status Tiket</th><th>Keterangan</th><th style="text-align:right">Aksi</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6" style="text-align:center;color:var(--muted)">Tidak ada tiket yang cocok.</td></tr>'}</tbody></table></div></div>`;
}
function viewItDetail(code) {
  const t = S.cs.monitor.find((x) => x.code === code && (x.staff === session.name || x.prevStaff === session.name));
  if (!t) return `<div class="card" style="padding:40px;text-align:center">Tiket tidak ditemukan. <a href="#/it/tiket">Kembali</a></div>`;
  const own = isOwner(t);
  let actions = '';
  if (own && t.status === 'assigned') actions = '<button class="btn btn-primary" data-a="mulai">Mulai Kerjakan</button>';
  if (own && t.status === 'progress') actions = '<button class="btn btn-outline" data-a="openLapor">Laporkan Progress</button><button class="btn btn-outline" data-a="openOper">Oper Tiket</button><button class="btn btn-primary" data-a="openSelesai">Selesaikan Tiket</button>';
  let banner = '';
  if (!own) banner = (t.status === 'staff_done' || t.status === 'client_done')
    ? `<div class="alert alert-info">${I.bell}<span>Solusi teknis berhasil tersimpan. Menunggu CS mengonfirmasi ke pelapor.</span></div>`
    : `<div class="alert alert-info">${I.info}<span>Tiket ini telah dioper ke ${esc(t.staff)}. Anda hanya dapat melihat riwayat tanpa menambah progress baru.</span></div>`;
  else if (t.status === 'staff_done') banner = `<div class="alert alert-info">${I.info}<span>Solusi teknis berhasil tersimpan. Menunggu CS mengonfirmasi ke pelapor.</span></div>`;
  else if (t.status === 'client_done') banner = `<div class="alert alert-dark">${I.checkc}<span>Tiket ini telah dikonfirmasi selesai oleh pelapor (Selesai by client).</span></div>`;
  else if (t.status === 'progress' && t.reminded) banner = `<div class="alert alert-warn">${I.warn}<span>Diingatkan CS: CS meminta Anda memperbarui progress tiket ini.</span><button class="act" data-a="openLapor">Laporkan Progress ${I.arrow}</button></div>`;
  const entries = (t.history || []).map((e) => `<div class="entry"><div class="eh"><b>${esc(e.tag)}</b><span>${esc(e.date)}</span></div><p>${esc(e.text)}</p>${e.file ? `<span class="attach">${I.pclip}${esc(e.file)}</span>` : ''}</div>`).join('');
  return `<div class="detail-top"><div class="l"><a class="btn btn-outline" href="#/it/tiket" style="text-decoration:none">Kembali</a><h1>${t.code}</h1></div><div class="r">${actions}</div></div>
    ${banner ? `<div style="margin-bottom:16px">${banner}</div>` : ''}
    <div class="dgrid">
      <div class="card"><div class="dl-head">${itAge(t)}<span class="badge ${IT_STATUS[t.status][1]}">${IT_STATUS[t.status][2]}</span></div>
        <div class="kv"><div><div class="k">Nama Pelapor</div><div class="v">${esc(t.pelapor)}</div></div><div><div class="k">Kontak Pelapor</div><div class="v">${esc(t.kontak)}</div></div>
          <div><div class="k">Kategori Keluhan</div><div class="v">${esc(t.cat)}</div></div>${t.prevStaff ? `<div><div class="k">Staff IT Sebelumnya</div><div class="v">${esc(t.prevStaff)}</div></div>` : ''}</div>
        <div class="fld-k">Isi Keluhan</div><div class="box">${esc(t.isi)}</div>
        ${t.ket ? `<div class="fld-k" style="margin-top:16px">Keterangan Tambahan CS</div><div class="box">${esc(t.ket)}</div>` : ''}
        ${t.solusi ? `<div class="sol-box"><div class="fld-k">Solusi Diberikan</div><div style="font-size:14px;line-height:1.6">${esc(t.solusi)}</div></div>` : ''}
      </div>
      <div class="card"><div class="rw-head"><h2>Riwayat Progress Kronologis</h2><span>${(t.history || []).length} entri</span></div>${entries}</div>
    </div>`;
}
function curIt() { const r = route(); return S.cs.monitor.find((x) => x.code === r[2]); }
function itOverlays(code) {
  const md = ui.modal; if (!md || !code) return '';
  const t = curIt();
  if (md.type === 'lapor') return modal(`<div><h3>Laporkan Progress</h3><p style="font-size:13.5px">${t.code}</p></div>`,
    `<label class="label" for="lpText">Detail Progress *</label><textarea id="lpText" class="textarea" rows="4" placeholder="Tuliskan update progress penanganan kendala di sini..." data-enable="#lpSend" autofocus></textarea>
     <label class="label" style="margin-top:18px">Unggah Foto Bukti (Opsional)</label>
     <div style="display:flex;gap:12px;align-items:center"><div class="file-row" style="flex:1"><input class="input" id="lpFile" readonly placeholder="Pilih file foto bukti (opsional)..." value="${esc(md.file || '')}"></div>
     <label class="btn btn-outline btn-sm" style="height:36px">Unggah File<input type="file" accept="image/*" id="lpPick" hidden></label></div>`,
    `<button class="btn btn-outline" data-a="closeModal">Batal</button><button id="lpSend" class="btn btn-primary" data-a="sendLapor" disabled>Kirim Progress</button>`, 576);
  if (md.type === 'selesai') return modal(`<div><h3>Selesaikan Tiket</h3><p style="font-size:13px">${t.code} · Status akan menjadi Selesai by Staff IT</p></div>`,
    `<label class="label" for="slvText">Solusi yang Diberikan *</label><textarea id="slvText" class="textarea" rows="4" placeholder="Tuliskan solusi teknis yang diterapkan..." data-enable="#slvSend" autofocus></textarea>`,
    `<button class="btn btn-outline" data-a="closeModal">Batal</button><button id="slvSend" class="btn btn-primary" data-a="sendSelesai" disabled>Selesaikan Tiket</button>`, 520, 'white');
  if (md.type === 'oper') return modal(`<div><h3>Oper Tiket ke Staff IT Lain</h3><p style="font-size:13px">${t.code} · Status tiket dan riwayat progress tidak berubah</p></div>`,
    `<label class="label" for="opTo">Staff IT Tujuan *</label><select id="opTo" class="select" data-enable="#opSend"><option value="">Pilih nama Staff IT tujuan...</option>${S.staff.filter((s) => s.name !== session.name).map((s) => `<option>${esc(s.name)}</option>`).join('')}</select>`,
    `<button class="btn btn-outline" data-a="closeModal">Batal</button><button id="opSend" class="btn btn-primary" data-a="sendOper" disabled>Oper Tiket</button>`, 520, 'white');
  return '';
}

/* ================= actions ================= */
const A = {
  login(el) { session = { role: el.dataset.role, name: el.dataset.name }; localStorage.setItem(SKEY, JSON.stringify(session)); ui.modal = null; go(session.role === 'cs' ? 'cs/inbox' : 'it/tiket'); render(); },
  logout() { session = null; localStorage.removeItem(SKEY); ui.modal = null; ui.drawer = null; ui.userMenu = false; go(''); render(); },
  reset() { resetAll(); toast('Data demo dikembalikan ke kondisi awal'); render(); },
  userMenu() { ui.userMenu = !ui.userMenu; render(); },
  dd(el) { ui.dd = ui.dd === el.dataset.v ? null : el.dataset.v; render(); },
  closeModal() { ui.modal = null; render(); },
  ovClose(el, ev) { if (ev.target === el) A.closeModal(); },

  /* inbox */
  inboxTab(el) { ui.inboxTab = el.dataset.v; ui.inboxSel = null; render(); },
  pickMsg(el) { ui.inboxSel = el.dataset.id; ui.dd = null; render(); },
  setCat(el) { const m = curMsg(); m.category = el.dataset.v; ui.dd = null; save(); render(); },
  sendReply() {
    const ta = $('#reply'); const text = ta.value.trim(); if (!text) { ta.focus(); return; }
    const m = curMsg(); m.thread.push({ from: 'CS', t: nowHM(), text });
    if (!m.replied) {
      m.replied = true;
      m.category = null;
      if (m.status === 'unread') m.status = 'read';
    }
    const ticket = S.cs.monitor.find((x) => x.code === m.ticket);
    if (ticket) ticket.chat = m.thread;
    save(); render();
  },
  openSL() { ui.modal = { type: 'SL', text: '', q: '' }; render(); },
  copyRef(el) { const s = S.cs.solutions.find((x) => x.id === el.dataset.id); const ta = $('#slText'); ta.value = s.steps.map((x, i) => `${i + 1}. ${x}`).join('\n'); ui.modal.text = ta.value; $('#slSend').disabled = false; ta.focus(); },
  sendSL() {
    const text = $('#slText').value.trim(); if (!text) return;
    const m = curMsg(); const t = nowHM();
    m.thread.push({ from: 'CS', t, kind: 'solution', text, outro: 'Silakan dicoba langkah berikut, mohon kabari jika sudah berhasil atau masih terkendala.', chip: 'Solusi terkirim · Menunggu konfirmasi' });
    m.status = 'await'; m.pelaporReplied = false; ui.modal = null; save(); render();
    const id = m.id;
    setTimeout(() => { const mm = S.cs.messages.find((x) => x.id === id); if (!mm || mm.status !== 'await' || mm.pelaporReplied) return;
      mm.thread.push({ from: 'Pelapor', t: addMin(t, 5), text: mm.confirmReply || 'Sudah bisa, terima kasih tim IT.' }); mm.pelaporReplied = true; save();
      if (session?.role === 'cs' && route()[1] === 'inbox') render(); }, 2500);
  },
  closeByClient() {
    const m = curMsg();
    if (m.status !== 'await' || !m.pelaporReplied) return;
    m.box = 'done'; m.status = 'done'; m.time = 'Hari ini, ' + nowHM();
    m.thread.forEach((b) => delete b.chip);
    const ticket = S.cs.monitor.find((t) => t.code === m.ticket);
    if (ticket && ticket.status !== 'client_done') {
      ticket.status = 'client_done';
      ticket.history.push({ tag: 'Konfirmasi Pelapor', date: nowFull(), text: 'Pelapor mengonfirmasi selesai via Inbox Keluhan. Status menjadi Selesai by client.' });
    }
    ui.inboxTab = 'done'; save(); render(); toast('Keluhan ditandai selesai', 'tr', 'outline');
  },
  openBT() {
    let n = S.cs.nextTicket; const used = new Set([...S.cs.unassigned, ...S.cs.monitor].map((t) => t.code));
    while (used.has(`TKT-2026-${String(n).padStart(3, '0')}`)) n++;
    ui.modal = { type: 'BT', code: `TKT-2026-${String(n).padStart(3, '0')}`, n }; render();
  },
  createTicket() {
    const m = curMsg(), md = ui.modal;
    const t = { code: md.code, cat: $('#btCat').value, age: 0, pelapor: $('#btNama').value.trim(), kontak: $('#btKontak').value.trim(), isi: $('#btIsi').value.trim(), ket: '' };
    S.cs.unassigned.unshift(t); S.cs.nextTicket = md.n + 1; m.ticket = t.code; m.category = t.cat;
    ui.modal = { type: 'BTok', code: t.code }; save(); render();
  },
  kirimKode() { const m = curMsg(); m.thread.push({ from: 'CS', t: nowHM(), text: $('#btMsg').value.trim() }); ui.modal = null; save(); render(); },
  lanjutAssign() { ui.assignSel = ui.modal.code; ui.assignPage = 1; ui.modal = null; go('cs/assign'); },

  /* assign */
  pickTicket(el) { ui.assignSel = el.dataset.id; render(); },
  closeTicket() { ui.assignSel = null; render(); },
  aPage(el) { ui.assignPage = Number(el.dataset.v); render(); },
  saveKet() { const t = S.cs.unassigned.find((x) => x.code === ui.assignSel); t.ket = $('#ket').value.trim(); save(); toast('Keterangan tersimpan'); },
  openPilih() { const t = S.cs.unassigned.find((x) => x.code === ui.assignSel); const k = $('#ket'); if (k) t.ket = k.value.trim(); save(); ui.modal = { type: 'pilih' }; render(); },
  pickStaff(el) { ui.modal.pick = el.dataset.v; render(); },
  doAssign() {
    const t = S.cs.unassigned.find((x) => x.code === ui.assignSel), staff = ui.modal.pick;
    S.cs.unassigned = S.cs.unassigned.filter((x) => x !== t);
    const hist = [{ tag: 'Assignment', date: nowFull(), text: `Tiket ditugaskan oleh CS kepada ${staff}.` }];
    if (t.ket) hist.push({ tag: 'Keterangan CS', date: nowFull(), text: t.ket });
    const entry = { code: t.code, cat: t.cat, staff, prevStaff: null, age: t.age, status: 'assigned', reminded: false, pelapor: t.pelapor, kontak: t.kontak, isi: t.isi, ket: t.ket, solusi: null, history: hist };
    S.cs.monitor = S.cs.monitor.filter((x) => x.code !== t.code); S.cs.monitor.unshift(entry);
    ui.modal = null; ui.assignSel = null; save(); render(); toast(`${t.code} berhasil di-assign ke ${staff}`);
  },

  /* pantau */
  pTab(el) { ui.pTab = el.dataset.v; render(); },
  pAge(el) { ui.pAge = el.dataset.v; ui.dd = null; render(); },
  openDrawer(el) { ui.drawer = el.dataset.id; render(); },
  closeDrawer() { ui.drawer = null; render(); },
  remind() { const t = S.cs.monitor.find((x) => x.code === ui.drawer); t.reminded = true; save(); toast(`Pengingat terkirim ke ${t.staff}`); },
  openHubungi() { ui.modal = { type: 'hubungi', code: ui.drawer }; ui.drawer = null; render(); },
  sendHubungi() {
    const t = S.cs.monitor.find((x) => x.code === ui.modal.code); const text = $('#hbMsg').value.trim(); if (!text) return;
    const tm = nowHM(), m = inboxMessageForTicket(t);
    m.box = 'aktif'; m.status = 'await'; m.pelaporReplied = false; m.replied = true; m.category = t.cat;
    m.thread.push({ from: 'CS', t: tm, text });
    t.contacted = true; t.pelaporReplied = false; ui.modal.text = text; save(); render();
    toast('Pesan terkirim, tunggu balasan pelapor', 'tc');
    const code = t.code;
    setTimeout(() => { const x = S.cs.monitor.find((y) => y.code === code); if (!x || x.pelaporReplied) return;
      const inboxMsg = S.cs.messages.find((y) => y.ticket === code);
      if (!inboxMsg) return;
      inboxMsg.thread.push({ from: 'Pelapor', t: addMin(tm, 3), text: 'Sudah normal kembali, terima kasih tim IT.' });
      x.chat = inboxMsg.thread; x.pelaporReplied = true; inboxMsg.pelaporReplied = true; save();
      if (ui.modal && ui.modal.code === code) render(); }, 3000);
  },
  openRoom() {
    const t = S.cs.monitor.find((x) => x.code === ui.modal.code);
    const m = inboxMessageForTicket(t);
    ui.modal = null; ui.drawer = null; ui.dd = null; ui.inboxTab = 'aktif'; ui.inboxSel = m.id;
    save(); go('cs/inbox'); render();
  },

  /* solusi */
  solCat(el) { ui.solCat = el.dataset.v; render(); },
  pickSol(el) { ui.solSel = el.dataset.id; render(); },
  copySol() { const s = S.cs.solutions.find((x) => x.id === ui.solSel); const txt = s.steps.map((x, i) => `${i + 1}. ${x}`).join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Solusi disalin ke clipboard'), () => toast('Solusi disalin')); },

  /* staff IT */
  itCat(el) { ui.itCat = el.dataset.v; ui.dd = null; render(); },
  itStatus(el) { ui.itStatus = el.dataset.v; ui.dd = null; render(); },
  goRemind() { const t = remindedTicket(); if (!t) return; if (t.status === 'progress') { ui.modal = { type: 'lapor' }; ui.keepModal = true; } go('it/tiket/' + t.code); },
  mulai() { const t = curIt(); t.status = 'progress'; t.history.push({ tag: 'Mulai Kerjakan', date: nowFull(), text: `${session.name} mulai mengerjakan tiket.` }); save(); render(); toast('Status berubah menjadi Sedang dikerjakan.', 'br'); },
  openLapor() { ui.modal = { type: 'lapor' }; render(); },
  sendLapor() { const t = curIt(); const text = $('#lpText').value.trim(); if (!text) return; const file = $('#lpFile').value.trim();
    t.history.push({ tag: 'Laporan Staff IT', date: nowFull(), text, file: file || null }); t.reminded = false; ui.modal = null; save(); render(); toast('Laporan progress ditambahkan.', 'br'); },
  openSelesai() { ui.modal = { type: 'selesai' }; render(); },
  sendSelesai() { const t = curIt(); const text = $('#slvText').value.trim(); if (!text) return;
    t.status = 'staff_done'; t.solusi = text; t.reminded = false; t.history.push({ tag: 'Selesai by Staff IT', date: nowFull(), text: `Diselesaikan oleh ${session.name}. ${text}` });
    ui.modal = null; save(); render(); toast('Tiket ditandai selesai by staff IT', 'br'); },
  openOper() { ui.modal = { type: 'oper' }; render(); },
  sendOper() { const t = curIt(); const to = $('#opTo').value; if (!to) return;
    t.history.push({ tag: 'Pergantian Staff', date: nowFull(), text: `Tiket dioper dari ${t.staff} ke ${to}. Status tiket tetap (Sedang dikerjakan).` });
    t.prevStaff = t.staff; t.staff = to; t.reminded = false; ui.modal = null; save(); render(); toast(`Tiket dioper ke ${to}`, 'br'); },
};

/* ================= events ================= */
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-a]');
  if (el && el.tagName !== 'INPUT' && A[el.dataset.a]) {
    if (el.disabled) return;
    if (el.dataset.a === 'ovClose' && ev.target !== el) { /* click inside modal */ }
    else { ev.preventDefault(); A[el.dataset.a](el, ev); return; }
  }
  // klik di luar dropdown menutup menu
  if ((ui.dd || ui.userMenu) && !ev.target.closest('.dd')) { ui.dd = null; ui.userMenu = false; render(); }
});
document.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.dataset.a === 'layout') { localStorage.setItem('itsag-layout', el.value); return; }
  if (el.id === 'lpPick' && el.files[0]) { $('#lpFile').value = el.files[0].name; ui.modal.file = el.files[0].name; }
  if (el.dataset.enable) $(el.dataset.enable).disabled = !el.value.trim();
});
let searchTimer;
document.addEventListener('input', (ev) => {
  const el = ev.target;
  if (el.dataset.enable) { const b = $(el.dataset.enable); if (b) b.disabled = !el.value.trim(); }
  if (el.id === 'slText' && ui.modal) ui.modal.text = el.value;
  const live = { pSearch: 'pSearch', solSearch: 'solSearch', itSearch: 'itSearch', slQ: null };
  if (el.id in live) {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      if (el.id === 'slQ') { ui.modal.q = el.value; ui.modal.text = $('#slText').value; } else ui[el.id] = el.value;
      const pos = el.selectionStart; render(); const n = document.getElementById(el.id); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
    }, 180);
  }
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { if (ui.modal) A.closeModal(); else if (ui.drawer) A.closeDrawer(); else if (ui.dd) { ui.dd = null; render(); } }
  if (ev.key === 'Enter' && (ev.metaKey || ev.ctrlKey) && ev.target.id === 'reply') A.sendReply();
});

/* ================= PWA ================= */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    if (location.port === '5173') {
      navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
      if ('caches' in window) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k)));
    } else {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  });
}

window.addEventListener('storage', (ev) => {
  if (ev.key === KEY) { S = load(); render(); }
});
render();
})();
