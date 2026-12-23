/* ==========================================================================
   INIVA — Maison du Bien-Être
   Interactions : navigation, réservation WhatsApp, question, FAQ, animations.
   Aucune dépendance externe. Aucune donnée n'est envoyée ni stockée par ce site :
   les messages sont uniquement préremplis dans WhatsApp.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     CONFIGURATION
     ------------------------------------------------------------------------ */
  var DEFAULT_CONFIG = {
    phone: '33746425738',
    phoneDisplay: '07 46 42 57 38',
    address: 'xxxxxxxxx',
    city: 'Rouen',
    postalCode: '76000',
    hours: '16h00 – 19h30',
    hoursShort: '16h – 19h30',
    practitionerName: 'xxxxxxxxx',
    social: {
      instagram: 'https://www.instagram.com/xxxxxxxxx/',
      facebook: 'https://www.facebook.com/xxxxxxxxx/'
    },
    analytics: { provider: '', domain: '' }
  };

  var CONFIG = Object.assign({}, DEFAULT_CONFIG, window.INIVA_CONFIG || {});
  CONFIG.social = Object.assign({}, DEFAULT_CONFIG.social, CONFIG.social || {});
  CONFIG.analytics = Object.assign({}, DEFAULT_CONFIG.analytics, CONFIG.analytics || {});

  var WA_BASE = 'https://wa.me/' + CONFIG.phone;
  var HOURS_OPEN = '16:00';
  var HOURS_CLOSE = '19:30';
  var GIFT_SERVICE = 'Bon cadeau INIVA';
  var UNSURE_SERVICE = 'Je ne sais pas encore';

  var SERVICES = {
    'À Pas de Loup': { duration: '35 min', price: '40 €' },
    'Aube Maternelle': { duration: '60 min', price: '68 €' },
    'Rituel Éclat du Visage': { duration: '45 min', price: '55 €' },
    'Douceurs aux Pochons': { duration: '60 min', price: '80 €' },
    'Velours & Calme': { duration: '60 min', price: '65 €' },
    'Madérothérapie': { duration: '50 min', price: '75 €' },
    'Souffle & Harmonie': { duration: '60 min', price: '70 €' },
    'Drainage Esthétique': { duration: '60 min', price: '80 €' },
    'Sève & Soleil': { duration: '60 min', price: '70 €' },
    'Rituel INIVA': { duration: '80 min', price: '90 €' }
  };

  /* ------------------------------------------------------------------------
     OUTILS
     ------------------------------------------------------------------------ */
  function $(selector, context) { return (context || document).querySelector(selector); }
  function $$(selector, context) { return Array.prototype.slice.call((context || document).querySelectorAll(selector)); }
  function pad(n) { return String(n).padStart(2, '0'); }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function formatDateFR(value) {
    if (!value) return '';
    var parts = value.split('-');
    if (parts.length !== 3) return value;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return value;
    try {
      return new Intl.DateTimeFormat('fr-FR', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      }).format(d);
    } catch (err) {
      return String(d.getDate()) + '/' + String(d.getMonth() + 1) + '/' + String(d.getFullYear());
    }
  }

  function formatTimeFR(value) {
    if (!value) return '';
    var parts = value.split(':');
    if (parts.length < 2) return value;
    return parts[0] + 'h' + parts[1];
  }

  function waLink(message) {
    return WA_BASE + '?text=' + encodeURIComponent(message);
  }

  function openExternal(url) {
    var win = null;
    try { win = window.open(url, '_blank'); } catch (err) { win = null; }
    if (win) {
      try { win.opener = null; } catch (err) { /* ignoré */ }
    } else {
      window.location.href = url;
    }
  }

  /* Mesure d'audience sans cookies & compatible Plausible / Umami / GTM.
     Rien n'est chargé tant qu'aucun outil n'est configuré dans config.js. */
  function track(name, params) {
    params = params || {};
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: name }, params));
      if (typeof window.plausible === 'function') window.plausible(name, { props: params });
      if (typeof window.umami === 'function') window.umami.track(name, params);
    } catch (err) { /* la mesure ne doit jamais bloquer l'utilisateur */ }
  }

  /* ------------------------------------------------------------------------
     CONFIGURATION DYNAMIQUE (adresse, horaires, téléphone, réseaux)
     ------------------------------------------------------------------------ */
  function hydrateConfig() {
    $$('[data-iniva]').forEach(function (el) {
      var key = el.getAttribute('data-iniva');
      if (key === 'instagram' || key === 'facebook') {
        if (CONFIG.social && CONFIG.social[key]) el.setAttribute('href', CONFIG.social[key]);
        return;
      }
      if (typeof CONFIG[key] === 'string' && CONFIG[key]) el.textContent = CONFIG[key];
    });

    $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
  }

  function initOptionalAnalytics() {
    if (CONFIG.analytics.provider !== 'plausible' || !CONFIG.analytics.domain) return;
    var script = document.createElement('script');
    script.defer = true;
    script.setAttribute('data-domain', CONFIG.analytics.domain);
    script.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(script);
  }

  /* ------------------------------------------------------------------------
     EN-TÊTE, FIL D'OR, NAVIGATION ACTIVE
     ------------------------------------------------------------------------ */
  function initScrollUI() {
    var header = $('#siteHeader');
    var thread = $('#scrollThread');
    var ticking = false;

    function update() {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (header) header.classList.toggle('is-scrolled', y > 12);
      if (thread) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        thread.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
    }

    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();

    // Lien de navigation actif selon la section visible
    var navLinks = $$('.nav__link');
    if (!navLinks.length || !('IntersectionObserver' in window)) return;

    var map = {};
    navLinks.forEach(function (link) {
      var id = (link.getAttribute('href') || '').replace('#', '');
      if (id) map[id] = link;
    });

    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (map[entry.target.id]) visible[entry.target.id] = entry.isIntersecting;
      });
      // On retient la première section visible dans l'ordre du menu ;
      // aucune n'est active dans le hero (haut de page).
      var activeId = null;
      Object.keys(map).forEach(function (id) {
        if (!activeId && visible[id]) activeId = id;
      });
      navLinks.forEach(function (link) {
        var isActive = !!activeId && map[activeId] === link;
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    Object.keys(map).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     BOUTON FLOTTANT WHATSAPP (bureau) : s'efface quand le pied de page
     est visible, pour ne jamais masquer les liens légaux.
     ------------------------------------------------------------------------ */
  function initFloatingCta() {
    var floatBtn = $('.float-wa');
    var footerBottom = $('.footer__bottom');
    if (!floatBtn || !footerBottom || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        floatBtn.classList.toggle('is-tucked', entry.isIntersecting);
      });
    }, { threshold: 0 });
    observer.observe(footerBottom);
  }

  /* ------------------------------------------------------------------------
     APPARITION AU DÉFILEMENT
     ------------------------------------------------------------------------ */
  function initReveal() {
    var elements = $$('[data-reveal]');
    if (!elements.length) return;

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      elements.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
        if (delay > 0) el.style.setProperty('--delay', String(Math.min(delay, 6)));
        el.classList.add('is-visible');
        obs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });

    elements.forEach(function (el) {
      // Les éléments déjà dans le viewport (hero) apparaissent rapidement, avec décalage.
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     DIAPORAMA / FENÊTRES MODALES : fermeture commune
     ------------------------------------------------------------------------ */
  function syncModalClass() {
    var anyOpen = !!$('dialog[open]');
    document.documentElement.classList.toggle('modal-open', anyOpen);
  }

  function openDialogSafe(dialog) {
    if (!dialog) return false;
    if (dialog.open) return true;
    if (typeof dialog.showModal === 'function') {
      try {
        dialog.showModal();
        return true;
      } catch (err) { /* repli : ouverture simple ci-dessous */ }
    }
    // Repli pour les navigateurs sans showModal : la fenêtre reste utilisable.
    dialog.setAttribute('open', '');
    return true;
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      try { dialog.close(); return; } catch (err) { /* repli */ }
    }
    dialog.removeAttribute('open');
  }

  function wireDialogDismiss(dialog) {
    if (!dialog) return;
    // Clic sur le fond (la zone sombre) = fermeture
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog(dialog);
    });
    // Boutons de fermeture explicites (croix, « Revenir au site »)
    $$('[data-close-dialog]', dialog).forEach(function (button) {
      button.addEventListener('click', function () { closeDialog(dialog); });
    });
    // Échap : on libère le défilement de la page dès l'annulation
    dialog.addEventListener('cancel', function () {
      document.documentElement.classList.remove('modal-open');
    });
    dialog.addEventListener('close', syncModalClass);
  }

  /* ------------------------------------------------------------------------
     MENU MOBILE
     ------------------------------------------------------------------------ */
  function initMenu() {
    var dialog = $('#menuDialog');
    var toggle = $('#menuToggle');
    var close = $('#menuClose');
    if (!dialog || !toggle) return;

    function openMenu() {
      if (!openDialogSafe(dialog)) return;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Fermer le menu');
      syncModalClass();
      track('menu_open');
    }

    function closeMenu() {
      closeDialog(dialog);
    }

    toggle.addEventListener('click', function () {
      if (dialog.open) closeMenu();
      else openMenu();
    });

    if (close) close.addEventListener('click', closeMenu);

    function resetMenuState() {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Ouvrir le menu');
      syncModalClass();
    }

    dialog.addEventListener('close', resetMenuState);
    dialog.addEventListener('cancel', function () {
      document.documentElement.classList.remove('modal-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Ouvrir le menu');
    });

    $$('[data-menu-link]', dialog).forEach(function (link) {
      link.addEventListener('click', function () {
        // Laisser le navigateur défiler vers l'ancre, puis fermer le menu.
        closeMenu();
      });
    });
  }

  /* ------------------------------------------------------------------------
     RÉSERVATION WHATSAPP
     ------------------------------------------------------------------------ */
  function buildBookingMessage(data) {
    var lines = ['Bonjour INIVA,'];

    if (data.service === GIFT_SERVICE) {
      lines.push('Je souhaite offrir un bon cadeau INIVA.');
    } else if (data.service === UNSURE_SERVICE || !data.service) {
      lines.push('Je souhaite réserver un rituel. Je ne sais pas encore lequel : pouvez-vous me conseiller ?');
    } else if (data.service === 'Option Duo Visage + Corps') {
      lines.push("Je souhaite réserver l'Option Duo Visage + Corps (+25 € • 20 min), en complément d'un massage corps de 60 min.");
    } else {
      var meta = SERVICES[data.service];
      lines.push('Je souhaite réserver : ' + data.service + (meta ? ' (' + meta.duration + ' • ' + meta.price + ')' : '') + '.');
    }

    if (data.name) lines.push('Prénom : ' + data.name);
    if (data.service !== GIFT_SERVICE) {
      if (data.date) lines.push('Date souhaitée : ' + formatDateFR(data.date));
      if (data.time) lines.push('Heure souhaitée : ' + formatTimeFR(data.time));
    }
    if (data.note) lines.push('Message : ' + data.note);
    lines.push('Merci !');
    return lines.join('\n');
  }

  function initBooking() {
    var dialog = $('#bookingDialog');
    var form = $('#bookingForm');
    var formView = $('#bookingFormView');
    var resultView = $('#bookingResult');
    var select = $('#bookingService');
    var nameInput = $('#bookingName');
    var dateInput = $('#bookingDate');
    var timeInput = $('#bookingTime');
    var noteInput = $('#bookingNote');
    var errorBox = $('#bookingError');
    var fallbackLink = $('#bookingFallback');
    var resultText = $('#bookingResultText');
    var copyBtn = $('#copyMessage');
    var whenFields = $$('.booking-when', form);
    var lastMessage = '';
    var copyTimer = null;

    if (!dialog || !form || !select) return;

    function showError(message) {
      if (!errorBox) return;
      errorBox.textContent = message;
      errorBox.hidden = false;
    }

    function clearError() {
      if (!errorBox) return;
      errorBox.hidden = true;
      errorBox.textContent = '';
    }

    function isGift() { return select.value === GIFT_SERVICE; }

    function syncGiftFields() {
      var gift = isGift();
      whenFields.forEach(function (field) {
        field.classList.toggle('is-hidden', gift);
        $$('input', field).forEach(function (input) { input.disabled = gift; });
      });
    }

    function resetCopyButton() {
      if (!copyBtn) return;
      var label = $('span', copyBtn);
      if (label) label.textContent = 'Copier le message';
      var icon = $('use', copyBtn);
      if (icon) icon.setAttribute('href', '#i-copy');
    }

    function showFormView() {
      if (formView) formView.hidden = false;
      if (resultView) resultView.hidden = true;
    }

    function showResultView(url, message, service) {
      lastMessage = message;
      if (bookingFallback) fallbackLink.href = url;
      if (resultText) {
        resultText.textContent = service === GIFT_SERVICE
          ? 'Votre demande de bon cadeau est prête. WhatsApp s\'ouvre avec votre message. S\'il ne s\'ouvre pas, utilisez le bouton ci-dessous.'
          : 'WhatsApp s\'ouvre avec votre message prêt à envoyer. S\'il ne s\'ouvre pas, utilisez le bouton ci-dessous.';
      }
      resetCopyButton();
      if (formView) formView.hidden = true;
      if (resultView) resultView.hidden = false;
    }

    function openBooking(service, source) {
      if (!dialog) return false;

      form.reset();
      clearError();
      showFormView();
      resetCopyButton();

      if (dateInput) dateInput.min = todayISO();

      var wanted = service || UNSURE_SERVICE;
      var exists = $$('option', select).some(function (opt) { return opt.value === wanted; });
      select.value = exists ? wanted : UNSURE_SERVICE;
      syncGiftFields();

      dialog.dataset.source = source || 'cta';
      if (!openDialogSafe(dialog)) return false;
      syncModalClass();
      track('booking_open', { source: dialog.dataset.source, service: select.value });
      return true;
    }

    function closeBooking() {
      closeDialog(dialog);
    }

    // Ouverture depuis n'importe quel bouton de réservation
    document.addEventListener('click', function (event) {
      var trigger = event.target.closest ? event.target.closest('[data-open-booking]') : null;
      if (!trigger) return;

      var service = trigger.getAttribute('data-service') || UNSURE_SERVICE;
      var source = trigger.getAttribute('data-track') || 'cta';
      var menu = $('#menuDialog');

      if (menu && menu.open) {
        event.preventDefault();
        closeDialog(menu);
        window.setTimeout(function () { openBooking(service, source); }, 160);
        return;
      }

      // Sans fenêtre de réservation, le lien WhatsApp direct reste fonctionnel.
      if (!dialog) return;

      event.preventDefault();
      if (!openBooking(service, source) && trigger.href) window.location.href = trigger.href;
    });

    select.addEventListener('change', function () {
      syncGiftFields();
      clearError();
    });

    [nameInput, dateInput, timeInput, noteInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', clearError);
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      clearError();

      var service = select.value;
      var date = isGift() ? '' : (dateInput ? dateInput.value : '');
      var time = isGift() ? '' : (timeInput ? timeInput.value : '');

      if (date && date < todayISO()) {
        showError('La date choisie est déjà passée. Merci de sélectionner une date à venir.');
        if (dateInput) dateInput.focus();
        return;
      }

      if (time && (time < HOURS_OPEN || time > HOURS_CLOSE)) {
        showError('L\'accueil est ouvert de 16h00 à 19h30. Merci de choisir une heure entre 16h et 19h30.');
        if (timeInput) timeInput.focus();
        return;
      }

      var message = buildBookingMessage({
        service: service,
        name: nameInput ? nameInput.value.trim() : '',
        date: date,
        time: time,
        note: noteInput ? noteInput.value.trim() : ''
      });
      var url = waLink(message);

      track('booking_submit', { source: dialog.dataset.source || 'cta', service: service });
      showResultView(url, message, service);
      openExternal(url);
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!lastMessage) return;
        var label = $('span', copyBtn);
        var icon = $('use', copyBtn);

        function done() {
          if (label) label.textContent = 'Message copié !';
          if (icon) icon.setAttribute('href', '#i-check');
          window.clearTimeout(copyTimer);
          copyTimer = window.setTimeout(resetCopyButton, 2600);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(lastMessage).then(done).catch(function () { legacyCopy(lastMessage, done); });
        } else {
          legacyCopy(lastMessage, done);
        }
      });
    }

    function legacyCopy(text, onDone) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); } catch (err) { /* ignoré */ }
      document.body.removeChild(area);
      onDone();
    }

    wireDialogDismiss(dialog);
    dialog.addEventListener('close', function () {
      window.setTimeout(function () {
        showFormView();
        clearError();
      }, 0);
    });
  }

  /* ------------------------------------------------------------------------
     AFFICHE DES TARIFS
     ------------------------------------------------------------------------ */
  function initPoster() {
    var dialog = $('#posterDialog');
    if (!dialog) return;
    $$('[data-open-poster]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!openDialogSafe(dialog)) return;
        syncModalClass();
        track('poster_open');
      });
    });
    wireDialogDismiss(dialog);
  }

  /* ------------------------------------------------------------------------
     FAQ : une seule question ouverte à la fois + mesure
     ------------------------------------------------------------------------ */
  function initFaq() {
    var list = $('.faq__list');
    if (!list) return;

    list.addEventListener('toggle', function (event) {
      var item = event.target;
      if (!item || item.tagName !== 'DETAILS' || !item.open) return;
      $$('details.faq__item', list).forEach(function (other) {
        if (other !== item) other.open = false;
      });
      var summary = $('summary', item);
      if (summary) track('faq_open', { question: summary.textContent.replace(/\s+/g, ' ').trim() });
    }, true);
  }

  /* ------------------------------------------------------------------------
     QUESTION LIBRE → WHATSAPP
     ------------------------------------------------------------------------ */
  function initQuestionForm() {
    var form = $('#questionForm');
    var textarea = $('#questionText');
    var errorBox = $('#questionError');
    var fallback = $('#questionFallback');
    var fallbackLink = $('#questionFallbackLink');
    var chips = $$('.chip');

    if (!form || !textarea) return;

    function clearError() {
      if (!errorBox) return;
      errorBox.hidden = true;
      textarea.removeAttribute('aria-invalid');
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        textarea.value = chip.getAttribute('data-question') || '';
        chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
        clearError();
        textarea.focus();
        try { textarea.setSelectionRange(textarea.value.length, textarea.value.length); } catch (err) { /* ignoré */ }
      });
    });

    textarea.addEventListener('input', function () {
      clearError();
      chips.forEach(function (c) { c.classList.remove('is-active'); });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var text = textarea.value.replace(/\s+/g, ' ').trim();

      if (text.length < 2) {
        if (errorBox) errorBox.hidden = false;
        textarea.setAttribute('aria-invalid', 'true');
        textarea.focus();
        return;
      }

      clearError();
      var message = 'Bonjour INIVA,\nJ\'ai une question : ' + text;
      var url = waLink(message);

      if (fallbackLink) fallbackLink.href = url;
      if (fallback) fallback.hidden = false;

      track('question_submit', { length: text.length });
      openExternal(url);
    });
  }

  /* ------------------------------------------------------------------------
     SUIVI DES LIENS WHATSAPP, APPELS ET RÉSEAUX SOCIAUX
     ------------------------------------------------------------------------ */
  function initLinkTracking() {
    document.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('a[href]') : null;
      if (!link) return;

      var href = link.getAttribute('href') || '';
      var source = link.getAttribute('data-track') || 'link';

      if (href.indexOf('wa.me') !== -1) {
        if (!link.hasAttribute('data-open-booking')) track('whatsapp_click', { source: source });
      } else if (href.indexOf('tel:') === 0) {
        track('call_click', { source: source });
      } else if (source.indexOf('social_') === 0) {
        track('social_click', { source: source });
      } else if (source === 'google_reviews') {
        track('google_reviews_click');
      }
    });
  }

  /* ------------------------------------------------------------------------
     INITIALISATION
     ------------------------------------------------------------------------ */
  function init() {
    hydrateConfig();
    initScrollUI();
    initReveal();
    initMenu();
    initBooking();
    initPoster();
    initFaq();
    initQuestionForm();
    initFloatingCta();
    initLinkTracking();
    initOptionalAnalytics();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
