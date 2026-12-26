(function () {
  'use strict';
  var T = window.Typing, $ = function (id) { return document.getElementById(id); }, target = '', typed = '', t0 = 0, tick = null, MK = 'typing-misses', BK = 'typing-best', misses = load(MK, {}), best = load(BK, {});
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  T.LESSONS.forEach(function (l) { var o = document.createElement('option'); o.value = l.id; o.textContent = l.name; $('lesson').appendChild(o); });
  var keyEls = {};
  T.ROWS.concat([' ']).forEach(function (row) {
    var d = document.createElement('div');
    row.split('').forEach(function (c) { var s = document.createElement('span'); s.textContent = c === ' ' ? 'space' : c; s.className = 'f' + T.FINGER[c] + (c === ' ' ? ' space' : ''); keyEls[c] = s; d.appendChild(s); });
    $('kb').appendChild(d);
  });
  function heat() {
    Object.keys(keyEls).forEach(function (k) { var m = misses[k], el = keyEls[k]; el.style.boxShadow = m && m.misses ? 'inset 0 0 0 40px rgba(231,76,60,' + Math.min(0.75, m.misses / (m.hits + m.misses) * 2).toFixed(2) + ')' : ''; });
    var w = T.weakest(misses, 5); $('weak').textContent = w.length ? w.map(function (x) { return '"' + (x.key === ' ' ? 'space' : x.key) + '" ' + Math.round(x.rate * 100) + '% missed'; }).join(' · ') : 'No weak keys yet. Nice!';
    var b = best[$('lesson').value]; $('best').textContent = b ? 'Your best on this lesson: ' + b.wpm + ' WPM at ' + b.acc + '% accuracy.' : '';
  }
  function render() {
    var box = $('text'); box.textContent = '';
    for (var i = 0; i < target.length; i++) { var s = document.createElement('span'); s.textContent = target[i]; if (i < typed.length) s.className = typed[i] === target[i] ? 'ok' : 'no'; else if (i === typed.length) s.className = 'cur'; box.appendChild(s); }
    Object.keys(keyEls).forEach(function (k) { keyEls[k].classList.remove('next'); });
    var nx = target[typed.length]; if (nx !== undefined) { var el = keyEls[nx.toLowerCase()]; if (el) el.classList.add('next'); }
    var st = T.stats(target, typed, t0 ? Date.now() - t0 : 0); $('wpm').textContent = t0 ? st.wpm : 0; $('acc').textContent = st.accuracy + '%';
  }
  function fresh() { clearInterval(tick); target = T.generate($('lesson').value, +$('len').value); typed = ''; t0 = 0; $('time').textContent = '0s'; $('msg').textContent = 'Click the text and start typing. Rest your fingers on A S D F and J K L ;.'; render(); heat(); }
  function finish() {
    clearInterval(tick); var st = T.stats(target, typed, Date.now() - t0), id = $('lesson').value, b = best[id];
    var nb = !b || st.wpm > b.wpm; if (nb && st.accuracy >= 90) { best[id] = { wpm: st.wpm, acc: st.accuracy }; save(BK, best); }
    $('msg').textContent = 'Done! ' + st.wpm + ' WPM at ' + st.accuracy + '% accuracy' + (nb && st.accuracy >= 90 ? ', a new best.' : '.') + (st.accuracy < 90 ? ' Slow down a little: accuracy first, speed follows.' : '') + ' Press Enter for a new text.';
    heat();
  }
  function key(c) {
    if (typed.length >= target.length) { if (c === '\n') fresh(); return; }
    if (c === '\b') { typed = typed.slice(0, -1); render(); return; }
    if (c.length !== 1 || c === '\n') return;
    if (!t0) { t0 = Date.now(); tick = setInterval(function () { $('time').textContent = Math.floor((Date.now() - t0) / 1000) + 's'; render(); }, 500); }
    var exp = target[typed.length]; T.record(misses, exp, c === exp); save(MK, misses); typed += c; render();
    if (typed.length >= target.length) finish();
  }
  $('text').addEventListener('click', function () { $('trap').focus(); });
  $('text').addEventListener('keydown', function (e) { $('trap').focus(); handle(e); });
  $('trap').addEventListener('keydown', handle);
  function handle(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace') { key('\b'); e.preventDefault(); } else if (e.key === 'Enter') { key('\n'); e.preventDefault(); } else if (e.key.length === 1) { key(e.key); e.preventDefault(); }
  }
  $('trap').addEventListener('input', function () { var v = $('trap').value; $('trap').value = ''; for (var i = 0; i < v.length; i++) key(v[i]); });
  $('new').onclick = fresh; $('lesson').onchange = fresh; $('len').onchange = fresh;
  $('clear').onclick = function () { misses = {}; best = {}; save(MK, misses); save(BK, best); heat(); };
  fresh();
})();
