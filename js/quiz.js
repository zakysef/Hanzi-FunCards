(() => {
const $ = s => document.querySelector(s);
const T = ['Jawab pertanyaan', 'Lengkapi dialog', 'Menyimak', 'Baca teks', 'Susun kalimat', 'Rumpang', 'Penggolong'];
// [soal, benar, salah, salah]
const QA = [['你的好朋友叫什么名字？','他叫王明。','他今年二十岁。','他是北京人。'],['你今天几点起床？','我六点半起床。','我今天星期一。','我起床很忙。'],['你怎么去学校？','我坐公共汽车去。','我去学校学习。','学校很大。'],['你喜欢喝什么？','我喜欢喝茶。','我喜欢看书。','我喝了两次。'],['你家有几口人？','我家有四口人。','我家在雅加达。','我家很漂亮。'],['周末你常常做什么？','我常常跟朋友打篮球。','周末是两天。','我昨天很累。'],['你汉语说得怎么样？','说得还不太流利。','我说汉语了。','汉语老师很好。'],['现在几点？','差一刻八点。','八块钱。','八号。']];
const DL = [['你叫什么名字？','我是麦克。','我是学生吗？','他叫麦克吗？'],['我们一起去图书馆，好吗？','好啊，什么时候去？','图书馆不是书。','我叫图书馆。'],['这件衣服多少钱？','一百二十块。','一百二十个人。','很好看的衣服。'],['你为什么没来上课？','因为我感冒了。','所以我来上课。','我明天上课吗？'],['喂，请问王老师在吗？','他不在，你是哪位？','我在打电话吗？','老师很忙碌吗？'],['谢谢你的帮助！','不客气。','没看见。','对不起。'],['你会打太极拳吗？','会一点儿。','太极拳很早。','我打电话了。']];
// [teks, [pernyataan, benar?]...]
const RD = [['我们学校有一个图书馆。图书馆很大，有很多书。我常常去那儿看书，有时候去查资料。',['图书馆很小。',0],['“我”常常去图书馆。',1],['“我”在图书馆只看书。',0]],['麦克每天早上六点起床，然后去公园打太极拳。八点他去上课，下午常常在宿舍做作业。',['麦克六点起床。',1],['他在宿舍打太极拳。',0],['他下午常常做作业。',1]],['今天是玛丽的生日。晚上朋友们在她的宿舍开晚会，送她一个大蛋糕。大家一起唱歌，玛丽很高兴。',['晚会在饭馆开。',0],['朋友们送她蛋糕。',1],['玛丽很高兴。',1]],['上个周末我跟同班同学去市场买衣服。那儿的衣服很漂亮，也不太贵。我买到一件红色的毛衣。',['“我”是一个人去的。',0],['市场的衣服很贵。',0],['“我”买了一件毛衣。',1]]];
let type = 0, book, pg, ok = 0, n = 0, streak = 0;
const json = async u => (await fetch(u)).json();
const pick = a => a[Math.random() * a.length | 0];
const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const clean = s => s.replace(/[^\u4e00-\u9fff0-9]/g, '');
const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
const WHO = '(我们|你们|他们|她们|我|你|他|她|爸爸|妈妈|哥哥|姐姐|弟弟|妹妹|老师)', WHEN = '((?:今天|明天|昨天|现在|每天|今年|明年|去年|周末|上个周末|上星期|下星期|星期[一二三四五六天]|早上|上午|中午|下午|晚上|[一二三四五六七八九十两]+点(?:半|一刻)?)+)';
const order = s => s.replace(new RegExp('^' + WHO + WHEN), '$2$1');
const split = s => window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('zh', { granularity: 'word' }).segment(s)].filter(x => x.isWordLike).map(x => x.segment) : [...clean(s)];
const say = t => { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; u.rate = .75; speechSynthesis.speak(u); };
window.startQuiz = async () => {
  let sel; try { sel = JSON.parse(localStorage.getItem('sel')); } catch {}
  const babs = (await json('data/index.json')).map(x => x.bab).filter(b => !sel || !sel.length || sel.includes(b));
  book = (await Promise.all(babs.map(b => json(`data/bab-${String(b).padStart(2, '0')}.json`)))).flat();
  pg = await json('data/penggolong.json');
  $('#qTypes').replaceChildren(...T.map((t, k) => { const b = el('button', t, 'chip'); b.setAttribute('aria-pressed', k === type); b.onclick = () => { $('#qTypes').hidden = true; $('#qBtn').setAttribute('aria-expanded', false); type = k; window.startQuiz(); }; return b; }));
  $('#qBtn').textContent = `${T[type]} ▾`;
  $('#qBtn').onclick = () => { const h = $('#qTypes').hidden; $('#qTypes').hidden = !h; $('#qBtn').setAttribute('aria-expanded', h); };
  ask();
};
function ask() {
  const box = $('#qBox'); box.replaceChildren();
  const add = (...e) => box.append(...e);
  const score = el('small', ''), fb = el('div', '', 'note'); fb.hidden = true;
  const tally = () => score.textContent = `★ ${ok} dari ${n} · beruntun ${streak}`;
  const mark = r => { window.celebrate(r); n++; if (r) { ok++; streak++; } else streak = 0; tally(); };
  const feedback = (r, m) => { fb.hidden = false; fb.classList.toggle('ok', r); fb.textContent = (r ? 'Benar. ' : 'Belum tepat. ') + m; };
  const choices = (opts, answer, model) => {
    const r = el('div', '', 'qrow'); let done = false;
    opts.forEach(o => { const b = el('button', o, 'chip'); b.onclick = () => { if (done) return; done = true; const right = o === answer; b.classList.add(right ? 'right' : 'wrong'); [...r.children].find(c => c.textContent === answer).classList.add('right'); mark(right); feedback(right, model); }; r.append(b); });
    add(r);
  };
  const listen = t => { const b = el('button', '▶ Putar audio', 'primary'); b.onclick = () => say(t); add(b); };
  const qa = (q, prefix) => { add(el('p', prefix + q[0], 'sent2')); choices(mix(q.slice(1)), q[1], `${q[0]} → ${q[1]}`); };
  if (type === 0) qa(pick(QA), '');
  if (type === 1) { qa(pick(DL), 'A: '); add(el('small', 'Pilih jawaban B.')); }
  if (type === 2) { const q = pick([...QA, ...DL]); add(el('p', 'Dengarkan, lalu pilih tanggapan yang tepat.')); listen(q[0]); choices(mix(q.slice(1)), q[1], `Audio: ${q[0]} → ${q[1]}`); }
  if (type === 3) {
    const [text, ...st] = pick(RD); add(el('p', text, 'sent2')); listen(text);
    st.forEach(([s, v]) => { add(el('p', s)); choices(['对 (benar)', '错 (salah)'], v ? '对 (benar)' : '错 (salah)', s); box.append(); });
  }
  if ((type === 4 || type === 5) && !book.length) add(el('p', 'Pilih minimal satu bab di Kosakata.'));
  else if (type === 4) {
    const w = pick(book), out = el('div', '', 'qrow line'), pool = el('div', '', 'qrow bank');
    if (window.Sortable) Sortable.create(out, { animation: 160 });
    mix(split(w.ch)).forEach(p => { const b = el('button', p, 'chip'); b.onclick = () => (b.parentNode === pool ? out : pool).append(b); pool.append(b); });
    const c = el('button', 'Periksa', 'primary'); c.onclick = () => { c.disabled = true; const r = order(clean(out.textContent)) === order(clean(w.ch)); mark(r); feedback(r, `Contoh susunan: ${w.ch}`); };
    add(el('p', w.ca), el('small', 'Ketuk kata untuk menyusun, geser untuk menukar urutan.'), out, pool, c);
  } else if (type === 5) {
    const list = book.filter(x => x.ch.includes(x.h)), q = pick(list);
    const others = mix([...new Set(list.map(x => x.h))].filter(h => !q.ch.includes(h))).slice(0, 3);
    add(el('p', q.ch.replace(q.h, '____'), 'sent2'), el('p', q.ca)); choices(mix([q.h, ...others]), q.h, q.ch);
  }
  if (type === 6) {
    const skip = ['个', '些', '种'], use = pg.filter(x => x.x.length && !skip.includes(x.h)), c = pick(use), noun = pick(c.x);
    const valid = pg.filter(x => x.x.some(y => y[0] === noun[0])).map(x => x.h);
    add(el('p', `一 ____ ${noun[0]}`, 'sent2'), el('p', `${noun[1]} · ${noun[2]}`)); choices(mix([c.h, ...mix(use.map(x => x.h).filter(h => !valid.includes(h))).slice(0, 3)]), c.h, `一${c.h}${noun[0]}`);
  }
  const next = el('button', 'Soal berikutnya →', 'chip'); next.onclick = ask; tally(); add(fb, next, score);
}
})();
