(() => {
const scene = document.getElementById('scene'), rnd = (a, b) => a + Math.random() * (b - a);
for (let i = 0; i < (innerWidth < 760 ? 10 : 22); i++) {
  const p = new Image(); p.src = 'img/bunga.webp'; p.className = 'petal'; p.alt = '';
  Object.assign(p.style, { left: rnd(0, 115) + '%', width: rnd(9, 20) + 'px', animationDuration: rnd(11, 24) + 's', animationDelay: -rnd(0, 24) + 's' });
  scene.append(p);
}
let ac;
window.celebrate = right => {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    (right ? [660, 880, 1320] : [220, 180]).forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .11; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .25); });
  } catch {}
  if (!right) return;
  for (let i = 0; i < 24; i++) {
    const p = new Image(); p.src = 'img/bunga.webp'; p.className = 'burst';
    p.style.left = '50%'; p.style.top = '55%'; p.style.setProperty('--x', rnd(-40, 40) + 'vw'); p.style.setProperty('--y', rnd(-40, 30) + 'vh');
    document.body.append(p); setTimeout(() => p.remove(), 1100);
  }
};
})();
