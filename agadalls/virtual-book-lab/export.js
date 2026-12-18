/* =====================================================================
   AGA DOLLS / VIRTUAL BOOK LAB — export studio
   spec sheet PDF · 3D reference images · interactive book HTML · print-shop ZIP · print
   Loaded on demand from the header's 내보내기 menu. Talks to the app only through window.VBL.
   ===================================================================== */
const V = window.VBL, THREE = V.THREE;
const $ = id => document.getElementById(id);
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mm2pt = v => v * 72 / 25.4, pt2mm = v => v * 25.4 / 72;
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
const fmtMM = v => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` };
const safeName = s => String(s || 'book').replace(/[—–]/g, '-').replace(/[\\/:*?"<>|#%&{}$!'@+`=]/g, '').replace(/\s+/g, '_').replace(/_?-_?/g, '-').slice(0, 60) || 'book';
const FIN_SLUG = { '형압(양각)': 'emboss', '음각(디보싱)': 'deboss', '먹박': 'black-foil', '금박': 'gold-foil', '은박': 'silver-foil', '유광 코팅': 'gloss', '무광 코팅': 'matte', '부분 UV': 'spot-uv', '기타': 'other' };
const SVG = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  doc: SVG('<path d="M6 3.5h8l4 4V20.5H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6M9 9h3"/>'),
  img: SVG('<rect x="3.5" y="5" width="17" height="14"/><path d="m3.5 16 5-5 4 4 3-3 5 5"/><circle cx="15.5" cy="9" r="1.3"/>'),
  book: SVG('<path d="M3.5 6c3-1.3 5.8-1 8.5 1 2.7-2 5.5-2.3 8.5-1v12c-3-1.3-5.8-1-8.5 1-2.7-2-5.5-2.3-8.5-1z"/><path d="M12 7v12"/>'),
  zip: SVG('<path d="M4 7.5 12 4l8 3.5v9L12 20l-8-3.5z"/><path d="M4 7.5 12 11l8-3.5M12 11v9"/>'),
  print: SVG('<path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8"/><path d="M7 13h10v7.5H7z"/>'),
  dl: SVG('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>'),
  x: SVG('<path d="M6 6l12 12M18 6 6 18"/>'),
  plus: SVG('<path d="M12 5v14M5 12h14"/>'),
  warn: SVG('<path d="M12 4 2.5 20h19z"/><path d="M12 10v4.5M12 17.2v.1"/>'),
};

/* ---------- libraries (self-hosted, loaded only when exporting) ---------- */
let LIBS = null;
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('불러오지 못했습니다: ' + src)); document.head.appendChild(s) });
async function libs() {
  if (LIBS) return LIBS;
  if (!window.PDFLib) await loadScript('./lib/pdf-lib.min.js');
  if (!window.fontkit) await loadScript('./lib/fontkit.umd.min.js');
  if (!window.fflate) await loadScript('./lib/fflate.umd.js');
  const [fr, fb] = await Promise.all(['./lib/fonts/pdf/VBLText-Regular.ttf', './lib/fonts/pdf/VBLText-Bold.ttf'].map(u => fetch(u).then(r => { if (!r.ok) throw new Error('글꼴을 불러오지 못했습니다'); return r.arrayBuffer() })));
  return LIBS = { PDFLib: window.PDFLib, fontkit: window.fontkit, fflate: window.fflate, fr, fb };
}
async function pdfjs() { await V.ensurePdfjs(); return V.pdfjs }

/* ---------- per-project spec record: only what the user actually set ---------- */
const FIN_TYPES = ['형압(양각)', '음각(디보싱)', '먹박', '금박', '은박', '유광 코팅', '무광 코팅', '부분 UV', '기타'];
const PRINT_TYPES = ['일반 도서(소프트커버)', '하드커버 도서', '잡지', '카탈로그', '브로슈어', '리플렛', '접지물', '기타'];
const PRINT_METHODS = ['옵셋 인쇄', '디지털 인쇄(인디고)', '디지털 인쇄(토너)', '리소그래프', '기타'];
const COLORS = ['4도 (CMYK)', '1도 (먹)', '2도', '4도 + 별색', '별색만', '기타'];
const FOLDS = ['해당 없음', '2단 접지', '3단 접지', '병풍 접지', '롤 접지', '대문 접지', '기타'];
const VIEWS = [
  { id: 'front', name: '앞표지', state: 'closed', key: ['cover'] },
  { id: 'back', name: '뒤표지', state: 'back', key: ['back'] },
  { id: 'spine', name: '책등', state: 'closed', key: ['cover'] },
  { id: 'side', name: '측면 (앞마구리)', state: 'closed', key: ['cover'] },
  { id: 'oblique', name: '사선 구도', state: 'closed', key: ['cover'] },
  { id: 'spread', name: '펼쳐진 내지', state: 'open', key: 'spread' },
  { id: 'binding', name: '제본 상세', state: 'open', key: 'spread' },
  { id: 'user', name: '내가 맞춘 구도', state: 'as-is', key: 'spread' },
];
const SK = id => 'aga-spec-' + id;
function freshSpec() {
  return {
    project: '', designer: '', maker: '', printType: '', printMethod: '', colorCover: '', colorInner: '', spot: '',
    finishing: [], folding: '', notes: '', requests: '', spineConfirmed: '', coverMM: '',
    doc: { size: 'A4', orient: 'portrait', margin: 15, unset: 'show', cols: 2, accent: 'theme', sec: { info: 1, size: 1, thick: 1, bind: 1, print: 1, notes: 1, order: 1, images: 1, files: 1, note: 1 } },
    img: { res: 3072, bg: 'white', views: { front: 1, back: 1, spine: 1, side: 1, oblique: 1, spread: 1, binding: 1, user: 0 } },
    book: { q: 'p', spec: 1 }, pkg: { book: 1, imgs: 1 }, imgIn: {},
  };
}
let S = null, BKID = null;
const MASKS = new Map();      // finishing mask files stay in memory only (original bytes)
const SHOTS = new Map();      // generated 3D images for this session: id -> {blob,url,w,h,name}
function loadSpec() {
  const b = V.BK; BKID = b.id;
  let v = null; try { v = JSON.parse(localStorage.getItem(SK(b.id)) || 'null') } catch (e) { }
  const d = freshSpec();
  S = v ? { ...d, ...v, doc: { ...d.doc, ...(v.doc || {}), sec: { ...d.doc.sec, ...((v.doc || {}).sec || {}) } }, img: { ...d.img, ...(v.img || {}), views: { ...d.img.views, ...((v.img || {}).views || {}) } }, book: { ...d.book, ...(v.book || {}) }, pkg: { ...d.pkg, ...(v.pkg || {}) } } : d;
  if (!S.project) S.project = b.user && !b.orig ? (b.tag || '') : `Romance of Typography — ${b.tag}`;
}
let saveT = 0;
function saveSpec() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(SK(BKID), JSON.stringify(S)) } catch (e) { V.toast('사양 입력을 저장하지 못했습니다 (저장 공간)') } }, 200) }

/* ---------- facts read from the book, the PDF and the chosen materials (never guessed) ---------- */
async function originalPdf(b) {
  if (b.user) { const r = await V.DB.get(b.id); if (r && r.pdf) return { bytes: new Uint8Array(await r.pdf.arrayBuffer()), name: r.pdfName || (safeName(b.tag) + '.pdf') } }
  if (typeof b.pdf === 'string') { const res = await fetch(b.pdf); if (res.ok) return { bytes: new Uint8Array(await res.arrayBuffer()), name: b.pdf.split('/').pop() } }
  return null;
}
const ISO = [['A3', 297, 420], ['A4', 210, 297], ['A5 (국판)', 148, 210], ['A6', 105, 148], ['B5 (ISO)', 176, 250], ['B5 (JIS)', 182, 257], ['B6 (ISO)', 125, 176], ['B6 (JIS)', 128, 182], ['4×6판', 127, 188], ['신국판', 152, 225], ['크라운판', 176, 248]];
function sizeName(w, h) { const a = Math.min(w, h), b = Math.max(w, h); const m = ISO.find(([n, x, y]) => Math.abs(x - a) <= 1 && Math.abs(y - b) <= 1); return m ? m[0] + (w > h ? ' 가로' : '') : '사용자 지정' }
async function sha256(bytes) { const h = await crypto.subtle.digest('SHA-256', bytes); return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join('') }
let FCACHE = null;
async function facts(force) {
  const b = V.BK;
  if (FCACHE && FCACHE.id === b.id && FCACHE.rev === (b.updated || 0) && !force) return FCACHE;
  const { PDFLib } = await libs();
  const n = b.last - b.first + 1, sheets = Math.ceil(n / 2);
  const F = { id: b.id, rev: b.updated || 0, title: b.tag, pages: n, sheets, hasFlap: V.leaves[0] && V.leaves[0].b === 'innerF', pdf: null, edits: [] };
  const o = await originalPdf(b).catch(() => null);
  if (o) {
    F.pdf = { name: o.name, size: o.bytes.length, sha: await sha256(o.bytes), bytes: o.bytes, version: new TextDecoder('latin1').decode(o.bytes.slice(0, 8)).replace('%PDF-', '').trim() };
    try {
      const doc = await PDFLib.PDFDocument.load(o.bytes, { ignoreEncryption: true, updateMetadata: false });
      const pages = doc.getPages(); F.pdf.count = pages.length;
      const firstInner = V.pdfPage(b, String(b.first).padStart(2, '0')) || 1;
      const pg = pages[Math.min(pages.length, firstInner) - 1];
      const media = pg.getMediaBox(), trimSet = !!pg.node.get(PDFLib.PDFName.of('TrimBox')), bleedSet = !!pg.node.get(PDFLib.PDFName.of('BleedBox'));
      const trim = pg.getTrimBox();
      F.pdf.trimSet = trimSet; F.pdf.bleedSet = bleedSet;
      F.trimW = r1(pt2mm(trim.width)); F.trimH = r1(pt2mm(trim.height));
      F.pdf.media = [r1(pt2mm(media.width)), r1(pt2mm(media.height))];
      F.pdf.bleed = trimSet ? r1(pt2mm((media.width - trim.width) / 2)) : null;
      const hist = {}; for (const p of pages) { const t = p.getTrimBox(), k = `${fmtMM(pt2mm(t.width))} × ${fmtMM(pt2mm(t.height))}`; hist[k] = (hist[k] || 0) + 1 }
      F.pdf.sizes = Object.entries(hist).sort((x, y) => y[1] - x[1]);
      if (F.hasFlap) { const fn = V.pdfPage(b, 'flap'); if (fn && pages[fn - 1]) { const t = pages[fn - 1].getTrimBox(); F.flapW = r1(pt2mm(t.width)) } }
      F.pdf.outputIntent = !!doc.catalog.get(PDFLib.PDFName.of('OutputIntents'));
      const raw = new TextDecoder('latin1').decode(o.bytes);
      const spots = [...new Set([...raw.matchAll(/\/Separation\s*\/([^\s/\[\]<>()]+)/g)].map(m => m[1].replace(/#20/g, ' ')))].filter(x => !/^(All|None)$/.test(x));
      F.pdf.spots = spots;
    } catch (e) { F.pdf.err = '원본 PDF 구조를 읽지 못했습니다 (암호화 또는 손상)' }
  }
  if (b.user && b.nmap) {
    for (let k = b.first; k <= b.last; k++) { const key = String(k).padStart(2, '0'), src = b.nmap[key]; if (src !== k) F.edits.push([k, src || null]) }
  }
  return FCACHE = F;
}
function spineInfo(F) {
  const bc = V.BC, ip = V.catI(V.PAP.i), cmm = parseFloat(S.coverMM), cover = isFinite(cmm) && cmm > 0 ? cmm : null;
  const block = F.sheets * ip.mm;
  const none = bc.spine === 'fold' ? '책등 없음 (중철: 접힌 등)' : bc.coil ? '책등 없음 (링·코일 제본)' : bc.id === 'bolt' ? '책등 없음 (볼트 제본)' : null;
  let est = null, why = '';
  if (!none) {
    est = block + (cover ? cover * 2 : 0);
    why = `내지 ${F.sheets}장 × ${ip.mm} mm${cover ? ` + 표지 ${cover} mm × 2` : ''}`;
    if (bc.over) why += ' · 양장 보드·싸개 두께 미포함';
  }
  const total = block + (cover ? cover * 2 : 0);
  return { block, cover, none, est, why, total, totalWhy: `내지 ${r2(block)} mm${cover ? ` + 표지 ${cover} mm × 2` : ' (표지 두께 미설정 → 미포함)'}${bc.over ? ' · 보드 미포함' : ''}` };
}

/* ---------- 3D reference images, rendered from the live model at print resolution ---------- */
const _box = new THREE.Box3(), _v = new THREE.Vector3(), _c = new THREE.Vector3();
function snap(c) {
  const PI = Math.PI;
  for (const lf of V.leaves) { const to = lf.i < c ? PI : 0; lf.anim = null; lf.drag = false; lf.moving = false; lf.th = to; lf.target = to; lf.hover = 0; lf.lead = 0 }
  for (let k = 0; k < 2; k++)for (const lf of V.leaves) V.shape(lf);
  V.updBlocks();
  const a = V.leaves[0].th / PI, b = V.leaves[V.L - 1].th / PI, e = x => x * x * (3 - 2 * x);
  V.bookG.position.x = -V.W / 2 * (1 - e(a)) + V.W / 2 * e(b);
  V.updSpine();
}
function pageBox() {
  _box.makeEmpty(); for (const lf of V.leaves) { lf.fm.geometry.computeBoundingBox(); _box.union(lf.fm.geometry.boundingBox.clone().applyMatrix4(lf.fm.matrixWorld)) }
  /* rings, boards and spine parts are part of the object a printer will look at */
  for (const g of V.bookParts()) { g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g); if (!b.isEmpty()) _box.union(b) }
  return _box.clone();
}
function fit(cam, dir, up, box, margin) {
  box.getCenter(_c); const pts = []; for (let i = 0; i < 8; i++)pts.push(new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
  let d = box.getSize(_v).length() * 1.4;
  for (let it = 0; it < 6; it++) {
    cam.position.copy(_c).addScaledVector(dir, d); cam.up.copy(up); cam.lookAt(_c); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    let m = 0; for (const p of pts) { const q = p.clone().project(cam); m = Math.max(m, Math.abs(q.x), Math.abs(q.y)) }
    d *= Math.max(.5, m * margin);
  }
  cam.position.copy(_c).addScaledVector(dir, d); cam.lookAt(_c); cam.updateMatrixWorld();
}
async function ensureHi(keys, px) {
  const b = V.BK, HR = V.HR;
  for (const k of keys) {
    if (!k || k === 'innerB' || k === 'innerF') continue;
    const e = HR.map.get(k); if (e && e.book === b.id && e.px >= px) { e.used = performance.now(); continue }
    const n = V.pdfPage(b, k); if (!n) continue;
    const doc = await V.bookDoc(b).catch(() => null); if (!doc) return;
    const pg = await doc.getPage(n), v1 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: Math.min(px, HR.max || 4096) / v1.height });
    const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    await pg.render({ canvasContext: x, viewport: vp }).promise;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = V.ANISO; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    const old = HR.map.get(k); HR.map.set(k, { t, px: c.height, book: b.id, used: performance.now() + 30000, bytes: c.width * c.height * 5.4 }); V.reapply(k); if (old) old.t.dispose();
  }
}
function midSpread() { const c = V.cur(); return c > 0 && c < V.L ? c : Math.max(1, Math.round(V.L / 2)) }
async function shoot(view, opt) {
  if (V.NOGL) throw new Error('이 기기에서는 3D(WebGL)를 쓸 수 없어 3D 이미지를 만들 수 없습니다');
  const { renderer, scene, camera, bookG, orbit } = V, L = V.L, c0 = V.cur();
  const long = opt.res, portrait = view.id === 'front' || view.id === 'back';
  let w, h;
  if (view.id === 'user') { const a = innerWidth / innerHeight; w = a >= 1 ? long : Math.round(long * a); h = a >= 1 ? Math.round(long / a) : long }
  else if (portrait) { h = long; w = Math.round(long * .8) } else { w = long; h = Math.round(long / 1.5) }
  const c = view.state === 'closed' ? 0 : view.state === 'back' ? L : view.state === 'open' ? midSpread() : c0;
  /* the pages this view shows are re-drawn from the PDF first, so the print-resolution image is sharp */
  const keys = view.key === 'spread' ? (c === 0 ? ['cover'] : c === L ? ['back'] : [V.leaves[c - 1].b, V.leaves[c].f]) : view.key;
  await ensureHi(keys, long >= 3072 ? 4096 : 3072);
  /* ---- synchronous section: snap, frame, render, read back, restore (no frame is shown in between) ---- */
  const save = { pos: camera.position.clone(), q: camera.quaternion.clone(), up: camera.up.clone(), aspect: camera.aspect, pr: renderer.getPixelRatio(), bg: scene.background && scene.background.clone ? scene.background.clone() : scene.background, sel: V.selMesh && V.selMesh.material.emissiveIntensity, tgt: orbit.target.clone(), ao: V.aoMesh.position.x };
  try {
    if (c !== c0) snap(c);
    V.aoMesh.position.x = V.bookG.position.x;
    if (V.selMesh) V.selMesh.material.emissiveIntensity = 0;
    if (opt.bg === 'white') scene.background = new THREE.Color(0xffffff);
    else if (!scene.background) scene.background = new THREE.Color(V.uiPair().bg);
    renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    bookG.updateMatrixWorld(true);
    const box = pageBox(), ctr = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    const D = (x, y, z) => new THREE.Vector3(x, y, z).normalize(), UP = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(0, 0, -1);
    if (view.id === 'front' || view.id === 'back') fit(camera, D(0, 1, .02), N, box, 1.08);
    else if (view.id === 'spine') fit(camera, D(-1, .42, .12), UP, box, 1.12);
    else if (view.id === 'side') fit(camera, D(1, .42, .12), UP, box, 1.12);
    else if (view.id === 'oblique') fit(camera, D(Math.sin(-.62) * Math.cos(.62), Math.sin(.62), Math.cos(-.62) * Math.cos(.62)), UP, box, 1.1);
    else if (view.id === 'spread') fit(camera, D(0, Math.cos(.24), Math.sin(.24)), N, box, 1.06);
    else if (view.id === 'binding') {
      const gx = V.bookG.position.x, dbox = new THREE.Box3(new THREE.Vector3(gx - V.W * .42, 0, box.max.z - V.H * .5), new THREE.Vector3(gx + V.W * .42, sz.y + .05, box.max.z));
      fit(camera, D(.38, .52, .76), UP, dbox, 1.0);
    }
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    return { url, w, h };
  } finally {
    if (c !== c0) snap(c0);
    V.aoMesh.position.x = save.ao;
    if (V.selMesh && save.sel != null) V.selMesh.material.emissiveIntensity = save.sel;
    scene.background = save.bg;
    camera.position.copy(save.pos); camera.quaternion.copy(save.q); camera.up.copy(save.up); orbit.target.copy(save.tgt);
    renderer.setPixelRatio(save.pr); renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    V.frameGoal(); renderer.render(scene, camera);
  }
}
const dataToBlob = async u => (await fetch(u)).blob();

/* ---------- finishing position references: the user's mask laid over the page, clearly marked ---------- */
function pageKeys() { const b = V.BK, ks = [['cover', '앞표지'], ['back', '뒤표지']]; if (V.leaves[0] && V.leaves[0].b === 'innerF') ks.push(['flap', '책날개']); for (let k = b.first; k <= b.last; k++)ks.push([String(k).padStart(2, '0'), `${k}쪽`]); return ks }
const loadImg = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('이미지를 읽지 못했습니다')); im.src = src });
async function finishRef(f, accent) {
  const file = MASKS.get(f.id); if (!file || !/^image\//.test(file.type) || !f.page) return null;
  const b = V.BK, page = await loadImg(V.U(b, 'h', f.page)), url = URL.createObjectURL(file);
  try {
    const mask = await loadImg(url), W = page.naturalWidth, H = page.naturalHeight;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.drawImage(page, 0, 0, W, H); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, 0, W, H);
    const m = document.createElement('canvas'); m.width = W; m.height = H; const mx = m.getContext('2d'); mx.drawImage(mask, 0, 0, W, H);
    const d = mx.getImageData(0, 0, W, H), a = d.data; let opaque = false; for (let i = 3; i < a.length; i += 4 * 97) if (a[i] < 250) { opaque = true; break }
    const [r, g, bl] = [1, 3, 5].map(i => parseInt(accent.slice(i, i + 2), 16));
    for (let i = 0; i < a.length; i += 4) { const cov = opaque ? a[i + 3] / 255 : (1 - (a[i] * .299 + a[i + 1] * .587 + a[i + 2] * .114) / 255); a[i] = r; a[i + 1] = g; a[i + 2] = bl; a[i + 3] = Math.round(cov * 190) }
    mx.putImageData(d, 0, 0); x.drawImage(m, 0, 0);
    const fs = Math.round(W * .028); x.font = `700 ${fs}px "Pretendard Variable",sans-serif`; x.fillStyle = accent;
    x.fillText(`${f.type || '후가공'} — 위치 참고 (인쇄용 아님)`, fs, fs * 1.6);
    return await new Promise(ok => c.toBlob(ok, 'image/png'));
  } finally { URL.revokeObjectURL(url) }
}

/* ---------- spec sheet PDF ---------- */
function hexRgb(PDFLib, h) { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); return PDFLib.rgb(r, g, b) }
const clean = s => String(s ?? '').replace(/\t/g, '    ').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').replace(/[\u{1F000}-\u{1FFFF}]/gu, '');
function wrap(str, font, size, maxW) {
  const out = [];
  for (const para of clean(str).split(/\r?\n/)) {
    let line = '';
    for (const tok of para.split(/(\s+)/)) {
      if (!tok) continue; const t = line + tok;
      if (font.widthOfTextAtSize(t, size) <= maxW) { line = t; continue }
      if (line.trim()) out.push(line.trimEnd()); line = tok.trimStart();
      while (line && font.widthOfTextAtSize(line, size) > maxW) { let k = line.length; while (k > 1 && font.widthOfTextAtSize(line.slice(0, k), size) > maxW) k--; out.push(line.slice(0, k)); line = line.slice(k) }
    }
    out.push(line.trimEnd());
  }
  return out;
}
function rowsFor(F) {
  const b = V.BK, bc = V.BC, cp = V.catC(V.PAP.c), ip = V.catI(V.PAP.i), sp = spineInfo(F), U = null;
  const val = (v, why) => (v === '' || v == null) ? { unset: true, v: why || '미설정' } : { v };
  const sel = v => v ? { v } : { unset: true, v: '미설정' };
  const R = {};
  R.info = [['프로젝트명', val(S.project)], ['디자이너', val(S.designer)], ['제작자', val(S.maker)], ['인쇄물 종류', sel(S.printType)]];
  const trim = F.trimW ? { v: `${sizeName(F.trimW, F.trimH)} · ${fmtMM(F.trimW)} × ${fmtMM(F.trimH)} mm${F.pdf && F.pdf.trimSet ? ' (PDF TrimBox 기준)' : ' (PDF 페이지 크기 기준 · TrimBox 없음)'}` } : { unset: true, v: '확인 불가 (원본 PDF 없음)' };
  R.size = [['실제 재단 판형', trim], ['가로 × 세로', F.trimW ? { v: `${fmtMM(F.trimW)} mm × ${fmtMM(F.trimH)} mm` } : { unset: true, v: '확인 불가' }],
  ['내지 페이지 수', { v: `${F.pages}쪽 (표지 제외)` }], ['내지 장수', { v: `${F.sheets}장` }]];
  if (F.hasFlap) R.size.push(['책날개', F.flapW ? { v: `있음 · 폭 ${fmtMM(F.flapW)} mm (PDF 기준)` } : { v: '있음 · 폭 확인 불가' }]);
  if (F.pdf && F.pdf.bleed != null) R.size.push(['도련', { v: F.pdf.bleed > 0 ? `${fmtMM(F.pdf.bleed)} mm (MediaBox − TrimBox, 첫 내지 기준)` : '없음 (0 mm) — PDF에 도련이 포함되어 있지 않습니다. 도련이 필요한지 업체와 확인' }]);
  else if (F.pdf) R.size.push(['도련', { unset: true, v: 'PDF에 TrimBox가 없어 확인 불가 — 원본 파일에서 확인' }]);
  R.thick = [
    ['예상 책등 너비', sp.none ? { v: sp.none } : { v: `약 ${fmtMM(sp.est)} mm · 계산값 (${sp.why})` }],
    ['확정 책등 너비', S.spineConfirmed !== '' && isFinite(parseFloat(S.spineConfirmed)) ? { v: `${fmtMM(parseFloat(S.spineConfirmed))} mm · 사용자 확정` } : { unset: true, v: '미확정 — 인쇄·제본 업체 확인 후 확정' }],
    ['완성 전체 두께', { v: `약 ${fmtMM(sp.total)} mm · 계산값 (${sp.totalWhy})` }],
  ];
  R.bind = [['제본 방식', { v: `${bc.name} (${bc.en})` }],
  ['표지 종이', { v: `${cp.name} · ${cp.g} g/m²` }], ['표지 종이 두께', S.coverMM !== '' && isFinite(parseFloat(S.coverMM)) ? { v: `${parseFloat(S.coverMM)} mm · 사용자 입력` } : { unset: true, v: '미설정' }],
  ['내지 종이', { v: `${ip.name} · ${ip.g} g/m²` }], ['내지 종이 두께', { v: `${ip.mm} mm (시뮬레이터 종이 목록 값 · 실제 지종으로 확인)` }]];
  R.print = [['인쇄 방식', sel(S.printMethod)], ['표지 색도', sel(S.colorCover)], ['내지 색도', sel(S.colorInner)], ['별색', val(S.spot)]];
  if (S.finishing.length) S.finishing.forEach((f, i) => { const mk = MASKS.get(f.id); R.print.push([`후가공 ${i + 1}`, { v: `${f.type || '종류 미설정'}${f.page ? ` · ${(pageKeys().find(p => p[0] === f.page) || [, f.page])[1]}` : ''}${f.where ? ` · ${f.where}` : ''}${mk ? ` · 마스크 파일: ${mk.name}` : f.maskName ? ` · 마스크 파일: ${f.maskName} (다시 첨부 필요)` : ''}` }]) });
  else R.print.push(['후가공', { unset: true, v: '미설정' }]);
  R.print.push(['접지 방식', sel(S.folding)]);
  R.files = [];
  if (F.pdf) {
    R.files.push(['원본 PDF', { v: `${F.pdf.name} · ${(F.pdf.size / 1048576).toFixed(2)} MB · PDF ${F.pdf.version || ''} · ${F.pdf.count || '?'}쪽` }]);
    R.files.push(['SHA-256', { v: F.pdf.sha, mono: true }]);
    if (F.pdf.sizes && F.pdf.sizes.length > 1) R.files.push(['페이지 크기', { v: F.pdf.sizes.map(([k, n]) => `${k} mm × ${n}쪽`).join(' · ') }]);
    R.files.push(['별색 (자동 감지)', F.pdf.spots && F.pdf.spots.length ? { v: F.pdf.spots.join(', ') + ' — 원본에서 확인' } : { unset: true, v: '감지되지 않음 — 원본 파일에서 확인' }]);
    R.files.push(['출력 의도(OutputIntent)', { v: F.pdf.outputIntent ? '포함됨' : '없음 — 색상 프로파일은 원본·업체와 확인' }]);
    if (F.pdf.err) R.files.push(['주의', { v: F.pdf.err }]);
  } else R.files.push(['원본 PDF', { unset: true, v: '없음 — 이 시안에는 원본 PDF가 저장되어 있지 않습니다' }]);
  return R;
}
async function buildSpec(F, opt = {}) {
  const { PDFLib, fontkit, fr, fb } = await libs(), { PDFDocument, rgb } = PDFLib;
  const doc = await PDFDocument.create(); doc.registerFontkit(fontkit);
  const R = await doc.embedFont(fr, { subset: false }), B = await doc.embedFont(fb, { subset: false });
  const title = `${clean(S.project || V.BK.tag)} — 제작 사양서`;
  doc.setTitle(title); doc.setAuthor(clean(S.designer || '')); doc.setCreator('AGA DOLLS VIRTUAL BOOK LAB'); doc.setProducer('AGA DOLLS VIRTUAL BOOK LAB (pdf-lib)'); doc.setLanguage('ko-KR'); doc.setSubject('인쇄·제본 업체 전달용 제작 사양서 (참고 문서)');
  const accentHex = S.doc.accent === 'black' ? '#1C1C1C' : (V.uiPair().fg || '#1C1C1C');
  const AC = hexRgb(PDFLib, accentHex), INK = rgb(.11, .11, .12), SUB = rgb(.40, .40, .43), LINE = rgb(.80, .80, .82), FAINT = rgb(.955, .955, .96);
  let [PW, PH] = S.doc.size === 'A3' ? [841.89, 1190.55] : [595.28, 841.89]; if (S.doc.orient === 'landscape') [PW, PH] = [PH, PW];
  const M = mm2pt(Math.max(5, Math.min(40, +S.doc.margin || 15))), CW = PW - 2 * M, FOOT = 26, HEAD = 22, big = S.doc.size === 'A3' ? 1.18 : 1;
  const z = v => v * big;
  let page, y; const pages = [];
  const newPage = () => { page = doc.addPage([PW, PH]); pages.push(page); y = PH - M - (pages.length > 1 ? HEAD : 0) };
  const ensure = h => { if (y - h < M + FOOT) newPage() };
  const T = (s, x, yy, f, sz, col) => page.drawText(clean(s), { x, y: yy, size: sz, font: f, color: col || INK });
  newPage();
  /* title block */
  T('AGA DOLLS · VIRTUAL BOOK LAB', M, y - z(8), B, z(7.5), AC);
  const eyR = '제작 사양서 · Production Specification', eyW = R.widthOfTextAtSize(eyR, z(7.5)); T(eyR, PW - M - eyW, y - z(8), R, z(7.5), SUB);
  y -= z(16);
  for (const ln of wrap(S.project || V.BK.tag, B, z(22), CW)) { y -= z(26); T(ln, M, y, B, z(22)) }
  y -= z(16);
  const bc = V.BC, meta = [`작성 ${today()}`, F.trimW ? `${sizeName(F.trimW, F.trimH)} ${fmtMM(F.trimW)}×${fmtMM(F.trimH)} mm` : null, `${F.pages}쪽`, bc.name, S.designer ? `디자인 ${S.designer}` : null].filter(Boolean).join('   ·   ');
  for (const ln of wrap(meta, R, z(9), CW)) { T(ln, M, y, R, z(9), SUB); y -= z(13) }
  y -= z(4); page.drawRectangle({ x: M, y, width: CW, height: 1.4, color: AC }); y -= z(18);
  /* sections */
  const RW = Math.min(mm2pt(44), CW * .3), VX = M + RW + 10, VW = CW - RW - 10;
  const showUnset = S.doc.unset !== 'hide';
  let no = 0;
  const sec = (name, rows) => {
    rows = rows.filter(([, v]) => showUnset || !v.unset); if (!rows.length) return;
    no++; ensure(z(54));
    const n = String(no).padStart(2, '0');
    T(n, M, y - z(11), B, z(9), AC); T(name, M + z(22), y - z(11), B, z(11.5)); y -= z(19);
    page.drawRectangle({ x: M, y, width: CW, height: .6, color: INK }); y -= z(4);
    for (const [k, v] of rows) {
      const f = v.mono ? R : R, sz = v.mono ? z(8) : z(9.5), lines = wrap(v.v, f, sz, VW), h = Math.max(z(18), lines.length * sz * 1.45 + z(9));
      ensure(h);
      T(k, M, y - z(12), R, z(8.5), SUB);
      lines.forEach((ln, i) => T(ln, VX, y - z(12) - i * sz * 1.45, v.unset ? R : f, sz, v.unset ? SUB : INK));
      y -= h; page.drawRectangle({ x: M, y: y + 2, width: CW, height: .35, color: LINE });
    }
    y -= z(16);
  };
  const para = (name, text) => {
    if (!text && !showUnset) return; no++; ensure(z(54));
    T(String(no).padStart(2, '0'), M, y - z(11), B, z(9), AC); T(name, M + z(22), y - z(11), B, z(11.5)); y -= z(19);
    page.drawRectangle({ x: M, y, width: CW, height: .6, color: INK }); y -= z(14);
    const lines = text ? wrap(text, R, z(9.5), CW) : ['미설정']; for (const ln of lines) { ensure(z(15)); T(ln, M, y - z(2), R, z(9.5), text ? INK : SUB); y -= z(14) } y -= z(14);
  };
  const Rr = rowsFor(F), sx = S.doc.sec;
  if (sx.info) sec('기본 정보', Rr.info);
  if (sx.size) sec('판형 · 분량', Rr.size);
  if (sx.thick) sec('책등 · 두께', Rr.thick);
  if (sx.bind) sec('제본 · 종이', Rr.bind);
  if (sx.print) sec('인쇄 · 후가공 · 접지', Rr.print);
  if (sx.notes) { para('제작 관련 특이사항', S.notes); para('별도 요청사항', S.requests) }
  if (sx.order && F.edits.length) sec('웹에서 바꾼 페이지 순서 (원본 PDF에는 반영되지 않음)', F.edits.slice(0, 80).map(([k, src]) => [`${k}쪽`, src ? { v: `원본 PDF ${src}쪽` } : { v: '웹에서 넣은 쪽 (원본 PDF에 없음)' }]));
  if (sx.files) sec('원본 인쇄 파일', Rr.files);
  /* 3D images */
  const imgs = opt.images || [];
  if (sx.images && imgs.length) {
    no++; { const cols0 = Math.max(1, Math.min(3, +S.doc.cols || 2)), cw0 = (CW - 12 * (cols0 - 1)) / cols0; ensure(z(31) + Math.min(cw0 * .72, (PH - 2 * M - FOOT - HEAD) * .55) + z(20)) }
    T(String(no).padStart(2, '0'), M, y - z(11), B, z(9), AC); T('3D 참고 이미지 — 제작 의도 전달용, 인쇄 원고 아님', M + z(22), y - z(11), B, z(11.5)); y -= z(19);
    page.drawRectangle({ x: M, y, width: CW, height: .6, color: INK }); y -= z(12);
    const cols = Math.max(1, Math.min(3, +S.doc.cols || 2)), gap = 12, cw = (CW - gap * (cols - 1)) / cols, capH = z(14);
    let col = 0, rowH = 0;
    for (const im of imgs) {
      const emb = await doc.embedJpg(im.jpg), ar = emb.height / emb.width; let w = cw, h = w * ar; const maxH = (PH - 2 * M - FOOT - HEAD) * .55; if (h > maxH) { h = maxH; w = h / ar }
      if (col === 0) { ensure(h + capH + 6) }
      const x = M + col * (cw + gap) + (cw - w) / 2;
      page.drawImage(emb, { x, y: y - h, width: w, height: h });
      page.drawRectangle({ x, y: y - h, width: w, height: h, borderColor: LINE, borderWidth: .4 });
      T(im.caption, M + col * (cw + gap), y - h - z(11), R, z(8), SUB);
      rowH = Math.max(rowH, h + capH + 6); col++;
      if (col === cols) { y -= rowH; col = 0; rowH = 0 }
    }
    if (col) y -= rowH; y -= z(10);
  }
  /* reference vs print data */
  if (sx.note) {
    const msg = ['이 문서와 3D 이미지는 제작 의도를 전달하기 위한 참고자료이며 실제 인쇄용 원고를 대체하지 않습니다.',
      '별색, 재단선, 도련, 인쇄 색상 프로파일, 후가공 마스크 등 실제 인쇄 데이터는 원본 파일로 따로 전달합니다.',
      '책등 두께, 종이 색, 형압·먹박 등의 표현은 실제 제작 환경에 따라 달라질 수 있으므로 최종 사양은 인쇄·제본 업체에서 확인해 주세요.'];
    const lines = msg.flatMap(m => wrap(m, R, z(8.5), CW - 24)), h = lines.length * z(12.5) + z(30);
    ensure(h);
    page.drawRectangle({ x: M, y: y - h, width: CW, height: h, color: FAINT, borderColor: LINE, borderWidth: .5 });
    T('참고자료와 인쇄 데이터의 구분', M + 12, y - z(16), B, z(9), AC);
    lines.forEach((ln, i) => T(ln, M + 12, y - z(32) - i * z(12.5), R, z(8.5)));
    y -= h + 10;
  }
  /* running header & footer */
  pages.forEach((p, i) => {
    page = p;
    if (i > 0) { T(clean(S.project || V.BK.tag), M, PH - M - 8, B, z(8), INK); const t = '제작 사양서'; T(t, PW - M - R.widthOfTextAtSize(t, z(8)), PH - M - 8, R, z(8), SUB); p.drawRectangle({ x: M, y: PH - M - 14, width: CW, height: .4, color: LINE }) }
    p.drawRectangle({ x: M, y: M + 14, width: CW, height: .4, color: LINE });
    T('AGA DOLLS VIRTUAL BOOK LAB · 참고 문서 — 최종 사양은 인쇄·제본 업체에서 확인', M, M + 2, R, z(7), SUB);
    const pn = `${i + 1} / ${pages.length}`; T(pn, PW - M - R.widthOfTextAtSize(pn, z(7.5)), M + 2, R, z(7.5), SUB);
  });
  return await doc.save();
}
async function jpgFor(shot, targetW) {
  const im = await loadImg(shot.url), s = Math.min(1, targetW / im.naturalWidth), c = document.createElement('canvas');
  c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
  const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)); return new Uint8Array(await b.arrayBuffer());
}
async function specImages() {
  const cols = Math.max(1, Math.min(3, +S.doc.cols || 2)), PWmm = (S.doc.size === 'A3' ? 297 : 210) * (S.doc.orient === 'landscape' ? 1.414 : 1), cellMM = (PWmm - 2 * S.doc.margin) / cols;
  const px = Math.round(cellMM / 25.4 * 300), out = [];
  for (const v of VIEWS) { const s = SHOTS.get(v.id); if (s && S.imgIn[v.id] !== 0) out.push({ caption: `${v.name} · 참고용 렌더링 · ${s.w}×${s.h}px 원본`, jpg: await jpgFor(s, px) }) }
  return out;
}

/* ---------- interactive book (one self-contained HTML file) ---------- */
const blobToData = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b) });
async function buildBook(F) {
  const b = V.BK, q = S.book.q === 'h' ? 'h' : 'p', imgs = {}, need = new Set();
  for (const lf of V.leaves) { need.add(lf.f); need.add(lf.b) }
  for (const k of need) {
    if (k === 'innerB' || !k) continue;
    if (k === 'innerF') { const t = V.innerFtex(); imgs[k] = t && t.image && t.image.toDataURL ? t.image.toDataURL('image/jpeg', .9) : null; continue }
    const res = await fetch(V.U(b, q, k)); imgs[k] = res.ok ? await blobToData(await res.blob()) : null;
  }
  const leaves = V.leaves.map(l => [l.f, l.b]), ip = V.catI(V.PAP.i), cp = V.catC(V.PAP.c), sp = spineInfo(F);
  const paper = '#' + ip.color.toString(16).padStart(6, '0'), ui = V.uiPair();
  const info = [['판형', F.trimW ? `${sizeName(F.trimW, F.trimH)} · ${fmtMM(F.trimW)} × ${fmtMM(F.trimH)} mm` : '확인 불가'], ['분량', `${F.pages}쪽 · ${F.sheets}장`], ['제본', `${V.BC.name}`], ['표지', `${cp.name} ${cp.g}g`], ['내지', `${ip.name} ${ip.g}g · ${ip.mm} mm`], ['책등', sp.none || `약 ${fmtMM(sp.est)} mm (계산값)${S.spineConfirmed ? ` · 확정 ${S.spineConfirmed} mm` : ''}`]];
  const DATA = JSON.stringify({ title: S.project || b.tag, leaves, imgs, paper, endpaper: V.endpaperColor || '#eef0f5', info: S.book.spec ? info : [], bg: ui.bg, fg: ui.fg });
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(S.project || b.tag)} — 감상용 인터랙티브 북</title>
<meta name="generator" content="AGA DOLLS VIRTUAL BOOK LAB">
<style>
:root{--bg:${ui.bg};--fg:${ui.fg}}*{box-sizing:border-box}html,body{margin:0;height:100%;background:var(--bg);color:var(--fg);font:14px/1.5 -apple-system,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif;overflow:hidden}
header{position:fixed;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 18px;border-bottom:1px solid color-mix(in srgb,var(--fg) 20%,var(--bg));font-size:13px}
header b{font-size:15px}header small{opacity:.8}
#st{position:fixed;inset:52px 0 64px 0;display:grid;place-items:center;perspective:2600px}
#bk{position:relative;transition:transform .5s cubic-bezier(.2,.7,.2,1);transform-style:preserve-3d}
.lf{position:absolute;top:0;left:50%;width:50%;height:100%;transform-origin:left center;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.3,.6,.2,1);cursor:pointer}
.fc{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:${paper};overflow:hidden}
.fc img{width:100%;height:100%;object-fit:fill;display:block;mix-blend-mode:multiply}
.fc.b{transform:rotateY(180deg)}
.fc::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.14),rgba(0,0,0,0) 7%)}
.fc.b::after{background:linear-gradient(270deg,rgba(0,0,0,.14),rgba(0,0,0,0) 7%)}
nav{position:fixed;left:0;right:0;bottom:0;display:flex;justify-content:center;align-items:center;gap:16px;padding:12px}
nav button{width:44px;height:44px;border:1px solid color-mix(in srgb,var(--fg) 45%,var(--bg));background:none;color:var(--fg);font-size:20px;cursor:pointer}
nav button:hover{background:var(--fg);color:var(--bg)}nav button:disabled{opacity:.3;cursor:default}
#pn{min-width:120px;text-align:center;font-variant-numeric:tabular-nums}
aside{position:fixed;right:16px;top:64px;width:250px;padding:12px 14px;border:1px solid color-mix(in srgb,var(--fg) 25%,var(--bg));background:var(--bg);font-size:12px}
aside dl{margin:0;display:grid;grid-template-columns:44px 1fr;gap:4px 8px}aside dt{opacity:.75}aside dd{margin:0}
aside p{margin:10px 0 0;opacity:.85;line-height:1.45}
@media(max-width:900px){aside{display:none}}
</style></head><body>
<header><div><b>${esc(S.project || b.tag)}</b> <small>감상 전용 · 인쇄 원고 아님</small></div><small>AGA DOLLS VIRTUAL BOOK LAB</small></header>
<div id="st"><div id="bk"></div></div>
<nav><button id="pv" aria-label="이전">‹</button><span id="pn"></span><button id="nx" aria-label="다음">›</button></nav>
<aside id="as"></aside>
<script>
const D=${DATA.replace(/</g, '\\u003c')};
const bk=document.getElementById('bk'),L=D.leaves.length;let c=0;
function face(k,cls){const d=document.createElement('div');d.className='fc '+cls;if(k==='innerB'||!D.imgs[k]){d.style.background=D.endpaper}else{const i=document.createElement('img');i.src=D.imgs[k];i.alt='';i.draggable=false;d.appendChild(i)}return d}
const els=D.leaves.map(([f,b],i)=>{const e=document.createElement('div');e.className='lf';e.appendChild(face(f,'f'));e.appendChild(face(b,'b'));e.onclick=()=>{i<c?go(c-1):go(c+1)};bk.appendChild(e);return e});
function size(){const W=innerWidth-(innerWidth>900?300:20),H=innerHeight-140,ph=Math.min(H,W/2/0.7048);bk.style.width=(ph*0.7048*2)+'px';bk.style.height=ph+'px'}
const nm=k=>k==='cover'?'앞표지':k==='back'?'뒤표지':k==='innerF'?'책날개':k==='innerB'?'뒤표지 안쪽':(+k)+'쪽';
function go(n){c=Math.max(0,Math.min(L,n));els.forEach((e,i)=>{const fl=i<c;/* a hair of depth per sheet keeps the stack in order inside one 3D scene */e.style.transform='rotateY('+(fl?-180:0)+'deg) translateZ('+(fl?-i*.6:(L-i)*.6)+'px)'});
 bk.style.transform='translateX('+(c===0?'-25%':c===L?'25%':'0')+')';
 document.getElementById('pn').textContent=c===0?'앞표지':c===L?'뒤표지':nm(D.leaves[c-1][1])+' · '+nm(D.leaves[c][0]);
 document.getElementById('pv').disabled=c===0;document.getElementById('nx').disabled=c===L}
document.getElementById('pv').onclick=()=>go(c-1);document.getElementById('nx').onclick=()=>go(c+1);
addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key===' ')go(c+1);if(e.key==='ArrowLeft')go(c-1)});
let sx=null;addEventListener('pointerdown',e=>sx=e.clientX);addEventListener('pointerup',e=>{if(sx==null)return;const d=e.clientX-sx;if(Math.abs(d)>40)go(c+(d<0?1:-1));sx=null});
const as=document.getElementById('as');if(D.info.length){as.innerHTML='<dl>'+D.info.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl><p>화면의 종이 색·두께·제본 표현은 참고용입니다. 최종 사양은 인쇄·제본 업체에서 확인해 주세요.</p>'}else as.remove();
addEventListener('resize',size);size();go(0);
</script></body></html>`;
}

/* ---------- ZIP package for the print shop ---------- */
function readme(F, list) {
  const L = [];
  L.push(`${S.project || V.BK.tag} — 인쇄소 전달 패키지`, `만든 날짜: ${today()} · AGA DOLLS VIRTUAL BOOK LAB`, '');
  L.push('[폴더 안내]');
  for (const [p, d] of list) L.push(`${p}  —  ${d}`);
  L.push('', '[실제 인쇄 데이터와 참고자료의 구분]',
    '- 인쇄에 쓰는 파일은 01_PRINT_ORIGINAL_PDF 폴더의 원본 PDF와 04_FINISHING/masks_original 폴더의 후가공 마스크 원본뿐입니다.',
    '- 별색, 재단선, 도련, 인쇄 색상 프로파일, 후가공 마스크는 위 원본 파일 기준으로 확인해 주세요.',
    '- 03 폴더의 3D 이미지, 04_FINISHING/position_reference 이미지, 05 폴더의 인터랙티브 북은 제작 의도를 전달하는 참고자료이며 인쇄 원고가 아닙니다.',
    '- 책등 두께, 종이 색, 형압·먹박 표현은 실제 제작 환경에 따라 달라질 수 있습니다. 최종 사양은 인쇄·제본 업체에서 확인해 주세요.');
  if (F.pdf) L.push('', '[원본 PDF 무결성]', `파일: ${F.pdf.name}`, `크기: ${F.pdf.size} bytes`, `SHA-256: ${F.pdf.sha}`, '이 파일은 웹사이트에서 변경·재압축하지 않고 받은 그대로(무압축 저장) 넣었습니다.');
  if (F.edits.length) L.push('', '[주의] 웹에서 페이지 순서를 바꾸었습니다. 원본 PDF에는 반영되어 있지 않습니다 — 사양서의 "웹에서 바꾼 페이지 순서"를 확인해 주세요.');
  return '﻿' + L.join('\r\n') + '\r\n';
}
async function buildZip(F, progress) {
  const { fflate } = await libs(), enc = s => new TextEncoder().encode(s), files = {}, root = safeName(S.project || V.BK.tag) + '_print_package/', list = [];
  progress('원본 PDF');
  if (F.pdf) { files[root + '01_PRINT_ORIGINAL_PDF/' + F.pdf.name] = [F.pdf.bytes, { level: 0 }]; files[root + '01_PRINT_ORIGINAL_PDF/SHA256.txt'] = enc(`${F.pdf.sha}  ${F.pdf.name}\n`); list.push(['01_PRINT_ORIGINAL_PDF/', '인쇄용 원본 PDF (변경 없음) + SHA-256']) }
  progress('제작 사양서');
  const imgs = await specImages();
  files[root + '02_SPEC_SHEET/' + safeName(S.project || V.BK.tag) + '_spec.pdf'] = [await buildSpec(F, { images: imgs }), { level: 0 }]; list.push(['02_SPEC_SHEET/', '제작 사양서 PDF']);
  if (S.pkg.imgs) { let n = 0; for (const v of VIEWS) { const s = SHOTS.get(v.id); if (!s) continue; n++; files[root + `03_3D_REFERENCE_not_for_print/${String(n).padStart(2, '0')}_${v.id}.png`] = [new Uint8Array(await s.blob.arrayBuffer()), { level: 0 }] } if (n) list.push(['03_3D_REFERENCE_not_for_print/', `3D 참고 이미지 ${n}장 (인쇄용 아님)`]) }
  const accent = S.doc.accent === 'black' ? '#1C1C1C' : V.uiPair().fg; let nm = 0, nr = 0;
  for (const f of S.finishing) {
    const file = MASKS.get(f.id); if (!file) continue;
    progress('후가공 자료'); nm++;
    files[root + '04_FINISHING/masks_original/' + file.name] = [new Uint8Array(await file.arrayBuffer()), { level: 0 }];
    const ref = await finishRef(f, accent).catch(() => null);
    if (ref) { nr++; files[root + `04_FINISHING/position_reference_not_for_print/${String(nr).padStart(2, '0')}_${FIN_SLUG[f.type] || 'finish'}_${f.page}.png`] = [new Uint8Array(await ref.arrayBuffer()), { level: 0 }] }
  }
  if (nm) list.push(['04_FINISHING/masks_original/', `후가공 마스크 원본 ${nm}개 (받은 그대로)`]);
  if (nr) list.push(['04_FINISHING/position_reference_not_for_print/', `후가공 위치 참고 이미지 ${nr}장 (인쇄용 아님)`]);
  if (S.pkg.book) { progress('인터랙티브 북'); files[root + '05_INTERACTIVE_BOOK/' + safeName(S.project || V.BK.tag) + '.html'] = enc(await buildBook(F)); list.push(['05_INTERACTIVE_BOOK/', '감상용 인터랙티브 북 (브라우저로 열기)']) }
  files[root + '00_README.txt'] = enc(readme(F, list));
  progress('압축');
  return fflate.zipSync(files, { level: 6 });
}

/* ---------- printing: the generated PDF, page by page, with nothing of the site around it ---------- */
async function printPdf(bytes) {
  const lib = await pdfjs(), d = await lib.getDocument({ data: bytes.slice(0) }).promise;
  const root = document.createElement('div'); root.id = 'printRoot';
  const first = await d.getPage(1), v1 = first.getViewport({ scale: 1 });
  const st = document.createElement('style'); st.id = 'printPage'; st.textContent = `@page{size:${pt2mm(v1.width).toFixed(1)}mm ${pt2mm(v1.height).toFixed(1)}mm;margin:0}`;
  for (let i = 1; i <= d.numPages; i++) {
    const p = await d.getPage(i), vp = p.getViewport({ scale: 200 / 72 }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    const im = new Image(); im.src = c.toDataURL('image/png'); im.alt = `${i}쪽`; root.appendChild(im);
  }
  document.head.appendChild(st); document.body.appendChild(root);
  await Promise.all([...root.images || root.querySelectorAll('img')].map(im => im.decode ? im.decode().catch(() => { }) : null));
  const done = () => { root.remove(); st.remove(); removeEventListener('afterprint', done) };
  addEventListener('afterprint', done); setTimeout(() => window.print(), 50);
}

/* ---------- studio UI ---------- */
let TAB = 'spec', building = false, prevTok = 0, prevT = 0, lastSpec = null;
const CSS = `
.xst{z-index:40}
.xst .ovh{gap:16px;flex-wrap:wrap}
.xtabs{display:flex;border:1px solid var(--edge);margin-left:auto}
.xtabs button{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;font-size:13px;font-weight:600;color:var(--fg);border-right:1px solid var(--edge)}
.xtabs button:last-child{border-right:0}.xtabs button[aria-selected=true]{background:var(--fg);color:var(--bg)}
.xtabs svg,.xbtn svg,.xm svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.xbody{display:grid;grid-template-columns:minmax(300px,380px) minmax(0,1fr);min-height:0;overflow:hidden}
.xform{overflow:auto;padding:8px 20px 120px;border-right:1px solid var(--line)}
.xview{overflow:auto;padding:24px;background:var(--soft);display:grid;align-content:start;justify-items:center;gap:16px}
.xform details{border-bottom:1px solid var(--line);padding:10px 0}
.xform summary{display:flex;align-items:baseline;gap:10px;cursor:pointer;list-style:none;font-size:14px;font-weight:700;padding:4px 0}
.xform summary::-webkit-details-marker{display:none}
.xform summary i{font-style:normal;font-size:11px;color:var(--sub);font-variant-numeric:tabular-nums}
.xform summary::after{content:"＋";margin-left:auto;font-weight:400;color:var(--sub)}.xform details[open] summary::after{content:"－"}
.xf{display:grid;gap:4px;margin:10px 0}
.xf>span{font-size:12px;font-weight:600}
.xf small{font-size:11px;color:var(--sub);line-height:1.4}
.xf input[type=text],.xf input[type=number],.xf select,.xf textarea{width:100%;min-height:34px;padding:6px 8px;border:1px solid var(--edge);border-radius:0;background:var(--bg);color:var(--fg);font:500 13px/1.4 var(--sans)}
.xf textarea{min-height:72px;resize:vertical}
.xrow{display:flex;gap:6px;flex-wrap:wrap}
.xchip{display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:0 10px;border:1px solid var(--edge);font-size:12px;font-weight:600;cursor:pointer;user-select:none}
.xchip:hover{border-color:var(--fg)}
.xchip input{position:absolute;opacity:0;pointer-events:none}
.xchip:has(input:checked){background:var(--fg);color:var(--bg);border-color:var(--fg)}
.xchip:has(input:focus-visible){outline:2px solid var(--fg);outline-offset:2px}
.xchip:has(input:disabled){opacity:.4;cursor:not-allowed}
.xest{display:flex;justify-content:space-between;gap:8px;padding:8px 10px;border:1px dashed var(--edge);font-size:12px}
.xest b{font-size:14px}
.xfin{display:grid;gap:6px;padding:10px;border:1px solid var(--line);margin:8px 0}
.xfin .xrow{align-items:center}
.xfin select,.xfin input[type=text]{flex:1;min-width:0;min-height:32px;padding:4px 8px;border:1px solid var(--edge);border-radius:0;background:var(--bg);color:var(--fg);font:500 13px/1.4 var(--sans)}
.xbtn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:38px;padding:0 14px;border:1px solid var(--fg);font-size:13px;font-weight:600;color:var(--fg);background:var(--bg)}
.xbtn:hover:not(:disabled){background:var(--fg);color:var(--bg)}
.xbtn.pri{background:var(--fg);color:var(--bg)}.xbtn.pri:hover:not(:disabled){opacity:.88}
.xbtn:disabled{opacity:.4;cursor:not-allowed}
.xbtn.sm{min-height:30px;padding:0 10px;font-size:12px}
.xfoot{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:10px;padding:12px 20px;border-top:1px solid var(--fg);background:var(--bg)}
.xfoot .st{margin-right:auto;font-size:12px;color:var(--sub)}
.xfoot .st.err{color:var(--fg);font-weight:600}
.xpages canvas{display:block;max-width:100%;height:auto;background:#fff;outline:1px solid var(--line);margin:0 auto 16px}
.xgal{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;width:100%}
.xcard{display:grid;gap:6px;padding:10px;border:1px solid var(--line);background:var(--bg)}
.xcard .ph{position:relative;aspect-ratio:3/2;display:grid;place-items:center;background:var(--soft);font-size:12px;color:var(--sub);overflow:hidden}
.xcard img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#fff}
.xcard b{font-size:13px}.xcard small{font-size:11px;color:var(--sub)}
.xcard .xrow{justify-content:space-between;align-items:center}
.xtree{width:100%;max-width:760px;font:500 12px/1.7 ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--bg);border:1px solid var(--line);padding:14px 16px;white-space:pre-wrap}
.xnote{width:100%;max-width:760px;display:flex;gap:10px;padding:12px 14px;border:1px solid var(--edge);background:var(--bg);font-size:12px;line-height:1.55}
.xnote svg{flex:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6}
.xframe{width:100%;height:min(70vh,720px);border:1px solid var(--line);background:#fff}
.xm{position:fixed;z-index:62;width:320px;padding:6px;background:var(--bg);border:1px solid var(--fg)}
.xm[hidden]{display:none}
.xm button{display:grid;grid-template-columns:24px 1fr;align-items:start;gap:10px;width:100%;padding:9px 10px;text-align:left;border:1px solid transparent}
.xm button:hover,.xm button:focus-visible{border-color:var(--fg)}
.xm b{display:block;font-size:13px;font-weight:650}.xm small{display:block;font-size:11px;color:var(--sub);line-height:1.4}
.xm hr{border:0;border-top:1px solid var(--line);margin:4px 6px}
@media(max-width:820px){.xbody{grid-template-columns:1fr;overflow:auto}.xform{overflow:visible;border-right:0;padding-bottom:20px}.xview{overflow:visible;padding-bottom:120px}.xtabs{margin-left:0;width:100%}.xtabs button{flex:1;justify-content:center;padding:0 6px}.xtabs button span{display:none}.xtabs button[aria-selected=true] span{display:inline;white-space:nowrap;font-size:12px}}
#printRoot{display:none}
@media print{
  html,body{height:auto!important;overflow:visible!important;background:#fff!important}
  body>*:not(#printRoot){display:none!important}
  #printRoot{display:block!important}
  #printRoot img{display:block;width:100%;height:auto;page-break-after:always;break-after:page}
  #printRoot img:last-child{page-break-after:auto;break-after:auto}
}`;
function ensureDom() {
  if ($('ovExport')) return;
  const st = document.createElement('style'); st.id = 'xcss'; st.textContent = CSS; document.head.appendChild(st);
  const ov = document.createElement('div'); ov.className = 'ov xst'; ov.id = 'ovExport'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', '내보내기');
  ov.innerHTML = `<div class="ovh"><div><h2>내보내기</h2><p id="xSub"></p></div>
    <div class="xtabs" role="tablist" aria-label="내보내기 종류">
      <button role="tab" data-xt="spec">${I.doc}<span>제작 사양서</span></button><button role="tab" data-xt="img">${I.img}<span>3D 이미지</span></button><button role="tab" data-xt="book">${I.book}<span>인터랙티브 북</span></button><button role="tab" data-xt="pkg">${I.zip}<span>전달 패키지</span></button>
    </div><button class="x" data-close aria-label="닫기" title="닫기 (Esc)">${I.x}</button></div>
    <div class="xbody"><form class="xform" id="xForm" autocomplete="off" onsubmit="return false"></form><div class="xview" id="xView"></div></div>
    <div class="xfoot" id="xFoot"></div>`;
  ov.style.position = 'fixed'; document.body.appendChild(ov);
  ov.addEventListener('click', onClick); ov.addEventListener('input', onInput); ov.addEventListener('change', onChange);
}
const opt = (list, v, empty = '미설정') => `<option value="">${empty}</option>` + list.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
const chk = (name, on, label, extra = '') => `<label class="xchip"><input type="checkbox" data-k="${name}" ${on ? 'checked' : ''} ${extra}>${label}</label>`;
const rad = (name, val, cur, label) => `<label class="xchip"><input type="radio" name="${name}" data-k="${name}" value="${val}" ${String(cur) === String(val) ? 'checked' : ''}>${label}</label>`;
const fld = (label, inner, help) => /xchip|xrow|xbtn/.test(inner) ? `<div class="xf" role="group" aria-label="${esc(label)}"><span>${label}</span>${inner}${help ? `<small>${help}</small>` : ''}</div>` : `<label class="xf"><span>${label}</span>${inner}${help ? `<small>${help}</small>` : ''}</label>`;
const txt = (k, v, ph = '') => `<input type="text" data-k="${k}" value="${esc(v)}" placeholder="${esc(ph)}">`;
function formSpec(F) {
  const sp = F ? spineInfo(F) : null, D = S.doc, sx = D.sec;
  const fins = S.finishing.map((f, i) => `<div class="xfin" data-fin="${f.id}"><div class="xrow"><select data-fk="type" aria-label="후가공 ${i + 1} 종류">${opt(FIN_TYPES, f.type, '종류 선택')}</select><button type="button" class="xbtn sm" data-act="finDel" aria-label="후가공 ${i + 1} 삭제">${I.x}</button></div>
     <div class="xrow"><select data-fk="page" aria-label="적용 면">${`<option value="">적용 면 선택</option>` + pageKeys().map(([k, n]) => `<option value="${k}" ${k === f.page ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
     <input type="text" data-fk="where" value="${esc(f.where || '')}" placeholder="위치·크기 메모 (예: 제목 글자, 상단 40mm)">
     <div class="xrow"><label class="xbtn sm">${I.plus}${MASKS.get(f.id) ? esc(MASKS.get(f.id).name) : f.maskName ? esc(f.maskName) + ' · 다시 첨부' : '마스크 파일 첨부'}<input type="file" data-fk="mask" hidden accept=".pdf,.ai,.eps,.svg,.png,.jpg,.jpeg,.tif,.tiff,.psd"></label></div></div>`).join('');
  return `<details open><summary><i>01</i>프로젝트</summary>
    ${fld('프로젝트명', txt('project', S.project))}${fld('디자이너', txt('designer', S.designer, '이름'))}${fld('제작자', txt('maker', S.maker, '출판사·스튜디오·담당자'))}
    ${fld('인쇄물 종류', `<select data-k="printType">${opt(PRINT_TYPES, S.printType)}</select>`)}</details>
  <details open><summary><i>02</i>책등 · 두께</summary>
    <div class="xest"><span>예상 책등 너비 <small>(계산값)</small></span><b>${sp ? (sp.none ? '없음' : '약 ' + fmtMM(sp.est) + ' mm') : '계산 중…'}</b></div><small style="font-size:11px;color:var(--sub)">${sp ? esc(sp.none || sp.why) : ''}</small>
    ${fld('표지 종이 두께 (mm)', `<input type="number" step="0.01" min="0" max="5" data-k="coverMM" value="${esc(S.coverMM)}" placeholder="미설정">`, '입력하면 예상 책등·전체 두께에 포함됩니다.')}
    ${fld('확정 책등 너비 (mm)', `<input type="number" step="0.1" min="0" max="200" data-k="spineConfirmed" value="${esc(S.spineConfirmed)}" placeholder="미확정">`, '인쇄소와 확정한 값만 적어 주세요. 사양서에 예상값과 따로 표시됩니다.')}</details>
  <details><summary><i>03</i>인쇄</summary>
    ${fld('인쇄 방식', `<select data-k="printMethod">${opt(PRINT_METHODS, S.printMethod)}</select>`)}${fld('표지 색도', `<select data-k="colorCover">${opt(COLORS, S.colorCover)}</select>`)}${fld('내지 색도', `<select data-k="colorInner">${opt(COLORS, S.colorInner)}</select>`)}
    ${fld('별색', txt('spot', S.spot, '예: PANTONE 186 C (표지 제목)'))}</details>
  <details ${S.finishing.length ? 'open' : ''}><summary><i>04</i>후가공 · 접지</summary>
    ${fins}<button type="button" class="xbtn sm" data-act="finAdd">${I.plus}후가공 추가</button>
    <small style="display:block;margin-top:6px;font-size:11px;color:var(--sub)">마스크 파일은 받은 그대로 패키지에 들어갑니다. 이미지 마스크(PNG·JPG)는 적용 면 위에 겹친 위치 참고 이미지도 만들어집니다. 3D 화면의 후가공 표현은 아직 지원하지 않습니다.</small>
    ${fld('접지 방식', `<select data-k="folding">${opt(FOLDS, S.folding)}</select>`)}</details>
  <details><summary><i>05</i>특이사항 · 요청사항</summary>
    ${fld('제작 관련 특이사항', `<textarea data-k="notes" placeholder="예: 표지 날개 접는 선 확인 필요">${esc(S.notes)}</textarea>`)}${fld('별도 요청사항', `<textarea data-k="requests" placeholder="예: 가제본 1부 먼저 요청">${esc(S.requests)}</textarea>`)}</details>
  <details open><summary><i>06</i>문서 형식</summary>
    ${fld('규격', `<div class="xrow">${rad('d.size', 'A4', D.size, 'A4')}${rad('d.size', 'A3', D.size, 'A3')}</div>`)}
    ${fld('방향', `<div class="xrow">${rad('d.orient', 'portrait', D.orient, '세로')}${rad('d.orient', 'landscape', D.orient, '가로')}</div>`)}
    ${fld('여백 (mm)', `<div class="xrow">${[10, 15, 20].map(m => rad('d.margin', m, D.margin, m + ' mm')).join('')}<input type="number" min="5" max="40" step="1" data-k="d.margin" value="${D.margin}" style="width:84px" aria-label="여백 직접 입력 (mm)"></div>`)}
    ${fld('미설정 항목', `<div class="xrow">${rad('d.unset', 'show', D.unset, '미설정으로 표시')}${rad('d.unset', 'hide', D.unset, '출력에서 빼기')}</div>`)}
    ${fld('강조색', `<div class="xrow">${rad('d.accent', 'theme', D.accent, '현재 테마')}${rad('d.accent', 'black', D.accent, '검정')}</div>`)}
    ${fld('출력할 정보', `<div class="xrow">${[['info', '기본 정보'], ['size', '판형·분량'], ['thick', '책등·두께'], ['bind', '제본·종이'], ['print', '인쇄·후가공'], ['notes', '특이·요청'], ['order', '페이지 순서'], ['files', '원본 파일'], ['images', '3D 이미지'], ['note', '참고자료 안내']].map(([k, n]) => chk('d.sec.' + k, sx[k], n)).join('')}</div>`)}
    ${fld('3D 이미지 배치', `<div class="xrow">${[1, 2, 3].map(n => rad('d.cols', n, D.cols, n + '열')).join('')}</div>`)}
    ${fld('사양서에 넣을 3D 이미지', SHOTS.size ? `<div class="xrow">${VIEWS.filter(v => SHOTS.has(v.id)).map(v => chk('imgIn.' + v.id, S.imgIn[v.id] !== 0, v.name)).join('')}</div>` : `<button type="button" class="xbtn sm" data-xt="img">${I.img}3D 이미지 먼저 만들기</button>`)}
  </details>`;
}
function formImg() {
  const I2 = S.img;
  return `<details open><summary><i>01</i>시점</summary><div class="xrow" style="margin:8px 0">${VIEWS.map(v => chk('img.views.' + v.id, I2.views[v.id], v.name, V.NOGL ? 'disabled' : '')).join('')}
    <label class="xchip" title="3D 화면의 후가공 표현이 아직 없어 만들 수 없습니다"><input type="checkbox" disabled>후가공 상세 · 미지원</label></div>
    <small style="font-size:11px;color:var(--sub)">‘내가 맞춘 구도’는 지금 화면의 시점과 펼친 쪽을 그대로 씁니다. 후가공 위치는 사양서 탭에서 마스크를 첨부하면 2D 위치 참고 이미지로 만들어집니다.</small></details>
  <details open><summary><i>02</i>해상도 · 배경</summary>
    ${fld('긴 변', `<div class="xrow">${[2048, 3072, 4096].map(n => rad('img.res', n, I2.res, n + ' px')).join('')}</div>`, '보이는 페이지는 만들기 전에 PDF에서 4096px로 다시 그려 흐려지지 않게 합니다.')}
    ${fld('배경', `<div class="xrow">${rad('img.bg', 'white', I2.bg, '흰색 (인쇄용)')}${rad('img.bg', 'scene', I2.bg, '현재 3D 배경')}</div>`)}</details>`;
}
function formBook() {
  return `<details open><summary><i>01</i>인터랙티브 북</summary>
    ${fld('페이지 화질', `<div class="xrow">${rad('book.q', 'p', S.book.q, '표준 · 1500px')}${rad('book.q', 'h', S.book.q, '고화질 · 2600px')}</div>`, '모든 페이지가 파일 하나에 들어갑니다. 고화질은 용량이 약 2배입니다.')}
    ${fld('함께 보여 줄 정보', `<div class="xrow">${chk('book.spec', S.book.spec, '사양 요약')}</div>`)}
    <small style="display:block;font-size:11px;color:var(--sub)">인터넷 연결 없이 브라우저로 열립니다. 감상 전용이며 인쇄 원고가 아닙니다.</small></details>`;
}
function formPkg(F) {
  const n = VIEWS.filter(v => SHOTS.has(v.id)).length, m = S.finishing.filter(f => MASKS.get(f.id)).length;
  return `<details open><summary><i>01</i>담을 자료</summary>
    <div class="xf"><span>원본 인쇄용 PDF</span><small>${F && F.pdf ? `${esc(F.pdf.name)} · ${(F.pdf.size / 1048576).toFixed(2)} MB — 받은 그대로, 압축 없이` : '이 시안에는 원본 PDF가 없습니다'}</small></div>
    <div class="xf"><span>제작 사양서 PDF</span><small>사양서 탭의 현재 설정으로 만듭니다.</small></div>
    <div class="xf"><span>3D 참고 이미지</span><div class="xrow">${chk('pkg.imgs', S.pkg.imgs, `넣기 · ${n}장`, n ? '' : 'disabled')}${n ? '' : `<button type="button" class="xbtn sm" data-xt="img">${I.img}만들기</button>`}</div></div>
    <div class="xf"><span>후가공 마스크 · 위치 참고 이미지</span><small>${m ? `마스크 ${m}개 첨부됨` : '첨부된 마스크 없음 — 사양서 탭 04에서 첨부'}</small></div>
    <div class="xf"><span>감상용 인터랙티브 북</span><div class="xrow">${chk('pkg.book', S.pkg.book, '넣기')}</div></div></details>`;
}
function tree(F) {
  const root = safeName(S.project || V.BK.tag) + '_print_package/', n = VIEWS.filter(v => SHOTS.has(v.id)), m = S.finishing.filter(f => MASKS.get(f.id));
  const L = [root, '├─ 00_README.txt                         폴더 안내 · 참고자료 구분 · 원본 SHA-256'];
  L.push(F && F.pdf ? `├─ 01_PRINT_ORIGINAL_PDF/\n│   ├─ ${F.pdf.name}\n│   └─ SHA256.txt` : '├─ (원본 PDF 없음)');
  L.push(`├─ 02_SPEC_SHEET/${safeName(S.project || V.BK.tag)}_spec.pdf`);
  if (S.pkg.imgs && n.length) L.push(`├─ 03_3D_REFERENCE_not_for_print/   ${n.length}장 PNG`);
  if (m.length) L.push(`├─ 04_FINISHING/\n│   ├─ masks_original/                ${m.map(f => MASKS.get(f.id).name).join(', ')}\n│   └─ position_reference_not_for_print/`);
  if (S.pkg.book) L.push(`└─ 05_INTERACTIVE_BOOK/${safeName(S.project || V.BK.tag)}.html`);
  return L.join('\n');
}
function foot() {
  const F = {
    spec: `<span class="st" id="xSt"></span><button type="button" class="xbtn" data-act="print">${I.print}인쇄</button><button type="button" class="xbtn pri" data-act="specDl">${I.dl}PDF 내려받기</button>`,
    img: `<span class="st" id="xSt"></span><button type="button" class="xbtn" data-act="imgZip" ${SHOTS.size ? '' : 'disabled'}>${I.zip}PNG 모두 받기</button><button type="button" class="xbtn pri" data-act="shoot" ${V.NOGL ? 'disabled' : ''}>${I.img}이미지 만들기</button>`,
    book: `<span class="st" id="xSt"></span><button type="button" class="xbtn" data-act="bookPrev">미리 보기</button><button type="button" class="xbtn pri" data-act="bookDl">${I.dl}HTML 내려받기</button>`,
    pkg: `<span class="st" id="xSt"></span><button type="button" class="xbtn pri" data-act="zip">${I.dl}ZIP 내려받기</button>`,
  };
  $('xFoot').innerHTML = F[TAB];
}
function status(t, err) { const s = $('xSt'); if (s) { s.textContent = t || ''; s.classList.toggle('err', !!err) } }
async function draw() {
  document.querySelectorAll('[data-xt]').forEach(b => b.matches('.xtabs button') && b.setAttribute('aria-selected', b.dataset.xt === TAB));
  $('xSub').textContent = `${V.BK.tag} · 인쇄·제본 업체 전달과 공유를 위한 자료`;
  const F = FCACHE && FCACHE.id === V.BK.id ? FCACHE : null;
  if (!F) facts().then(() => { if (TAB === 'spec') refreshEst(); if (TAB === 'pkg') draw() }).catch(e => { console.error(e); status('원본 PDF를 읽지 못했습니다: ' + e.message, true) });
  const form = $('xForm'), view = $('xView'), keepScroll = form.scrollTop, wasOpen = form.dataset.tab === TAB ? [...form.querySelectorAll('details')].map(d => d.open) : null;
  if (TAB === 'spec') { form.innerHTML = formSpec(F); view.innerHTML = `<div class="xpages" id="xPages"></div>`; foot(); preview() }
  if (TAB === 'img') { form.innerHTML = formImg(); foot(); gallery(); if (V.NOGL) status('이 기기에서는 3D(WebGL)를 쓸 수 없어 이미지를 만들 수 없습니다', true) }
  if (TAB === 'book') { form.innerHTML = formBook(); view.innerHTML = `<div class="xnote">${I.book}<span>‘미리 보기’를 누르면 내보낼 HTML을 여기서 바로 열어 봅니다. 파일 하나로 저장되어 인쇄소에 메일로 보내거나 USB로 전달할 수 있습니다.</span></div>`; foot() }
  if (TAB === 'pkg') { form.innerHTML = formPkg(F); view.innerHTML = `<div class="xtree">${esc(tree(F))}</div><div class="xnote">${I.warn}<span>원본 인쇄용 PDF와 후가공 마스크 원본만 인쇄 데이터입니다. 3D 이미지·위치 참고 이미지·인터랙티브 북은 제작 의도를 전하는 참고자료이며, 폴더 이름과 README에도 그렇게 적힙니다. 책등 두께·종이 색·형압·먹박 표현은 실제 제작 환경에 따라 달라질 수 있습니다.</span></div>`; foot() }
  form.dataset.tab = TAB;
  if (wasOpen) form.querySelectorAll('details').forEach((d, i) => { if (wasOpen[i] != null) d.open = wasOpen[i] });
  form.scrollTop = keepScroll;
}
function gallery() {
  $('xView').innerHTML = `<div class="xgal">${VIEWS.map(v => { const s = SHOTS.get(v.id); return `<div class="xcard"><div class="ph">${s ? `<img src="${s.url}" alt="${v.name} 3D 이미지">` : '아직 만들지 않음'}</div><div class="xrow"><b>${v.name}</b>${s ? `<button type="button" class="xbtn sm" data-act="png" data-v="${v.id}" aria-label="${v.name} PNG 내려받기">${I.dl}PNG</button>` : ''}</div><small>${s ? `${s.w} × ${s.h}px · 참고용 렌더링` : S.img.views[v.id] ? '선택됨' : '선택 안 됨'}</small></div>` }).join('')}</div>`;
}
async function preview() {
  const tok = ++prevTok; clearTimeout(prevT);
  prevT = setTimeout(async () => {
    try {
      status('미리보기를 만드는 중…');
      const F = await facts(), bytes = await buildSpec(F, { images: S.doc.sec.images ? await specImages() : [] });
      if (tok !== prevTok) return; lastSpec = bytes;
      const lib = await pdfjs(), d = await lib.getDocument({ data: bytes.slice(0) }).promise, box = $('xPages'); if (!box || tok !== prevTok) return;
      const wrapW = Math.min(820, $('xView').clientWidth - 48), frag = document.createDocumentFragment();
      for (let i = 1; i <= d.numPages; i++) { const p = await d.getPage(i), v1 = p.getViewport({ scale: 1 }), sc = wrapW / v1.width * Math.min(2, devicePixelRatio || 1), vp = p.getViewport({ scale: sc }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; c.style.width = wrapW + 'px'; c.setAttribute('aria-label', `미리보기 ${i}쪽`); await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; frag.appendChild(c); if (tok !== prevTok) return }
      box.replaceChildren(frag);
      status(`${S.doc.size} ${S.doc.orient === 'portrait' ? '세로' : '가로'} · ${d.numPages}쪽 · ${(bytes.length / 1048576).toFixed(1)} MB`);
    } catch (e) { console.error(e); status('미리보기를 만들지 못했습니다: ' + e.message, true) }
  }, 350);
}
function setPath(path, v) { const ks = path.split('.'); let o = S; const map = { d: 'doc' }; ks[0] = map[ks[0]] || ks[0]; for (let i = 0; i < ks.length - 1; i++)o = o[ks[i]]; o[ks[ks.length - 1]] = v }
function onInput(e) {
  const el = e.target;
  if (el.dataset.k && (el.type === 'text' || el.tagName === 'TEXTAREA' || el.type === 'number')) { let v = el.value; if (el.dataset.k === 'd.margin') v = Math.max(5, Math.min(40, +v || 15)); setPath(el.dataset.k, v); saveSpec(); if (TAB === 'spec') { if (/coverMM/.test(el.dataset.k)) refreshEst(); preview() } }
  const fin = el.closest('[data-fin]'); if (fin && el.dataset.fk === 'where') { S.finishing.find(f => f.id === fin.dataset.fin).where = el.value; saveSpec(); preview() }
}
async function refreshEst() { const F = await facts(), sp = spineInfo(F), b = document.querySelector('.xest b'), s = document.querySelector('.xest + small'); if (b) b.textContent = sp.none ? '없음' : '약 ' + fmtMM(sp.est) + ' mm'; if (s) s.textContent = sp.none || sp.why }
function onChange(e) {
  const el = e.target, k = el.dataset.k;
  if (k && (el.type === 'checkbox')) { setPath(k, el.checked ? 1 : 0); saveSpec(); if (TAB === 'spec') preview(); if (TAB === 'img') gallery(); if (TAB === 'pkg') draw() }
  else if (k && el.type === 'radio') { let v = el.value; if (/^(d\.cols|d\.margin|img\.res)$/.test(k)) v = +v; setPath(k, v); saveSpec(); if (TAB === 'spec') { preview(); if (k === 'd.margin') { const n = document.querySelector('input[type=number][data-k="d.margin"]'); if (n) n.value = v } } }
  else if (k && el.tagName === 'SELECT') { setPath(k, el.value); saveSpec(); preview() }
  const fin = el.closest('[data-fin]');
  if (fin) {
    const f = S.finishing.find(x => x.id === fin.dataset.fin);
    if (el.dataset.fk === 'type' || el.dataset.fk === 'page') { f[el.dataset.fk] = el.value; saveSpec(); preview() }
    if (el.dataset.fk === 'mask' && el.files[0]) { MASKS.set(f.id, el.files[0]); f.maskName = el.files[0].name; saveSpec(); draw(); V.toast(`${el.files[0].name}을(를) 첨부했습니다 · 원본 그대로 패키지에 들어갑니다`) }
  }
}
function download(data, name, type) { const b = data instanceof Blob ? data : new Blob([data], { type }), u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000) }
async function busy(label, fn) {
  if (building) return; building = true; const btns = [...document.querySelectorAll('#xFoot .xbtn')]; btns.forEach(b => b.disabled = true); $('ovExport').setAttribute('aria-busy', 'true');
  try { await fn() } catch (e) { console.error(e); status(`${label} 실패: ${e.message}`, true); V.toast(`${label}에 실패했습니다`) }
  finally { const s = $('xSt'), msg = s && s.textContent, er = s && s.classList.contains('err'); building = false; $('ovExport').removeAttribute('aria-busy'); foot(); status(msg, er) }
}
async function onClick(e) {
  if (e.target.closest('[data-close]')) { V.closeAll(); return }
  const t = e.target.closest('[data-xt]'); if (t) { TAB = t.dataset.xt; draw(); return }
  const a = e.target.closest('[data-act]'); if (!a) return; const act = a.dataset.act;
  if (act === 'finAdd') { S.finishing.push({ id: 'f' + Date.now().toString(36), type: '', page: '', where: '' }); saveSpec(); draw(); return }
  if (act === 'finDel') { const id = a.closest('[data-fin]').dataset.fin; S.finishing = S.finishing.filter(f => f.id !== id); MASKS.delete(id); saveSpec(); draw(); return }
  if (act === 'specDl') return busy('사양서 PDF', async () => { status('사양서 PDF를 만드는 중…'); const F = await facts(), bytes = await buildSpec(F, { images: S.doc.sec.images ? await specImages() : [] }); download(bytes, `${safeName(S.project || V.BK.tag)}_spec.pdf`, 'application/pdf'); status(`내려받았습니다 · ${(bytes.length / 1048576).toFixed(1)} MB`) });
  if (act === 'print') return busy('인쇄', async () => { status('인쇄용 페이지를 준비하는 중…'); const F = await facts(), bytes = await buildSpec(F, { images: S.doc.sec.images ? await specImages() : [] }); await printPdf(bytes); status('시스템 인쇄 창을 열었습니다') });
  if (act === 'shoot') return busy('3D 이미지', async () => {
    const vs = VIEWS.filter(v => S.img.views[v.id]); if (!vs.length) { status('시점을 하나 이상 골라 주세요', true); return }
    for (let i = 0; i < vs.length; i++) {
      const v = vs[i]; status(`${v.name} 만드는 중… (${i + 1}/${vs.length})`);
      await new Promise(r => setTimeout(r, 30));
      const r = await shoot(v, S.img), blob = await dataToBlob(r.url); const old = SHOTS.get(v.id); if (old) URL.revokeObjectURL(old.url);
      SHOTS.set(v.id, { blob, url: URL.createObjectURL(blob), w: r.w, h: r.h }); gallery();
    }
    status(`${vs.length}장을 만들었습니다 · 사양서 탭에서 넣을 이미지를 고를 수 있습니다`);
  });
  if (act === 'png') { const v = a.dataset.v, s = SHOTS.get(v); if (s) download(s.blob, `${safeName(S.project || V.BK.tag)}_${v}.png`, 'image/png'); return }
  if (act === 'imgZip') return busy('PNG 묶음', async () => { const { fflate } = await libs(), f = {}; let n = 0; for (const v of VIEWS) { const s = SHOTS.get(v.id); if (s) f[`${String(++n).padStart(2, '0')}_${v.id}.png`] = [new Uint8Array(await s.blob.arrayBuffer()), { level: 0 }] } download(fflate.zipSync(f), `${safeName(S.project || V.BK.tag)}_3D_reference.zip`, 'application/zip'); status(`${n}장을 ZIP으로 내려받았습니다`) });
  if (act === 'bookPrev' || act === 'bookDl') return busy('인터랙티브 북', async () => {
    status('페이지를 모으는 중…'); const F = await facts(), html = await buildBook(F);
    if (act === 'bookDl') { download(html, `${safeName(S.project || V.BK.tag)}_interactive_book.html`, 'text/html'); status(`내려받았습니다 · ${(html.length / 1048576).toFixed(1)} MB`) }
    else { $('xView').innerHTML = `<iframe class="xframe" title="인터랙티브 북 미리 보기" sandbox="allow-scripts"></iframe>`; $('xView').querySelector('iframe').srcdoc = html; status(`미리 보기 · ${(html.length / 1048576).toFixed(1)} MB`) }
  });
  if (act === 'zip') return busy('패키지', async () => { const F = await facts(true), z = await buildZip(F, p => status(`${p} 담는 중…`)); download(z, `${safeName(S.project || V.BK.tag)}_print_package.zip`, 'application/zip'); status(`ZIP을 내려받았습니다 · ${(z.length / 1048576).toFixed(1)} MB`) });
}

/* ---------- entry points ---------- */
export async function openStudio(tab = 'spec', opts = {}) {
  if (!V.BK) { V.toast('먼저 책을 열어 주세요'); return }
  if (BKID !== V.BK.id) { loadSpec(); SHOTS.forEach(s => URL.revokeObjectURL(s.url)); SHOTS.clear(); MASKS.clear(); FCACHE = null }
  ensureDom(); TAB = tab; V.openOv('ovExport'); V.status = status;
  await draw();
  if (!LIBS) status('내보내기 도구와 글꼴을 불러오는 중…');
  try { await libs() } catch (e) { status(e.message, true) }
  if (opts.print) { await new Promise(r => setTimeout(r, 400)); document.querySelector('[data-act=print]').click() }
}
export function menu(btn) {
  let m = $('xMenu');
  if (!m) {
    if (!$('xcss')) { const st = document.createElement('style'); st.id = 'xcss'; st.textContent = CSS; document.head.appendChild(st) }
    m = document.createElement('div'); m.className = 'xm'; m.id = 'xMenu'; m.setAttribute('role', 'menu'); m.hidden = true;
    m.innerHTML = [['spec', I.doc, '제작 사양서', '인쇄소에 전달할 PDF · 미리보기 · A4/A3'], ['img', I.img, '3D 참고 이미지', '표지·책등·펼침면 등 고해상도 PNG'], ['book', I.book, '인터랙티브 북', '브라우저로 여는 감상용 HTML 한 파일'], ['pkg', I.zip, '인쇄소 전달 패키지', '원본 PDF + 사양서 + 참고자료 ZIP']].map(([t, ic, b, s]) => `<button role="menuitem" data-mt="${t}">${ic}<span><b>${b}</b><small>${s}</small></span></button>`).join('') + `<hr><button role="menuitem" data-mt="print">${I.print}<span><b>인쇄</b><small>사양서를 프린터로 바로 인쇄</small></span></button>`;
    document.body.appendChild(m);
    m.addEventListener('click', ev => { const b = ev.target.closest('[data-mt]'); if (!b) return; m.hidden = true; btn.setAttribute('aria-expanded', 'false'); const t = b.dataset.mt; t === 'print' ? openStudio('spec', { print: true }) : openStudio(t) });
    m.addEventListener('keydown', ev => { const it = [...m.querySelectorAll('[role=menuitem]')], i = it.indexOf(document.activeElement); if (ev.key === 'ArrowDown') { ev.preventDefault(); it[(i + 1) % it.length].focus() } if (ev.key === 'ArrowUp') { ev.preventDefault(); it[(i - 1 + it.length) % it.length].focus() } if (ev.key === 'Escape') { m.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus() } });
    document.addEventListener('click', ev => { if (!m.hidden && !ev.target.closest('#xMenu') && !ev.target.closest('#bExport')) { m.hidden = true; btn.setAttribute('aria-expanded', 'false') } });
  }
  const open = m.hidden; m.hidden = !open; btn.setAttribute('aria-expanded', open);
  if (open) { const r = btn.getBoundingClientRect(); m.style.top = (r.bottom + 8) + 'px'; m.style.left = Math.max(8, Math.min(innerWidth - 328, r.right - 320)) + 'px'; m.querySelector('[role=menuitem]').focus() }
}
export const _test = { facts, buildSpec, buildBook, buildZip, shoot, VIEWS, SHOTS, get S() { return S }, spineInfo, specImages };
