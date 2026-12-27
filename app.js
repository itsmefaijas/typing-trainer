(function () {
  'use strict';
  var T = window.Typing, $ = function (id) { return document.getElementById(id); }, target = '', typed = '', t0 = 0, tick = null, MK = 'typing-misses', BK = 'typing-best', misses = load(MK, {}), best = load(BK, {}), HK = 'typing-history', timedSec = 0, ac = null, ownText = '';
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
    var fb = $('fing'); fb.textContent = ''; T.fingers(misses).forEach(function (f) { var row = document.createElement('div'), lab = document.createElement('span'), bar = document.createElement('i'), v = document.createElement('b'); lab.textContent = f.name; bar.style.width = (f.accuracy || 0) + '%'; bar.className = 'f' + f.finger; v.textContent = f.accuracy == null ? '—' : f.accuracy + '%'; row.appendChild(lab); row.appendChild(bar); row.appendChild(v); fb.appendChild(row); });
    var hh = load(HK, []), box = $('chart'); box.textContent = ''; hh.slice(-20).forEach(function (x) { var c = document.createElement('i'), mx = Math.max.apply(null, hh.slice(-20).map(function (y) { return y.wpm; }).concat(20)); c.style.height = Math.max(4, x.wpm / mx * 100) + '%'; c.title = x.day + ': ' + x.wpm + ' WPM, ' + x.acc + '%'; box.appendChild(c); });
    if (hh.length) { var sum = T.addResult(hh.slice(0, -1), { wpm: hh[hh.length - 1].wpm, accuracy: hh[hh.length - 1].acc }, hh[hh.length - 1].day); $('streak').textContent = 'Average of your last 10 rounds: ' + sum.avg10 + ' WPM · practice streak: ' + sum.streak + (sum.streak === 1 ? ' day' : ' days') + '.'; } else $('streak').textContent = 'Finish a round to start your progress chart.';
    var b = best[$('lesson').value]; $('best').textContent = b ? 'Your best on this lesson: ' + b.wpm + ' WPM at ' + b.acc + '% accuracy.' : '';
  }
  function render() {
    var box = $('text'); box.textContent = '';
    for (var i = 0; i < target.length; i++) { var s = document.createElement('span'); s.textContent = target[i]; if (i < typed.length) s.className = typed[i] === target[i] ? 'ok' : 'no'; else if (i === typed.length) s.className = 'cur'; box.appendChild(s); }
    Object.keys(keyEls).forEach(function (k) { keyEls[k].classList.remove('next'); });
    var nx = target[typed.length]; if (nx !== undefined) { var el = keyEls[nx.toLowerCase()]; if (el) el.classList.add('next'); }
    var st = T.stats(target, typed, t0 ? Date.now() - t0 : 0); $('wpm').textContent = t0 ? st.wpm : 0; $('acc').textContent = st.accuracy + '%';
  }
  function fresh() { clearInterval(tick); var len = $('len').value, lid = $('lesson').value; timedSec = /^t/.test(len) ? +len.slice(1) : 0; $('after').hidden = true;
    target = ownText ? ownText : lid === 'weak' ? T.drill(T.weakest(misses, 6).map(function (x) { return x.key; }), timedSec ? 400 : +len, null) : timedSec ? T.endless(lid) : T.generate(lid, +len); typed = ''; t0 = 0; $('time').textContent = timedSec ? timedSec + 's' : '0s'; $('msg').textContent = lid === 'weak' && !ownText ? (T.weakest(misses, 6).length ? 'This text is built around your weakest keys: ' + T.weakest(misses, 6).map(function (x) { return x.key; }).join(' ') + '.' : 'Type a few lessons first so I can find your weak keys. Here is a home-row drill.') : 'Click the text and start typing. Rest your fingers on A S D F and J K L ;.'; render(); heat(); }
  function finish() {
    clearInterval(tick); var st = T.stats(target.slice(0, typed.length), typed, Date.now() - t0), id = ownText ? 'own' : $('lesson').value + (timedSec ? '-t' + timedSec : ''), b = best[id];
    var d = new Date(), day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); save(HK, T.addResult(load(HK, []), { wpm: st.wpm, accuracy: st.accuracy, lesson: id }, day).hist);
    var ww = T.wrongWords(target, typed); $('after').hidden = false; $('wrongW').textContent = ww.length ? 'Words with mistakes: ' + ww.slice(0, 15).map(function (x) { return x.word + ' (you typed ' + x.typed + ')'; }).join(', ') : 'No word had a mistake. 🎉';
    var nb = !b || st.wpm > b.wpm; if (nb && st.accuracy >= 90) { best[id] = { wpm: st.wpm, acc: st.accuracy }; save(BK, best); }
    $('msg').textContent = 'Done! ' + st.wpm + ' WPM at ' + st.accuracy + '% accuracy' + (nb && st.accuracy >= 90 ? ', a new best.' : '.') + (st.accuracy < 90 ? ' Slow down a little: accuracy first, speed follows.' : '') + ' Press Enter for a new text.';
    heat();
  }
  function key(c) {
    if (typed.length >= target.length) { if (c === '\n') fresh(); return; }
    if (c === '\b') { typed = typed.slice(0, -1); render(); return; }
    if (c.length !== 1 || c === '\n') return;
    if (!t0) { t0 = Date.now(); tick = setInterval(function () { var el = Math.floor((Date.now() - t0) / 1000); $('time').textContent = (timedSec ? Math.max(0, timedSec - el) : el) + 's'; render(); if (timedSec && el >= timedSec) finish(); }, 250); }
    var exp = target[typed.length]; T.record(misses, exp, c === exp); save(MK, misses); click(c === exp);
    if (c !== exp && $('stopErr').checked) { var el2 = $('text').children[typed.length]; if (el2) { el2.classList.add('shake'); setTimeout(function () { el2.classList.remove('shake'); }, 300); } return; }
    typed += c; render();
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
  function click(ok) { if (!$('click').checked) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = ok ? 1400 : 200; g.gain.value = 0.02; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.02); } catch (e) {} }
  // keep the current spot in view for long texts
  var _render = render; render = function () { _render(); var cur = $('text').querySelector('.cur'); if (cur && cur.scrollIntoView && target.length > 600) cur.scrollIntoView({ block: 'nearest' }); };
  $('hideKb').onchange = function () { $('kb').hidden = $('hideKb').checked; };
  $('useOwn').onclick = function () { var t = $('own').value.replace(/\s+/g, ' ').trim(); if (t.length < 5) return; ownText = t.slice(0, 2000); fresh(); window.scrollTo(0, 0); };
  $('new').onclick = fresh; $('lesson').onchange = function () { ownText = ''; fresh(); }; $('len').onchange = fresh;
  $('clear').onclick = function () { misses = {}; best = {}; save(MK, misses); save(BK, best); heat(); };
  fresh();
})();
