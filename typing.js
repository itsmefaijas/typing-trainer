/* Touch-typing lessons, scoring and key-miss tracking. Browser: window.Typing. Node: require('./typing.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Typing = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./'];
  var FINGER = {}; // 0 left pinky .. 3 left index, 4 right index .. 7 right pinky
  ROWS.forEach(function (row) { for (var i = 0; i < row.length; i++) FINGER[row[i]] = i < 4 ? i : i < 6 ? (i === 4 ? 3 : 4) : Math.min(7, i - 2); });
  FINGER[' '] = 8;
  var WORDS = ('the and for are but not you all any can her was one our out day get has him his how man new now old see two way who boy did its let put say she too use dad mom sea sun sky fish home desk lake fall glad flag hall salt add ask jak dash half gas lad sad flash shall ' +
    'with have this will your from they know want been good much some time very when come here just like long make many more only over such take than them well were write people water could first other right think three where after sound place great every under ' +
    'quiet tower power query proper pretty trip type quit route write equip ripe tire wiper rope pour your quote ' +
    'zinc box mix van cab can men next oxen calm buzz zone vibe exam cube civic').split(' ');
  var LESSONS = [
    { id: 'home', name: 'Home row', keys: 'asdfghjkl;' },
    { id: 'top', name: 'Home + top row', keys: 'asdfghjkl;qwertyuiop' },
    { id: 'bottom', name: 'Home + bottom row', keys: 'asdfghjkl;zxcvbnm,.' },
    { id: 'all', name: 'All letters', keys: 'abcdefghijklmnopqrstuvwxyz' },
    { id: 'num', name: 'Numbers', keys: '1234567890' },
    { id: 'sentences', name: 'Sentences', keys: null }
  ];
  var SENTENCES = ['The quick brown fox jumps over the lazy dog.', 'Practice a little every day and your speed will grow.', 'Keep your eyes on the screen, not on your hands.', 'Small steady steps beat a single rushed sprint.', 'Sail past the old fort as the sun sets over the sea.', 'Good typing starts with fingers resting on the home row.'];
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  /** practice text of about n words for a lesson */
  function generate(lessonId, n, r) {
    r = r || Math.random; var L = LESSONS.filter(function (l) { return l.id === lessonId; })[0] || LESSONS[0], out = [];
    if (!L.keys) { var s = ''; while (s.split(' ').length < n) s += (s ? ' ' : '') + pick(r, SENTENCES); return s; }
    if (L.id === 'num') { for (var k = 0; k < n; k++) out.push(String(Math.floor(r() * 9000) + (r() < 0.5 ? 10 : 1000))); return out.join(' '); }
    var set = L.keys.replace(/[;,.]/g, ''), pool = WORDS.filter(function (w) { return w && w.split('').every(function (c) { return set.indexOf(c) >= 0; }); });
    while (out.length < n) { if (pool.length >= 6 && r() < 0.7) out.push(pick(r, pool)); else { var len = 2 + Math.floor(r() * 4), w = ''; for (var j = 0; j < len; j++) w += pick(r, set.split('')); out.push(w); } }
    return out.join(' ');
  }
  /** compare typed text with target. WPM = (correct chars / 5) per minute */
  function stats(target, typed, ms) {
    var correct = 0, errors = 0;
    for (var i = 0; i < typed.length; i++) { if (typed[i] === target[i]) correct++; else errors++; }
    var min = Math.max(ms, 1) / 60000;
    return { correct: correct, errors: errors, accuracy: typed.length ? Math.round(correct * 1000 / typed.length) / 10 : 100, wpm: Math.round(correct / 5 / min), progress: target.length ? typed.length / target.length : 0, done: typed.length >= target.length };
  }
  /** add one keystroke result to a miss map {key:{hits,misses}} */
  function record(map, expected, ok) { var k = expected.toLowerCase(); map[k] = map[k] || { hits: 0, misses: 0 }; map[k][ok ? 'hits' : 'misses']++; return map; }
  /** keys sorted by miss rate (min 3 tries) */
  function weakest(map, n) { return Object.keys(map).filter(function (k) { return map[k].hits + map[k].misses >= 3 && map[k].misses; }).map(function (k) { var m = map[k]; return { key: k, rate: m.misses / (m.hits + m.misses) }; }).sort(function (a, b) { return b.rate - a.rate; }).slice(0, n || 5); }
  return { ROWS: ROWS, FINGER: FINGER, LESSONS: LESSONS, SENTENCES: SENTENCES, generate: generate, stats: stats, record: record, weakest: weakest };
});
