(function () {
  'use strict';

  /* Menu mobile */
  var menuBtn = document.getElementById('menu-btn');
  var menu = document.getElementById('mobile-menu');
  menuBtn.addEventListener('click', function () {
    var open = menu.classList.toggle('hidden') === false;
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { menu.classList.add('hidden'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  /* Filtres de la galerie */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var items = Array.prototype.slice.call(document.querySelectorAll('#gallery > li'));
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('bg-forest', on);
        b.classList.toggle('text-white', on);
        b.classList.toggle('text-forest', !on);
      });
      items.forEach(function (li) {
        li.classList.toggle('hidden', f !== 'all' && li.getAttribute('data-cat') !== f);
      });
    });
  });

  /* Lightbox */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var current = 0, lastFocus = null;

  function visibleItems() { return items.filter(function (li) { return !li.classList.contains('hidden'); }); }
  function show(i) {
    var list = visibleItems();
    if (!list.length) return;
    current = (i + list.length) % list.length;
    var btn = list[current].querySelector('.g-item');
    var img = btn.querySelector('img');
    lbImg.src = img.getAttribute('src');
    lbImg.alt = img.getAttribute('alt');
    lbCap.textContent = btn.getAttribute('data-caption');
  }
  function openLb(btn) {
    var list = visibleItems();
    var idx = list.indexOf(btn.parentNode);
    lastFocus = btn;
    lb.classList.remove('hidden'); lb.classList.add('flex');
    document.body.style.overflow = 'hidden';
    show(idx);
    document.getElementById('lb-close').focus();
  }
  function closeLb() {
    lb.classList.add('hidden'); lb.classList.remove('flex');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('.g-item').forEach(function (b) { b.addEventListener('click', function () { openLb(b); }); });
  document.getElementById('lb-close').addEventListener('click', closeLb);
  document.getElementById('lb-prev').addEventListener('click', function () { show(current - 1); });
  document.getElementById('lb-next').addEventListener('click', function () { show(current + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  /* Formulaire en 3 étapes */
  var form = document.getElementById('devis-form');
  var panels = form.querySelectorAll('.step-panel');
  var bar = document.getElementById('progress');
  var label = document.getElementById('step-label');
  var prev = document.getElementById('btn-prev');
  var next = document.getElementById('btn-next');
  var submit = document.getElementById('btn-submit');
  var status = document.getElementById('form-status');
  var titles = ['votre projet', 'votre chantier', 'vos coordonnées'];
  var step = 1;

  function setError(name, msg) {
    var el = form.querySelector('[data-error-for="' + name + '"]');
    if (el) el.textContent = msg || '';
  }
  function val(name) { return (form.elements[name].value || '').trim(); }

  function validate(s) {
    var ok = true;
    function bad(name, msg) { setError(name, msg); ok = false; }
    if (s === 1) {
      setError('travaux');
      if (!form.querySelectorAll('input[name="travaux"]:checked').length) bad('travaux', 'Cochez au moins un type de travaux.');
    }
    if (s === 2) {
      ['ville', 'surface', 'delai'].forEach(function (n) { setError(n); });
      if (val('ville').length < 2) bad('ville', 'Indiquez la ville ou le code postal du chantier.');
      var m2 = parseFloat(val('surface'));
      if (!(m2 > 0 && m2 <= 1000)) bad('surface', 'Indiquez une surface entre 1 et 1000 m².');
      if (!val('delai')) bad('delai', 'Choisissez un délai.');
    }
    if (s === 3) {
      ['nom', 'telephone', 'email', 'message', 'consentement'].forEach(function (n) { setError(n); });
      if (val('nom').length < 2) bad('nom', 'Indiquez votre nom.');
      if (!/^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/.test(val('telephone'))) bad('telephone', 'Indiquez un numéro français valide, par exemple 07 80 51 33 92.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'))) bad('email', 'Indiquez une adresse e-mail valide.');
      if (val('message').length < 10) bad('message', 'Décrivez votre projet en quelques mots (10 caractères minimum).');
      if (!form.elements['consentement'].checked) bad('consentement', 'Votre accord est nécessaire pour être recontacté.');
    }
    return ok;
  }

  function render() {
    panels.forEach(function (p) { p.classList.toggle('active', Number(p.getAttribute('data-step')) === step); });
    bar.style.width = (step / 3 * 100) + '%';
    label.textContent = 'Étape ' + step + ' sur 3 : ' + titles[step - 1];
    prev.classList.toggle('invisible', step === 1);
    next.classList.toggle('hidden', step === 3);
    submit.classList.toggle('hidden', step !== 3);
    var first = form.querySelector('.step-panel.active input:not([type=checkbox]), .step-panel.active select');
    if (first && step > 1) first.focus();
  }

  next.addEventListener('click', function () { if (validate(step)) { step++; render(); } });
  prev.addEventListener('click', function () { if (step > 1) { step--; render(); } });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    for (var s = 1; s <= 3; s++) {
      if (!validate(s)) { step = s; render(); return; }
    }
    submit.disabled = true;
    status.textContent = 'Envoi en cours…';
    fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString()
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      form.reset();
      step = 1; render();
      status.textContent = 'Merci, votre demande est bien envoyée. Nous vous rappelons sous 24 h ouvrées.';
    }).catch(function () {
      status.textContent = "L'envoi a échoué. Appelez-nous au 07 80 51 33 92 ou écrivez à koos45120@gmail.com.";
    }).then(function () { submit.disabled = false; });
  });
})();
