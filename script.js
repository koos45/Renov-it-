(function () {
  'use strict';

  /* Menu mobile */
  var menuBtn = document.getElementById('menu-btn');
  var menu = document.getElementById('mobile-menu');
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      var open = menu.classList.toggle('hidden') === false;
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        menu.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* Filtres de la galerie */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var items = Array.prototype.slice.call(document.querySelectorAll('#gallery > li'));
  if (filterBtns.length && items.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          var on = b === btn;
          b.setAttribute('aria-pressed', String(on));
          b.classList.toggle('bg-forest', on);
          b.classList.toggle('text-white', on);
          b.classList.toggle('shadow-sm', on);
          b.classList.toggle('bg-white', !on);
          b.classList.toggle('text-forest', !on);
        });
        items.forEach(function (li) {
          li.classList.toggle('hidden', f !== 'all' && li.getAttribute('data-cat') !== f);
        });
      });
    });
  }

  /* Lightbox générique (accueil, carrelage, fontainebleau) */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var triggers = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  if (lb && lbImg && lbCap && triggers.length) {
    var current = 0, lastFocus = null;
    function visibleTriggers() {
      return triggers.filter(function (b) {
        var li = b.closest('li');
        return !li || !li.classList.contains('hidden');
      });
    }
    function show(i) {
      var list = visibleTriggers();
      if (!list.length) return;
      current = (i + list.length) % list.length;
      var btn = list[current];
      var img = btn.querySelector('img');
      lbImg.src = btn.getAttribute('data-full') || img.getAttribute('src');
      lbImg.alt = img.getAttribute('alt') || '';
      lbCap.textContent = btn.getAttribute('data-caption') || img.getAttribute('alt') || '';
    }
    function openLb(btn) {
      var list = visibleTriggers();
      var idx = list.indexOf(btn);
      lastFocus = btn;
      lb.classList.remove('hidden'); lb.classList.add('flex');
      document.body.style.overflow = 'hidden';
      show(idx >= 0 ? idx : 0);
      var closeBtn = document.getElementById('lb-close');
      if (closeBtn) closeBtn.focus();
    }
    function closeLb() {
      lb.classList.add('hidden'); lb.classList.remove('flex');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    triggers.forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        openLb(b);
      });
    });
    var lbClose = document.getElementById('lb-close');
    var lbPrev = document.getElementById('lb-prev');
    var lbNext = document.getElementById('lb-next');
    if (lbClose) lbClose.addEventListener('click', closeLb);
    if (lbPrev) lbPrev.addEventListener('click', function () { show(current - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { show(current + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (lb.classList.contains('hidden')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') show(current - 1);
      if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  /* Formulaire en 3 étapes (accueil) */
  var form = document.getElementById('devis-form');
  if (form) {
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
    function val(name) { return (form.elements[name] && form.elements[name].value || '').trim(); }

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
      status.className = 'mt-4 font-semibold text-forest';
      status.textContent = 'Envoi en cours…';
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        form.reset();
        step = 1; render();
        status.className = 'mt-4 font-semibold text-emerald';
        status.textContent = 'Merci, votre demande est bien envoyée. Je vous rappelle sous 24 h ouvrées.';
      }).catch(function () {
        status.className = 'mt-4 font-semibold text-red-700';
        status.textContent = "L'envoi a échoué. Appelez directement le 07 80 51 33 92 ou écrivez à koos45120@gmail.com.";
      }).then(function () { submit.disabled = false; });
    });
  }

  /* Formulaires rapides (pages Carrelage, Plaquiste, Rénovation) */
  document.querySelectorAll('.quick-devis-form').forEach(function (quickForm) {
    var qSubmit = quickForm.querySelector('.q-submit');
    var qStatus = quickForm.querySelector('.q-status');
    quickForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var nom = (quickForm.elements['nom'].value || '').trim();
      var tel = (quickForm.elements['telephone'].value || '').trim();
      var ville = (quickForm.elements['ville'].value || '').trim();
      if (nom.length < 2 || !/^(?:(?:\+|00)33|0)\s*[1-9](?:[\s.-]*\d{2}){4}$/.test(tel) || ville.length < 2) {
        qStatus.className = 'q-status mt-4 font-semibold text-red-700';
        qStatus.textContent = 'Merci de renseigner votre nom, un numéro de téléphone français valide et la commune du chantier.';
        return;
      }
      if (!quickForm.elements['consentement'].checked) {
        qStatus.className = 'q-status mt-4 font-semibold text-red-700';
        qStatus.textContent = 'Merci de cocher la case de consentement pour être recontacté.';
        return;
      }
      qSubmit.disabled = true;
      qStatus.className = 'q-status mt-4 font-semibold text-forest';
      qStatus.textContent = 'Envoi en cours…';
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(quickForm)).toString()
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        quickForm.reset();
        qStatus.className = 'q-status mt-4 font-semibold text-emerald';
        qStatus.textContent = 'Merci ! Votre demande de devis est bien envoyée. Je vous rappelle sous 24 h ouvrées.';
      }).catch(function () {
        qStatus.className = 'q-status mt-4 font-semibold text-red-700';
        qStatus.textContent = "L'envoi a échoué. Appelez directement le 07 80 51 33 92.";
      }).then(function () { qSubmit.disabled = false; });
    });
  });
/* Comparateur interactif Avant / Après */
  var baRange = document.getElementById('ba-range');
  var baBeforeLayer = document.getElementById('ba-before-layer');
  var baHandle = document.getElementById('ba-handle');
  if (baRange && baBeforeLayer && baHandle) {
    function updateBa(val) {
      var pct = Math.max(0, Math.min(100, Number(val)));
      baBeforeLayer.style.clipPath = 'inset(0 ' + (100 - pct) + '% 0 0)';
      baHandle.style.left = pct + '%';
    }
    baRange.addEventListener('input', function () { updateBa(baRange.value); });
    updateBa(baRange.value);

    var baBeforeImg = document.getElementById('ba-before-img');
    var baAfterImg = document.getElementById('ba-after-img');
    var switches = document.querySelectorAll('.ba-switch');
    switches.forEach(function (btn) {
      btn.addEventListener('click', function () {
        switches.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('bg-forest', active);
          b.classList.toggle('text-white', active);
          b.classList.toggle('bg-white', !active);
          b.classList.toggle('text-forest', !active);
        });
        if (baBeforeImg) baBeforeImg.src = btn.getAttribute('data-before');
        if (baAfterImg) baAfterImg.src = btn.getAttribute('data-after');
        baRange.value = '50';
        updateBa(50);
      });
    });
  }
})();
