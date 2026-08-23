/* =============================================================
   Zane Medicos & Dental Clinic — app.js
   Vanilla JS, no dependencies. Reads everything from config.js.
   ============================================================= */
(function () {
  'use strict';

  var CFG = window.ZANE_CONFIG || {};
  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var DAYS      = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var DAYS_SHORT= ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var MONTHS    = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  /* ---------------------------------------------------------
     small helpers
     --------------------------------------------------------- */

  // "14:30" -> 870 (minutes past midnight)
  function toMinutes(hhmm) {
    var p = String(hhmm).split(':');
    return (parseInt(p[0], 10) * 60) + parseInt(p[1], 10);
  }

  // 870 -> "2:30 PM"
  function to12h(mins) {
    var h = Math.floor(mins / 60), m = mins % 60;
    var ampm = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + (m < 10 ? '0' + m : m) + ' ' + ampm;
  }

  // "2026-08-25" -> Date at LOCAL midnight (avoids the UTC off-by-one)
  function parseDateInput(value) {
    var p = String(value).split('-');
    if (p.length !== 3) return null;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d.getTime()) ? null : d;
  }

  function toDateInput(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
  }

  // Date -> "Mon, 25 Aug 2026"
  function prettyDate(d) {
    return DAYS_SHORT[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function shiftsFor(dayIndex) {
    var h = CFG.hours || {};
    return h[dayIndex] || h[String(dayIndex)] || [];
  }

  function waLink(text) {
    return 'https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(text);
  }

  function fullAddress() {
    var a = CFG.address || {};
    return [a.landmark, a.street, a.region, a.pin].filter(Boolean).join(', ');
  }

  /* ---------------------------------------------------------
     theme
     --------------------------------------------------------- */
  (function theme() {
    var root = document.documentElement;
    var toggle = $('#themeToggle');
    var stored = null;
    try { stored = localStorage.getItem('zane-theme'); } catch (e) {}

    // Light is the default for everyone. The visitor's OS setting is
    // deliberately ignored — dark is used only if they pick it here.
    apply(stored === 'dark' ? 'dark' : 'light');

    function apply(mode) {
      root.setAttribute('data-theme', mode);
      if (toggle) {
        toggle.setAttribute('aria-label',
          mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      }
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', mode === 'dark' ? '#0a1419' : '#0f7da8');
    }

    if (toggle) {
      toggle.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        apply(next);
        try { localStorage.setItem('zane-theme', next); } catch (e) {}
      });
    }
  })();

  /* ---------------------------------------------------------
     header: sticky shadow, mobile nav, active link
     --------------------------------------------------------- */
  (function header() {
    var head   = $('#header');
    var burger = $('#burger');
    var nav    = $('#nav');
    var scrim  = $('#navScrim');

    if (head) {
      var onScroll = function () {
        head.classList.toggle('is-stuck', window.scrollY > 8);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    function closeNav() {
      if (!nav) return;
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Open menu');
      if (scrim) scrim.hidden = true;
      document.body.style.overflow = '';
    }

    if (burger && nav) {
      burger.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        if (scrim) scrim.hidden = !open;
        document.body.style.overflow = open ? 'hidden' : '';
      });
      $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
      if (scrim) scrim.addEventListener('click', closeNav);
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeNav();
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth > 1040) closeNav();
      });
    }

    // highlight the section currently in view
    var links = $$('.nav__list a');
    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute('href');
      if (id && id.charAt(0) === '#') {
        var el = document.getElementById(id.slice(1));
        if (el) map[id.slice(1)] = a;
      }
    });
    var ids = Object.keys(map);
    if (ids.length && 'IntersectionObserver' in window) {
      var seen = {};
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { seen[en.target.id] = en.isIntersecting; });
        var current = null;
        ids.forEach(function (id) { if (seen[id] && !current) current = id; });
        links.forEach(function (a) { a.classList.remove('is-active'); });
        if (current && map[current]) map[current].classList.add('is-active');
      }, { rootMargin: '-45% 0px -50% 0px' });
      ids.forEach(function (id) { io.observe(document.getElementById(id)); });
    }
  })();

  /* ---------------------------------------------------------
     scroll reveal
     --------------------------------------------------------- */
  (function reveal() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var targets = $$('.pillar, .svc, .why, .step, .qa, .info-card, .doctor__card, .doctor__body, .order-form, .book-form, .section-head');
    targets.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = ((i % 4) * 60) + 'ms';
    });

    var ioFired = false;
    var io = new IntersectionObserver(function (entries) {
      ioFired = true;
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    targets.forEach(function (el) { io.observe(el); });

    // Safety net: an animation is never worth hiding clinic information over.
    // The observer reports on every target as soon as it starts, so if nothing
    // has come back at all after a few seconds it is broken — drop the effect
    // and show everything. (Checking the flag rather than just revealing
    // everything keeps the animation intact in the normal case.)
    setTimeout(function () {
      if (ioFired) return;
      io.disconnect();
      targets.forEach(function (el) { el.classList.add('is-in'); });
    }, 3000);
  })();

  /* ---------------------------------------------------------
     links that depend on config
     --------------------------------------------------------- */
  (function links() {
    var greeting = 'Hello ' + (CFG.clinicName || '') + ', I would like to ask about ';

    var fab = $('#waFab');
    if (fab) fab.href = waLink(greeting + 'your services.');

    var direct = $('#waDirect');
    if (direct) direct.href = waLink(greeting + 'your services.');

    // Navigate to the exact pin rather than to a text search of the address —
    // "B.B. Road, Kayakuchi" is ambiguous to Google, the coordinates are not.
    var dir = $('#directionsLink');
    if (dir) {
      var m = CFG.map || {};
      dir.href = (m.lat && m.lng)
        ? 'https://www.google.com/maps/dir/?api=1&destination=' + m.lat + '%2C' + m.lng
        : 'https://www.google.com/maps/dir/?api=1&destination=' +
          encodeURIComponent((CFG.clinicName || '') + ', ' + fullAddress());
    }

    var year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  })();

  /* ---------------------------------------------------------
     opening hours table + open/closed badge
     --------------------------------------------------------- */
  (function hours() {
    var tbody = $('#hoursTable tbody');
    var today = new Date().getDay();

    if (tbody) {
      var order = [1, 2, 3, 4, 5, 6, 0];   // show Monday first
      var rows = '';
      order.forEach(function (d) {
        var sh = shiftsFor(d);
        var text = sh.length
          ? sh.map(function (s) { return to12h(toMinutes(s.from)) + ' – ' + to12h(toMinutes(s.to)); }).join('<br>')
          : '<span class="closed">Closed</span>';
        rows += '<tr' + (d === today ? ' class="is-today"' : '') + '>' +
                  '<th scope="row">' + DAYS[d] + '</th><td>' + text + '</td>' +
                '</tr>';
      });
      tbody.innerHTML = rows;
    }

    var badge = $('#openNow');
    if (badge) {
      var now = new Date();
      var mins = now.getHours() * 60 + now.getMinutes();
      var open = shiftsFor(today).some(function (s) {
        return mins >= toMinutes(s.from) && mins < toMinutes(s.to);
      });

      if (open) {
        badge.textContent = 'Open now';
        badge.className = 'hint is-open';
      } else {
        // find the next time we open
        var next = null;
        for (var i = 0; i < 8 && !next; i++) {
          var d = (today + i) % 7;
          var sh = shiftsFor(d);
          for (var j = 0; j < sh.length; j++) {
            var from = toMinutes(sh[j].from);
            if (i > 0 || from > mins) {
              next = (i === 0 ? 'today' : i === 1 ? 'tomorrow' : DAYS[d]) + ' at ' + to12h(from);
              break;
            }
          }
        }
        badge.textContent = 'Closed now' + (next ? ' · opens ' + next : '');
        badge.className = 'hint is-closed';
      }
    }
  })();

  /* ---------------------------------------------------------
     validation helpers
     --------------------------------------------------------- */
  function setError(el, message) {
    var slot = document.querySelector('[data-err-for="' + el.id + '"]') ||
               document.querySelector('[data-err-for="' + el.name + '"]');
    if (slot) slot.textContent = message || '';
    if (el.setAttribute) el.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  }

  function clearErrors(form) {
    $$('.err', form).forEach(function (e) { e.textContent = ''; });
    $$('[aria-invalid]', form).forEach(function (e) { e.setAttribute('aria-invalid', 'false'); });
  }

  function validPhone(v) { return /^[6-9]\d{9}$/.test(v); }

  // strip anything that is not a digit, and drop a leading 91/0
  function cleanPhone(v) {
    var d = String(v).replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return d.slice(0, 10);
  }

  function focusFirstError(form) {
    var bad = $('[aria-invalid="true"]', form);
    if (bad) {
      bad.focus({ preventScroll: true });
      bad.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  // keep phone inputs to digits only as the user types
  $$('input[type="tel"]').forEach(function (input) {
    input.addEventListener('input', function () {
      var c = cleanPhone(input.value);
      if (input.value !== c) input.value = c;
    });
  });

  function openWhatsApp(text, fallbackEl, panelEl) {
    var url = waLink(text);
    var win = window.open(url, '_blank', 'noopener');
    if (fallbackEl) fallbackEl.href = url;
    if (panelEl) {
      panelEl.hidden = false;
      panelEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    // popup blocked -> navigate this tab instead
    if (!win) window.location.href = url;
  }

  /* ---------------------------------------------------------
     booking form
     --------------------------------------------------------- */
  (function booking() {
    var form = $('#bookForm');
    if (!form) return;

    var dateEl = $('#b_date');
    var timeEl = $('#b_time');
    var hint   = $('#hoursHint');

    // limit the date picker to the bookable window
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var last  = new Date(today);
    last.setDate(last.getDate() + (CFG.bookingWindowDays || 60));
    dateEl.min = toDateInput(today);
    dateEl.max = toDateInput(last);

    function buildSlots() {
      var d = parseDateInput(dateEl.value);
      timeEl.innerHTML = '';

      if (!d) {
        timeEl.appendChild(new Option('Select a date first', ''));
        if (hint) hint.textContent = '';
        return;
      }

      var shifts = shiftsFor(d.getDay());
      if (!shifts.length) {
        timeEl.appendChild(new Option('Closed on ' + DAYS[d.getDay()], ''));
        if (hint) hint.textContent = 'We are closed on ' + DAYS[d.getDay()] + '. Please pick another day.';
        return;
      }

      // if the chosen day is today, hide slots that are too soon
      var now = new Date();
      var isToday = d.getFullYear() === now.getFullYear() &&
                    d.getMonth() === now.getMonth() &&
                    d.getDate() === now.getDate();
      var cutoff = isToday
        ? (now.getHours() * 60 + now.getMinutes() + (CFG.minLeadMinutes || 60))
        : -1;

      var step = CFG.slotMinutes || 30;
      var count = 0;
      timeEl.appendChild(new Option('Select a time', ''));

      shifts.forEach(function (s) {
        var from = toMinutes(s.from), to = toMinutes(s.to);
        for (var t = from; t + step <= to; t += step) {
          if (t < cutoff) continue;
          var label = to12h(t) + ' – ' + to12h(t + step);
          timeEl.appendChild(new Option(label, label));
          count++;
        }
      });

      if (!count) {
        timeEl.innerHTML = '';
        timeEl.appendChild(new Option('No slots left for this day', ''));
        if (hint) hint.textContent = 'No slots left today — please choose the next day, or call us.';
      } else if (hint) {
        hint.textContent = DAYS[d.getDay()] + ': ' + shifts.map(function (s) {
          return to12h(toMinutes(s.from)) + ' – ' + to12h(toMinutes(s.to));
        }).join(', ');
      }
    }

    dateEl.addEventListener('change', function () { buildSlots(); setError(dateEl, ''); });
    buildSlots();

    // "Book a dental appointment" style buttons preselect the service
    $$('[data-preselect]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var want = btn.getAttribute('data-preselect');
        var radio = $$('input[name="service"]', form).filter(function (r) { return r.value === want; })[0];
        if (radio) { radio.checked = true; setError(radio, ''); }
      });
    });

    $$('input[name="service"]', form).forEach(function (r) {
      r.addEventListener('change', function () {
        var slot = document.querySelector('[data-err-for="service"]');
        if (slot) slot.textContent = '';
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors(form);

      var service = (form.querySelector('input[name="service"]:checked') || {}).value || '';
      var nameEl  = $('#b_name'), ageEl = $('#b_age'), sexEl = $('#b_sex'), phoneEl = $('#b_phone');
      var notesEl = $('#b_notes');
      var ok = true;

      if (!service) {
        var slot = document.querySelector('[data-err-for="service"]');
        if (slot) slot.textContent = 'Please choose a service.';
        ok = false;
      }

      var d = parseDateInput(dateEl.value);
      if (!d) ok = setError(dateEl, 'Please choose a date.') && ok;
      else if (!shiftsFor(d.getDay()).length) ok = setError(dateEl, 'We are closed on ' + DAYS[d.getDay()] + '.') && ok;
      else ok = setError(dateEl, '') && ok;

      ok = setError(timeEl, timeEl.value ? '' : 'Please choose a time.') && ok;
      ok = setError(nameEl, nameEl.value.trim().length >= 2 ? '' : 'Please enter the patient name.') && ok;

      var age = parseInt(ageEl.value, 10);
      ok = setError(ageEl, (!isNaN(age) && age >= 0 && age <= 120) ? '' : 'Enter an age between 0 and 120.') && ok;

      ok = setError(sexEl, sexEl.value ? '' : 'Please select.') && ok;

      var phone = cleanPhone(phoneEl.value);
      phoneEl.value = phone;
      ok = setError(phoneEl, validPhone(phone) ? '' : 'Enter a valid 10-digit mobile number.') && ok;

      if (!ok) { focusFirstError(form); return; }

      var lines = [
        '*NEW APPOINTMENT REQUEST*',
        '',
        '*Service:* ' + service,
        '*Preferred date:* ' + prettyDate(d),
        '*Preferred time:* ' + timeEl.value,
        '',
        '*PATIENT DETAILS*',
        '*Name:* ' + nameEl.value.trim(),
        '*Age:* ' + age,
        '*Sex:* ' + sexEl.value,
        '*Contact no.:* +91 ' + phone
      ];
      if (notesEl.value.trim()) lines.push('*Problem / notes:* ' + notesEl.value.trim());
      lines.push('', 'Sent from ' + (CFG.siteUrl || '').replace(/^https?:\/\//, ''));

      openWhatsApp(lines.join('\n'), $('#bookFallback'), $('#bookSent'));
    });
  })();

  /* ---------------------------------------------------------
     medicine order form
     --------------------------------------------------------- */
  (function order() {
    var form = $('#orderForm');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors(form);

      var nameEl = $('#o_name'), phoneEl = $('#o_phone'),
          addrEl = $('#o_address'), itemsEl = $('#o_items');
      var ok = true;

      ok = setError(nameEl, nameEl.value.trim().length >= 2 ? '' : 'Please enter your name.') && ok;

      var phone = cleanPhone(phoneEl.value);
      phoneEl.value = phone;
      ok = setError(phoneEl, validPhone(phone) ? '' : 'Enter a valid 10-digit mobile number.') && ok;

      ok = setError(addrEl, addrEl.value.trim().length >= 5 ? '' : 'Please enter the delivery address.') && ok;

      if (!ok) { focusFirstError(form); return; }

      var del = CFG.delivery || {};
      var lines = [
        '*MEDICINE DELIVERY ORDER*',
        '',
        '*Name:* ' + nameEl.value.trim(),
        '*Contact no.:* +91 ' + phone,
        '*Delivery address:* ' + addrEl.value.trim()
      ];
      lines.push('*Medicines:* ' + (itemsEl.value.trim() || '(prescription photo attached below)'));
      lines.push('', 'I understand delivery is free within ' + (del.radiusKm || 5) +
                 ' km of ' + (del.origin || 'Kayakuchi Bazar') + '.');
      lines.push('', 'Sent from ' + (CFG.siteUrl || '').replace(/^https?:\/\//, ''));

      openWhatsApp(lines.join('\n'), null, null);
    });
  })();

  /* ---------------------------------------------------------
     service worker (offline support)
     --------------------------------------------------------- */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () { /* offline support is optional */ });
    });
  }
})();
