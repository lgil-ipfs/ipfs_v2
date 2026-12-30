/* Investments page: each account card opens a pop up with its details.
   Uses the native <dialog>, so Escape closes it, focus stays inside
   while it is open and returns to the card afterwards. */
(function () {
  var grid = document.querySelector('.inv-accts');
  var dialog = document.getElementById('acct-dialog');
  if (!grid || !dialog) return;

  var body = dialog.querySelector('.acct-dialog-body');
  var closeBtn = dialog.querySelector('.acct-close');
  var opener = null;

  function open(key, btn) {
    var tpl = document.getElementById('acct-' + key);
    if (!tpl) return;
    body.innerHTML = '';
    body.appendChild(tpl.content.cloneNode(true));
    var h = body.querySelector('h3');
    if (h) h.id = 'acct-dialog-title';
    opener = btn;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    dialog.scrollTop = 0;
    var cta = body.querySelector('.acct-btn');
    if (cta) cta.focus();
  }

  function close() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  grid.addEventListener('click', function (e) {
    var btn = e.target.closest('.inv-acct');
    if (btn) open(btn.dataset.acct, btn);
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
})();
