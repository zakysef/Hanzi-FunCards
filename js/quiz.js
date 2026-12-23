(() => {
const $ = s => document.querySelector(s);
const T = ['Tulis Hanzi', 'Susun kalimat', 'Buat kalimat', 'Kalimat rumpang', 'Kata penggolong', 'Terjemahkan'];
let type = 0, words, pg, ok = 0, n = 0;
const json = async u => (await fetch(u)).json();
const pick = a => a[Math.random() * a.length | 0];
const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const clean = s => s.replace(/[^\u4e00-\u9fff0-9]/g, '');
const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const split = s => window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('zh', { granularity: 'word' }).segment(s)].filter(x => x.isWordLike).map(x => x.segment) : [...clean(s)];
window.startQuiz = async () => {
  let sel; try { sel = JSON.parse(localStorage.getItem('sel')); } catch {}
  const idx = await json('data/index.json');
  const babs = idx.map(x => x.bab).filter(b => !sel || !sel.length || sel.includes(b));
  words = (await Promise.all(babs.map(b => json(`data/bab-${String(b).padStart(2, '0')}.json`)))).flat();
  pg = await json('data/penggolong.json');
  $('#qTypes').replaceChildren(...T.map((t, k) => { const b = el('button', t, 'chip'); b.setAttribute('aria-pressed', k === type); b.onclick = () => { type = k; ok = n = 0; window.startQuiz(); }; return b; }));
  ask();
};
function ask() {
  const box = $('#qBox'); box.replaceChildren();
  const add = (...e) => box.append(...e);
  const w = pick(words), fb = el('div', '', 'note'), score = el('small', `Skor: ${ok}/${n}`);
  let done = false;
  fb.hidden = true;
  const show = (right, model) => {
    if (done) return; done = true;
    if (right !== null) { n++; if (right) ok++; }
    fb.hidden = false; fb.textContent = (right === null ? 'Periksa sendiri. Contoh jawaban: ' : right ? 'Benar. ' : 'Belum tepat. Jawaban acuan: ') + model;
    score.textContent = `Skor: ${ok}/${n}`;
  };
  const input = check => { const i = el('input', '', 'search'), b = el('button', 'Periksa', 'primary'); i.lang = 'zh-CN'; b.onclick = () => { if (i.value.trim()) check(clean(i.value)); }; i.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) b.click(); }; add(i, b); };
  const choices = (opts, answer, model) => { const r = el('div', '', 'qrow'); opts.forEach(o => { const b = el('button', o, 'chip'); b.onclick = () => show(o === answer, model); r.append(b); }); add(r); };
  if (type === 0) { add(el('p', `Tulis Hanzi untuk: ${w.a} (${w.p})`)); input(v => show(v === clean(w.h), w.h)); }
  if (type === 1) {
    const parts = split(w.ch), out = el('div', '', 'qrow'), pool = el('div', '', 'qrow');
    mix(parts).forEach(p => { const b = el('button', p, 'chip'); b.onclick = () => { (b.parentNode === pool ? out : pool).append(b); }; pool.append(b); });
    const c = el('button', 'Periksa', 'primary'); c.onclick = () => show(clean(out.textContent) === clean(w.ch), w.ch);
    add(el('p', `Susun menjadi: ${w.ca}`), out, pool, c);
  }
  if (type === 2) { add(el('p', `Buat satu kalimat dengan kata ${w.h} (${w.a}).`)); input(v => v.includes(clean(w.h)) && v.length > clean(w.h).length + 2 ? show(null, `${w.ch} (${w.ca})`) : show(false, `kalimat harus memuat ${w.h}. Contoh: ${w.ch}`)); }
  if (type === 3) {
    const list = words.filter(x => x.ch.includes(x.h)), q = pick(list);
    const others = mix([...new Set(list.map(x => x.h))].filter(h => h !== q.h && !q.ch.includes(h))).slice(0, 3);
    add(el('p', q.ch.replace(q.h, '____'), 'sent2'), el('p', q.ca)); choices(mix([q.h, ...others]), q.h, q.ch);
  }
  if (type === 4) {
    const c = pick(pg.filter(x => x.x.length && !['个', '些', '种'].includes(x.h))), noun = pick(c.x);
    const valid = pg.filter(x => x.x.some(y => y[0] === noun[0])).map(x => x.h);
    const others = mix(pg.filter(x => x.x.length && !valid.includes(x.h) && !['个', '些', '种'].includes(x.h)).map(x => x.h)).slice(0, 3);
    add(el('p', `一 ____ ${noun[0]}`, 'sent2'), el('p', `${noun[1]} · ${noun[2]}`)); choices(mix([c.h, ...others]), c.h, `一${c.h}${noun[0]}`);
  }
  if (type === 5) { add(el('p', `Terjemahkan: ${w.ca}`), el('small', `Gunakan kata ${w.h}. Susunan lain bisa saja benar.`)); input(v => show(v === clean(w.ch) ? true : null, w.ch)); }
  const next = el('button', 'Soal berikutnya', 'chip'); next.onclick = ask;
  add(fb, next, score);
}
})();
