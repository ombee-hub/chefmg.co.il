(function () {
  'use strict';

  var PHONE_INTL = '972528196925';

  // Header shadow on scroll
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile drawer
  var toggle = document.querySelector('.nav-toggle');
  var drawer = document.getElementById('drawer');
  var overlay = document.querySelector('.drawer-overlay');
  var closeBtn = document.querySelector('.drawer-close');
  function setDrawer(open) {
    document.body.classList.toggle('drawer-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) closeBtn.focus(); else toggle.focus({ preventScroll: true });
  }
  if (toggle && drawer) {
    toggle.addEventListener('click', function () { setDrawer(true); });
    closeBtn.addEventListener('click', function () { setDrawer(false); });
    overlay.addEventListener('click', function () { setDrawer(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) setDrawer(false);
    });
  }

  // Menus dropdown (header): button toggles, Esc / outside click closes
  document.querySelectorAll('.has-sub').forEach(function (item) {
    var btn = item.querySelector('.sub-toggle');
    if (!btn) return;
    function set(open) { item.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'סגירת רשימת התפריטים' : 'פתיחת רשימת התפריטים'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!item.classList.contains('open')); });
    document.addEventListener('click', function (e) { if (!item.contains(e.target)) set(false); });
    item.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
  });

  // Menus list inside the mobile drawer
  document.querySelectorAll('.drawer-sub').forEach(function (sub) {
    var btn = sub.querySelector('.drawer-sub-toggle'), list = sub.querySelector('.drawer-sub-list');
    if (!btn || !list) return;
    btn.addEventListener('click', function () {
      var open = !sub.classList.contains('open');
      sub.classList.toggle('open', open);
      list.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'סגירת רשימת התפריטים' : 'פתיחת רשימת התפריטים');
    });
  });

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) {
      el.style.transitionDelay = (el.parentElement.children.length > 2 ? (i % 3) * 80 : 0) + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Gallery filter (gallery.html) — #ragazzo-romano etc. in the URL preselects a menu
  var filters = document.querySelectorAll('[data-filter]');
  function applyFilter(key) {
    var found = false;
    filters.forEach(function (b) { var on = b.getAttribute('data-filter') === key; b.setAttribute('aria-pressed', String(on)); if (on) found = true; });
    if (!found) { key = 'all'; filters[0] && filters[0].setAttribute('aria-pressed', 'true'); }
    document.querySelectorAll('.g-item').forEach(function (it) {
      var show = key === 'all' || it.getAttribute('data-group') === key;
      it.hidden = !show;
      var b = it.querySelector('[data-lb]'); if (b) b.hidden = !show;
    });
  }
  if (filters.length) {
    filters.forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-filter');
        applyFilter(key);
        history.replaceState(null, '', key === 'all' ? location.pathname : '#' + key);
      });
    });
    applyFilter(location.hash ? decodeURIComponent(location.hash.slice(1)) : 'all');
  }

  // Lightbox — every [data-lb] button opens its group
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img'), lbCount = lb.querySelector('.lb-count');
    var list = [], idx = 0, lastFocus = null;
    function show(i) {
      idx = (i + list.length) % list.length;
      var btn = list[idx], inner = btn.querySelector('img');
      lbImg.src = btn.getAttribute('data-full');
      lbImg.alt = inner ? inner.alt : '';
      lbCount.textContent = list.length > 1 ? (idx + 1) + ' / ' + list.length : '';
      lb.querySelector('.lb-prev').hidden = lb.querySelector('.lb-next').hidden = list.length < 2;
    }
    function open(btn) {
      var g = btn.getAttribute('data-lb');
      list = Array.prototype.filter.call(document.querySelectorAll('[data-lb="' + g + '"]'), function (b) { return !b.hidden; });
      lastFocus = btn;
      lb.hidden = false; lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      show(list.indexOf(btn));
      lb.querySelector('.lb-close').focus();
    }
    function close() {
      lb.classList.remove('open'); lb.hidden = true;
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-lb]');
      if (btn && !lb.contains(btn)) { e.preventDefault(); open(btn); }
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx + 1);   // RTL: left = next
      else if (e.key === 'ArrowRight') show(idx - 1);
      else if (e.key === 'Tab') {                     // keep focus inside
        var f = Array.prototype.filter.call(lb.querySelectorAll('button'), function (b) { return !b.hidden; });
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // swipe on touch screens
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(dx > 0 ? idx + 1 : idx - 1);
    });
  }

  // Event order form → WhatsApp message
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');
  function fmtDate(v) { if (!v) return ''; var p = v.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  if (form) {
    // a menu page links here with ?menu=... → preselect nothing, just mention it in the message
    var menuParam = new URLSearchParams(location.search).get('menu');
    if (menuParam && form.menu) form.menu.value = menuParam;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var email = form.email.value.trim();
      var ok = true, firstBad = null;
      [
        ['name', name.length > 1],
        ['phone', /^\d{9,10}$/.test(phone.replace(/\D/g, ''))],
        ['email', !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)],
        ['consent', form.consent.checked]
      ].forEach(function (pair) {
        var input = form[pair[0]];
        input.closest('.field').classList.toggle('invalid', !pair[1]);
        input.setAttribute('aria-invalid', String(!pair[1]));
        if (!pair[1]) { ok = false; if (!firstBad) firstBad = input; }
      });
      if (!ok) {
        var labels = { name: 'שם', phone: 'טלפון תקין (9–10 ספרות)', email: 'דוא"ל תקין', consent: 'אישור מדיניות הפרטיות' };
        var bad = Array.prototype.map.call(form.querySelectorAll('[aria-invalid="true"]'), function (el) { return labels[el.name]; }).filter(Boolean);
        note.textContent = 'חסר: ' + bad.join(', ') + '.';
        note.classList.add('error');
        firstBad.focus();
        return;
      }
      note.classList.remove('error');
      note.textContent = '';

      var date = fmtDate(form.date.value), type = form.type.value, guests = form.guests.value.trim();
      var menu = form.menu ? form.menu.value : '', msg = form.message.value.trim();
      var text = 'היי מיתר, הגעתי דרך האתר ואשמח לפרטים על אירוע.\n' +
        'שם: ' + name + '\n' +
        'טלפון: ' + phone +
        (email ? '\nדוא"ל: ' + email : '') +
        (date ? '\nתאריך האירוע: ' + date : '') +
        (type ? '\nסוג האירוע: ' + type : '') +
        (guests ? '\nמספר סועדים: ' + guests : '') +
        (menu ? '\nתפריט: ' + menu : '') +
        (msg ? '\nהודעה: ' + msg : '');

      window.open('https://wa.me/' + PHONE_INTL + '?text=' + encodeURIComponent(text), '_blank', 'noopener');

      var success = document.getElementById('formSuccess');
      form.classList.add('is-sent');
      success.hidden = false;
      success.setAttribute('tabindex', '-1');
      success.focus();
      form.reset();
    });

    // clear error state while typing
    ['name', 'phone', 'email'].forEach(function (n) {
      form[n].addEventListener('input', function () {
        this.closest('.field').classList.remove('invalid');
        this.removeAttribute('aria-invalid');
      });
    });
    form.consent.addEventListener('change', function () {
      this.closest('.field').classList.remove('invalid');
      this.removeAttribute('aria-invalid');
    });
    var again = document.getElementById('formAgain');
    if (again) again.addEventListener('click', function () {
      form.classList.remove('is-sent');
      document.getElementById('formSuccess').hidden = true;
      form.name.focus();
    });
  }

  // Stats count-up (years since a start year stay current automatically)
  var nums = document.querySelectorAll('.st-n [data-to]');
  nums.forEach(function (el) {
    var since = +el.getAttribute('data-since');
    if (since) { var y = new Date().getFullYear() - since; el.setAttribute('data-to', y); el.textContent = y; }
  });
  if (nums.length && 'IntersectionObserver' in window) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target, to = +el.getAttribute('data-to'), dur = 1800;
        countIO.unobserve(el);
        var t0 = Date.now();
        var timer = setInterval(function () {
          var p = Math.min((Date.now() - t0) / dur, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p >= 1) clearInterval(timer);
        }, 30);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { el.textContent = '0'; countIO.observe(el); });
  }

  // Year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
