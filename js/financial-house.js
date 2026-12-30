/* How we can help: the financial house.
   Each block opens a pop up with its description and a Learn More link.
   Uses the native <dialog>, so Escape closes it, focus stays inside
   while it is open and returns to the block afterwards. */
(function () {
  var house = document.querySelector('.fin-house');
  var dialog = document.getElementById('fh-dialog');
  if (!house || !dialog) return;

  var body = dialog.querySelector('.fh-dialog-body');
  var closeBtn = dialog.querySelector('.fh-close');
  var opener = null;

  function open(key, btn) {
    var tpl = document.getElementById('fh-' + key);
    if (!tpl) return;
    body.innerHTML = '';
    body.appendChild(tpl.content.cloneNode(true));
    var h = body.querySelector('h3');
    if (h) h.id = 'fh-dialog-title';
    opener = btn;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    var more = body.querySelector('.fh-more');
    if (more) more.focus();
  }

  function close() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  house.addEventListener('click', function (e) {
    var btn = e.target.closest('.fh-block');
    if (btn) open(btn.dataset.fh, btn);
  });

  closeBtn.addEventListener('click', close);

  /* A click on the dimmed backdrop closes it */
  dialog.addEventListener('click', function (e) {
    if (e.target !== dialog) return;
    var r = dialog.getBoundingClientRect();
    var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) close();
  });

  dialog.addEventListener('close', function () {
    if (opener) opener.focus();
  });

  /* Line the side labels and the steps up with their rows */
  var labelAsset = house.querySelector('.fh-label-asset');
  var labelRisk = house.querySelector('.fh-label-risk');
  var fhBody = house.querySelector('.fh-body');
  var steps = house.querySelector('.fh-steps');
  var q = function (c) { return house.querySelector(c); };
  var rows = {
    asset: [q('.fh-retire'), q('.fh-retire')],
    risk: [q('.fh-protect'), q('.fh-protect')],
    1: [q('.fh-emerg'), q('.fh-spend')],
    2: [q('.fh-protect'), q('.fh-protect')],
    3: [q('.fh-retire'), q('.fh-retire')],
    4: [q('.fh-nonreg'), q('.fh-nonreg')]
  };
  var wide = window.matchMedia('(min-width: 901px)');

  function placeLabels() {
    var b = fhBody.getBoundingClientRect().top;
    function set(el, pair) {
      var f = pair[0].getBoundingClientRect(), t = pair[1].getBoundingClientRect();
      el.style.marginTop = (f.top - b) + 'px';
      el.style.height = (t.bottom - f.top) + 'px';
    }
    set(labelAsset, rows.asset);
    set(labelRisk, rows.risk);

    if (!steps) return;
    if (!wide.matches) { steps.classList.remove('is-placed'); return; }
    steps.classList.add('is-placed');
    var s = steps.getBoundingClientRect().top;
    steps.querySelectorAll('.fh-step').forEach(function (li) {
      var pair = rows[li.dataset.step];
      var f = pair[0].getBoundingClientRect(), t = pair[1].getBoundingClientRect();
      li.style.top = (f.top - s) + 'px';
      li.style.height = (t.bottom - f.top) + 'px';
    });
  }

  placeLabels();
  window.addEventListener('resize', placeLabels);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeLabels);
})();
