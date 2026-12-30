/* Homepage hero carousel.
   Auto-advances every 9 seconds (enough to read a sub heading),
   pauses on hover or keyboard focus, has a pause button, and does
   not auto-advance for people who ask for reduced motion. */
(function () {
  var root = document.getElementById('hero-carousel');
  if (!root) return;

  var slides = root.querySelectorAll('.hero-slide');
  var topics = root.querySelectorAll('.hero-topic');
  var pauseBtn = root.querySelector('.hero-pause');
  var DELAY = 9000;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  var current = 0;
  var userPaused = reduced.matches;
  var hovering = false;
  var focused = false;
  var timer = null;
  var started = 0;
  var remaining = DELAY;

  var bar = document.createElement('div');
  bar.className = 'hero-progress';
  bar.setAttribute('aria-hidden', 'true');
  root.appendChild(bar);

  function setSlide(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) {
      var on = n === current;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      s.inert = !on;
    });
    topics.forEach(function (t) {
      var on = Number(t.dataset.go) === current;
      t.classList.toggle('is-active', on);
      if (on) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
  }

  function running() { return !userPaused && !hovering && !focused; }

  function animateBar(ms) {
    bar.style.transition = 'none';
    bar.style.transform = 'scaleX(' + (1 - ms / DELAY) + ')';
    void bar.offsetWidth;
    if (reduced.matches) return;
    bar.style.transition = 'transform ' + ms + 'ms linear';
    bar.style.transform = 'scaleX(1)';
  }

  function freezeBar() {
    var w = bar.getBoundingClientRect().width / root.getBoundingClientRect().width;
    bar.style.transition = 'none';
    bar.style.transform = 'scaleX(' + w + ')';
  }

  function schedule() {
    clearTimeout(timer);
    if (!running()) return;
    started = Date.now();
    animateBar(remaining);
    timer = setTimeout(function () {
      setSlide(current + 1);
      remaining = DELAY;
      schedule();
    }, remaining);
  }

  function hold() {
    if (timer) {
      clearTimeout(timer);
      timer = null;
      remaining = Math.max(400, remaining - (Date.now() - started));
      freezeBar();
    }
  }

  function update() { if (running()) schedule(); else hold(); }

  function goTo(i) {
    setSlide(i);
    remaining = DELAY;
    clearTimeout(timer);
    timer = null;
    if (running()) schedule();
    else { bar.style.transition = 'none'; bar.style.transform = 'scaleX(0)'; }
  }

  function setPaused(p) {
    userPaused = p;
    pauseBtn.setAttribute('aria-pressed', p ? 'true' : 'false');
    pauseBtn.setAttribute('aria-label', p ? 'Play slides' : 'Pause slides');
    update();
  }

  topics.forEach(function (t) {
    t.addEventListener('click', function () { goTo(Number(t.dataset.go)); });
  });

  pauseBtn.addEventListener('click', function () { setPaused(!userPaused); });

  root.querySelectorAll('.wrap, .hero-topics').forEach(function (el) {
    el.addEventListener('mouseenter', function () { hovering = true; update(); });
    el.addEventListener('mouseleave', function () { hovering = false; update(); });
  });
  root.addEventListener('focusin', function (e) {
    var kb = true;
    try { kb = e.target.matches(':focus-visible'); } catch (err) {}
    focused = kb;
    update();
  });
  root.addEventListener('focusout', function (e) {
    if (!root.contains(e.relatedTarget)) { focused = false; update(); }
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) hold(); else update();
  });

  reduced.addEventListener && reduced.addEventListener('change', function (e) {
    if (e.matches) setPaused(true);
  });

  setSlide(0);
  setPaused(userPaused);
})();
