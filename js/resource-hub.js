/* Resource hub: topic tabs, cross-topic search and quick calculators. */
(function () {
  var hub = document.getElementById('rh-hub');
  if (!hub) return;

  /* ── Tabs ── */
  var tabs = [].slice.call(hub.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  document.documentElement.classList.add('rh-js');

  function select(i, focus, updateHash) {
    tabs.forEach(function (t, j) {
      var on = j === i;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      panels[j].hidden = !on;
    });
    if (focus) tabs[i].focus();
    if (updateHash && history.replaceState) history.replaceState(null, '', '#' + tabs[i].dataset.topic);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(i, false, true); });
    t.addEventListener('keydown', function (e) {
      var n = tabs.length, k = e.key, to = null;
      if (k === 'ArrowRight' || k === 'ArrowDown') to = (i + 1) % n;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') to = (i - 1 + n) % n;
      else if (k === 'Home') to = 0;
      else if (k === 'End') to = n - 1;
      if (to !== null) { e.preventDefault(); select(to, true, true); }
    });
  });
  function fromHash() {
    var id = location.hash.slice(1);
    var i = tabs.findIndex(function (t) { return t.dataset.topic === id; });
    if (i > -1) { select(i, false, false); return true; }
    return false;
  }
  if (!fromHash()) select(0, false, false);
  else document.getElementById('hub').scrollIntoView();
  window.addEventListener('hashchange', function () {
    if (fromHash()) document.getElementById('hub').scrollIntoView({ behavior: 'smooth' });
  });

  /* ── Search across every topic ── */
  var q = document.getElementById('rh-q');
  var clear = document.getElementById('rh-clear');
  var status = document.getElementById('rh-status');
  var results = document.getElementById('rh-results');
  var list = document.getElementById('rh-results-list');
  var none = document.getElementById('rh-none');
  var seen = {};
  var index = [].slice.call(hub.querySelectorAll('.rh-res')).filter(function (li) {
    var href = li.querySelector('a').getAttribute('href');
    if (seen[href]) return false;
    seen[href] = true;
    return true;
  }).map(function (li) {
    return { li: li, text: li.textContent.replace(/\s+/g, ' ').toLowerCase() };
  });
  var timer;
  function run() {
    var term = q.value.trim().toLowerCase();
    clear.hidden = !term;
    if (!term) {
      results.hidden = true; hub.hidden = false; list.innerHTML = ''; status.textContent = '';
      return;
    }
    var words = term.split(/\s+/);
    var hits = index.filter(function (r) { return words.every(function (w) { return r.text.indexOf(w) > -1; }); });
    list.innerHTML = '';
    hits.forEach(function (r) { list.appendChild(r.li.cloneNode(true)); });
    hub.hidden = true; results.hidden = false; none.hidden = hits.length > 0;
    status.textContent = hits.length === 1 ? '1 resource found' : hits.length + ' resources found';
  }
  q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Escape' && q.value) { q.value = ''; run(); } });
  clear.addEventListener('click', function () { q.value = ''; run(); q.focus(); });

  /* ── Quick calculators ── */
  var money = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });
  function $(v) { return money.format(Math.max(0, v)); }
  function row(label, value, big) {
    return '<div class="rh-out-row' + (big ? ' rh-out-big' : '') + '"><span>' + label + '</span><strong>' + value + '</strong></div>';
  }
  function duration(m) {
    var y = Math.floor(m / 12), r = m % 12, s = [];
    if (y) s.push(y + (y === 1 ? ' year' : ' years'));
    if (r || !y) s.push(r + (r === 1 ? ' month' : ' months'));
    return s.join(', ');
  }
  var calcs = {
    budget: function (v) {
      return row('Needs (50%)', $(v.income * 0.5)) + row('Wants (30%)', $(v.income * 0.3)) + row('Savings and debt (20%)', $(v.income * 0.2), true);
    },
    invest: function (v) {
      var r = v.rate / 100 / 12, n = Math.round(v.years * 12);
      var fv = r ? v.start * Math.pow(1 + r, n) + v.monthly * (Math.pow(1 + r, n) - 1) / r : v.start + v.monthly * n;
      var put = v.start + v.monthly * n;
      return row('You contribute', $(put)) + row('Estimated growth', $(fv - put)) + row('Estimated value after ' + v.years + ' years', $(fv), true);
    },
    protect: function (v) {
      return row('Per month', $(v.expenses)) + row('Months covered', v.months) + row('Emergency fund target', $(v.expenses * v.months), true);
    },
    retire: function (v) {
      var r = v.rate / 100 / 12, n = Math.round(v.years * 12);
      if (n <= 0) return '<p class="rh-out-msg">Enter the number of years until retirement.</p>';
      var grown = v.have * Math.pow(1 + r, n);
      var gap = v.goal - grown;
      if (gap <= 0) return row('Current savings could grow to', $(grown)) + '<p class="rh-out-msg">At this return, your current savings could reach your goal without new contributions.</p>';
      var pmt = r ? gap * r / (Math.pow(1 + r, n) - 1) : gap / n;
      return row('Current savings could grow to', $(grown)) + row('Remaining gap', $(gap)) + row('Save each month', $(pmt), true);
    },
    debt: function (v) {
      var r = v.apr / 100 / 12;
      if (v.balance <= 0) return '<p class="rh-out-msg">Enter the balance you owe.</p>';
      if (v.payment <= v.balance * r) return '<p class="rh-out-msg">This payment does not cover the monthly interest of ' + $(v.balance * r) + ', so the balance would never go down. Try a higher payment.</p>';
      var n = r ? Math.ceil(-Math.log(1 - r * v.balance / v.payment) / Math.log(1 + r)) : Math.ceil(v.balance / v.payment);
      var interest = r ? v.payment * (-Math.log(1 - r * v.balance / v.payment) / Math.log(1 + r)) - v.balance : 0;
      return row('Time to pay off', duration(n)) + row('Total interest', $(interest)) + row('Total paid', $(v.balance + interest), true);
    },
    family: function (v) {
      var g = Math.min(v.contrib, 2500) * 0.2;
      var yrs = g > 0 ? Math.ceil(7200 / g) : 0;
      return row('Grant each year', $(g)) + (g > 0 ? row('Years to reach the $7,200 lifetime grant', yrs) : '') + row('Total added each year', $(v.contrib + g), true);
    }
  };
  [].slice.call(document.querySelectorAll('.rh-calc[data-calc]')).forEach(function (form) {
    var fn = calcs[form.dataset.calc], out = form.querySelector('.rh-out');
    function update() {
      var v = {};
      [].slice.call(form.querySelectorAll('input')).forEach(function (i) {
        var x = parseFloat(i.value);
        v[i.name] = isFinite(x) && x >= 0 ? x : 0;
      });
      out.innerHTML = fn(v);
    }
    form.addEventListener('input', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); update(); });
    update();
  });
})();
