// DRAFT: topic -> quiz -> share -> results demo, plus scroll reveals.
(function () {
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var QUIZ = [
    { t: 'Photosynthesis, grade 7', q: ['Which gas do plants take in for photosynthesis?', 'Where in the cell does photosynthesis happen?', 'What does a plant make from light, water and CO₂?'], a: ['Carbon dioxide', 'The chloroplast', 'Glucose (sugar)'] },
    { t: 'Fractions, grade 4', q: ['Which is bigger: 3/4 or 2/3?', 'What is 1/2 + 1/4?', 'Which fraction equals 2/4?'], a: ['3/4', '3/4', '1/2'] },
    { t: 'The water cycle', q: ['What is it called when water vapour turns into liquid?', 'What powers the water cycle?', 'Rain, snow and hail are all forms of…'], a: ['Condensation', 'The Sun', 'Precipitation'] },
    { t: 'Causes of World War I', q: ['Whose assassination in 1914 sparked the war?', 'Which alliance included Germany and Austria-Hungary?', 'What does "militarism" mean?'], a: ['Archduke Franz Ferdinand', 'The Triple Alliance', 'Building up armed forces'] }
  ];
  var $ = function (id) { return document.getElementById(id); };
  var topic = $('bTopic'), input = topic && topic.parentNode, go = $('bGo'), qs = $('bQs'), share = $('bShare'), res = $('bRes'), joined = $('bJoined');
  var chips = document.querySelectorAll('#bChips button');
  var timers = [], run = 0, cur = 0, manual = false;
  var later = function (fn, ms) { timers.push(setTimeout(fn, ms)); };
  var clear = function () { timers.forEach(clearTimeout); timers = []; };

  // decorative QR-style pattern
  var qr = $('bQr');
  if (qr) {
    var cells = '', finder = function (x, y) { return '<rect x="' + x + '" y="' + y + '" width="7" height="7"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3"/>'; };
    for (var y = 0; y < 21; y++) for (var x = 0; x < 21; x++) {
      if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue;
      if (Math.random() < .5) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    qr.innerHTML = '<g fill="#000">' + cells + finder(0, 0) + finder(14, 0) + finder(0, 14) + '</g>';
  }

  function play(i) {
    if (!topic) return;
    clear(); run++; cur = i; var me = run, Q = QUIZ[i];
    chips.forEach(function (c) { c.classList.toggle('on', +c.dataset.i === i); });
    topic.textContent = ''; qs.innerHTML = ''; share.classList.remove('show'); res.classList.remove('show');
    go.className = 'b-go'; go.textContent = 'Write my quiz'; input.classList.add('focus'); go.parentNode.classList.remove('done');
    var k = 0, speed = still ? 0 : 55;
    (function type() {
      if (me !== run) return;
      topic.textContent = Q.t.slice(0, ++k);
      if (k < Q.t.length) later(type, speed); else later(write, 450);
    })();
    function write() {
      input.classList.remove('focus'); go.classList.add('press');
      later(function () {
        go.className = 'b-go busy'; go.textContent = 'Writing questions…';
        qs.innerHTML = '<li class="skel">.</li><li class="skel">.</li><li class="skel">.</li>';
      }, 180);
      later(function () {
        qs.innerHTML = '';
        Q.q.forEach(function (q, n) {
          later(function () {
            var li = document.createElement('li'); li.innerHTML = q + '<small>Answer: ' + Q.a[n] + '</small>'; qs.appendChild(li);
            later(function () { li.classList.add('ok'); }, 500);
          }, n * 380);
        });
        later(function () { go.className = 'b-go'; go.textContent = 'Checked ✓ Share with class'; }, 1500);
      }, 1500);
      later(function () {
        share.classList.add('show'); var n = 0;
        (function tick() { if (me !== run || n >= 27) return; joined.textContent = (++n) + ' students joined'; later(tick, 55); })();
      }, 3600);
      later(function () { go.parentNode.classList.add('done'); res.classList.add('show'); }, 5400);
      if (!manual) later(function () { play((cur + 1) % QUIZ.length); }, 9500);
    }
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { manual = true; play(+c.dataset.i); }); });
  play(0);

  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !still) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, sib = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.transitionDelay = Math.min(sib, 6) * 80 + 'ms'; el.classList.add('in'); io.unobserve(el);
      });
    }, { threshold: .15 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });
})();
