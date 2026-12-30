/* Resources page: search box and type filter.
   Hides cards that do not match, hides empty topics and announces the count. */
(function () {
  var input = document.getElementById('rs-q');
  var pills = document.querySelectorAll('.rs-type-pill');
  var cards = document.querySelectorAll('.rs-card');
  var groups = document.querySelectorAll('.rs-group');
  var status = document.getElementById('rs-status');
  var empty = document.getElementById('rs-empty');
  if (!input || !cards.length) return;
  var type = 'all';

  function apply() {
    var q = input.value.trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (c) {
      var okType = type === 'all' || c.dataset.type === type;
      var okText = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
      c.hidden = !(okType && okText);
      if (!c.hidden) shown++;
    });
    groups.forEach(function (g) {
      g.hidden = !g.querySelector('.rs-card:not([hidden])');
    });
    empty.hidden = shown !== 0;
    status.textContent = (q || type !== 'all')
      ? shown + (shown === 1 ? ' resource matches' : ' resources match')
      : 'Showing all ' + cards.length + ' resources';
  }

  input.addEventListener('input', apply);
  pills.forEach(function (p) {
    p.addEventListener('click', function () {
      type = p.dataset.type;
      pills.forEach(function (o) { o.setAttribute('aria-pressed', o === p ? 'true' : 'false'); });
      apply();
    });
  });
  apply();
})();
