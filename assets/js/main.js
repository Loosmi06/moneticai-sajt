/* =========================================================
   moneticai: main.js (redizajn "soba u zlatnom satu")
   Navigacija, animacije, filteri, FAQ, forme
   Logika je ista kao na sajtu; promene u redizajnu:
   - poruke formi dobijaju data-stanje="ok" / "greska" (boju daje CSS)
   - Escape zatvara mobilni meni
   - lokalni pregled: linkovi tipa /shop rade i kad se sajt otvori
     duplim klikom (file://) ili sa localhost-a
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 0. Lokalni pregled (file:// ili localhost) ----------
     Na pravom sajtu (Cloudflare) adrese su /shop, /vesti...
     Lokalno te adrese ne postoje, pa ih ovde pretvaramo u shop.html,
     vesti.html... Na moneticai.rs se ovaj deo uopšte ne izvršava. */
  var lokalno = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  function lokalnaAdresa(href) {
    var m = /^\/([^?#]*)([?#].*)?$/.exec(href || '');
    if (!m || href.indexOf('//') === 0) return null;
    var p = m[1], ostalo = m[2] || '';
    if (p === '') p = 'index.html';
    else if (/\/$/.test(p)) p += 'index.html';
    else if (!/\.[a-z0-9]+$/i.test(p)) p += '.html';
    return p + ostalo;
  }
  if (lokalno) {
    document.querySelectorAll('a[href^="/"]').forEach(function (a) {
      var nova = lokalnaAdresa(a.getAttribute('href'));
      if (nova) a.setAttribute('href', nova);
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="/"]');
      if (!a) return;
      var nova = lokalnaAdresa(a.getAttribute('href'));
      if (nova) a.setAttribute('href', nova);
    }, true);
  }

  /* ---------- 1. Mobilni meni ---------- */
  var burger = document.querySelector('.nav__burger');
  var mobileMenu = document.querySelector('.mobile-menu');

  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      var open = mobileMenu.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileMenu.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        mobileMenu.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        burger.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && mobileMenu.classList.contains('is-open')) {
        mobileMenu.classList.remove('is-open');
        burger.classList.remove('is-open');
        document.body.style.overflow = '';
      }
    });
  }

  /* ---------- 2. Nav pri skrolovanju ---------- */
  var nav = document.querySelector('.nav');
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 3. Reveal animacije ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var delay = entry.target.dataset.delay || 0;
          setTimeout(function () { entry.target.classList.add('is-in'); }, delay * 1);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 4. FAQ akordeon ---------- */
  document.querySelectorAll('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item');
      var answer = item.querySelector('.faq__a');
      var isOpen = item.classList.contains('is-open');

      var parent = item.parentElement;
      parent.querySelectorAll('.faq__item.is-open').forEach(function (other) {
        if (other !== item) {
          other.classList.remove('is-open');
          other.querySelector('.faq__a').style.maxHeight = null;
          other.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
        }
      });

      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
      answer.style.maxHeight = !isOpen ? answer.scrollHeight + 'px' : null;
    });
  });

  /* ---------- 5. Filteri (shop + vesti) ---------- */
  document.querySelectorAll('[data-filter-group]').forEach(function (group) {
    var targetSel = group.dataset.filterTarget;
    var items = document.querySelectorAll(targetSel + ' [data-cat]');
    var empty = document.querySelector(group.dataset.filterEmpty || '#nema-rezultata');

    group.querySelectorAll('.filter').forEach(function (btn) {
      btn.addEventListener('click', function () {
        group.querySelectorAll('.filter').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        var cat = btn.dataset.cat;
        var visible = 0;

        items.forEach(function (item) {
          var match = cat === 'sve' || item.dataset.cat.split(' ').includes(cat);
          item.style.display = match ? '' : 'none';
          if (match) {
            visible++;
            item.classList.remove('is-in');
            requestAnimationFrame(function () { item.classList.add('is-in'); });
          }
        });
        if (empty) empty.style.display = visible === 0 ? 'block' : 'none';
      });
    });
  });

  /* ---------- 5b. Filter iz URL-a (npr. shop.html#kursevi) ---------- */
  function applyHashFilter() {
    if (!location.hash || location.hash.length < 2) return;
    var hashBtn = document.querySelector('.filter' + location.hash);
    if (!hashBtn) return;
    hashBtn.click();
    setTimeout(function () {
      var grp = hashBtn.closest('[data-filter-group]');
      if (grp) {
        var top = grp.getBoundingClientRect().top + window.scrollY - 110;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    }, 120);
  }
  applyHashFilter();
  window.addEventListener('hashchange', applyHashFilter);

  /* ---------- 6. Supabase klijent (deljen za kontakt formu i newsletter) ----------
     Podešavanje: assets/js/supabase-config.js postavlja
     window.SUPABASE_URL i window.SUPABASE_ANON_KEY sa tvog Supabase
     projekta. Ako ti vrednosti fale (još nisi podesio nalog), forme
     automatski padaju nazad na stari način rada, tako da sajt radi i
     pre nego što podesiš bazu. */
  /* Supabase biblioteka (~210 KB) se više NE učitava na svakoj stranici.
     Učitava se tek kad posetilac krene da popunjava formu (fokus na polje),
     ili najkasnije u trenutku slanja. Tako je svaka stranica brža. */
  var supabasePromise = null;
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function getSupabase() {
    if (supabasePromise) return supabasePromise;
    var base = '/assets/js/';
    supabasePromise = (window.SUPABASE_URL ? Promise.resolve() : loadScript(base + 'supabase-config.js'))
      .then(function () { return window.supabase ? null : loadScript(base + 'supabase.js'); })
      .then(function () {
        if (window.supabase && window.SUPABASE_URL && window.SUPABASE_ANON_KEY
          && window.SUPABASE_URL.indexOf('TVOJ-PROJEKAT') === -1) {
          return window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
        }
        return null;
      })
      .catch(function () { supabasePromise = null; return null; });
    return supabasePromise;
  }
  document.querySelectorAll('#kontakt-forma, [data-newsletter]').forEach(function (f) {
    f.addEventListener('focusin', function () { getSupabase(); }, { once: true });
  });

  /* ---------- 6b. Kontakt forma (čuva poruke u Supabase tabeli "poruke") ---------- */
  var form = document.querySelector('#kontakt-forma');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      form.querySelectorAll('[data-required]').forEach(function (input) {
        var field = input.closest('.field');
        var value = input.value.trim();
        var ok = value.length > 0;

        if (ok && input.type === 'email') {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
        }
        if (ok && input.tagName === 'TEXTAREA') {
          ok = value.length >= 10;
        }
        field.classList.toggle('has-error', !ok);
        if (!ok) valid = false;
      });

      if (!valid) return;

      var ime = (form.querySelector('#ime') || {}).value || '';
      var email = (form.querySelector('#email') || {}).value || '';
      var tema = (form.querySelector('#tema') || {}).value || '';
      var poruka = (form.querySelector('#poruka') || {}).value || '';

      var ok = form.querySelector('.form__ok')
            || (form.parentElement && form.parentElement.querySelector('.form__ok'))
            || document.querySelector('.form__ok');
      var submitBtn = form.querySelector('button[type="submit"]');

      function showSuccess() {
        if (ok) {
          ok.classList.add('is-visible');
          ok.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        form.reset();
        if (window.maiTrack) window.maiTrack('Contact', { content_name: tema });
      }

      if (submitBtn) submitBtn.disabled = true;
      getSupabase().then(function (supabaseClient) {
      if (submitBtn) submitBtn.disabled = false;
      // Fallback: ako Supabase nije podešen, otvori mejl klijent kao ranije
      if (!supabaseClient) {
        var adresa = form.dataset.mailto || 'kontakt@moneticai.rs';
        var subject = encodeURIComponent('moneticai: ' + tema + ' (' + ime + ')');
        var body = encodeURIComponent(
          'Ime: ' + ime + '\nEmail: ' + email + '\nTema: ' + tema + '\n\nPoruka:\n' + poruka
        );
        showSuccess();
        setTimeout(function () {
          var a = document.createElement('a');
          a.href = 'mailto:' + adresa + '?subject=' + subject + '&body=' + body;
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          setTimeout(function () { document.body.removeChild(a); }, 500);
        }, 350);
        return;
      }

      // Glavni put: upis poruke u Supabase tabelu "poruke"
      if (submitBtn) submitBtn.disabled = true;

      supabaseClient
        .from('poruke')
        .insert([{ ime: ime, email: email, tema: tema, poruka: poruka }])
        .then(function (res) {
          if (submitBtn) submitBtn.disabled = false;
          if (res && res.error) {
            alert('Nešto nije u redu, pokušaj ponovo ili piši direktno na ' + (form.dataset.mailto || 'kontakt@moneticai.rs') + '.');
            return;
          }
          showSuccess();
        })
        .catch(function () {
          if (submitBtn) submitBtn.disabled = false;
          alert('Nešto nije u redu, pokušaj ponovo ili piši direktno na ' + (form.dataset.mailto || 'kontakt@moneticai.rs') + '.');
        });
      });
    });

    form.querySelectorAll('[data-required]').forEach(function (input) {
      input.addEventListener('input', function () {
        input.closest('.field').classList.remove('has-error');
      });
    });
  }

  /* ---------- 7. Newsletter forme ("Ostani u toku") ----------
     Email ide na dva mesta:
     1) MailerLite, grupa "Svi pretplatnici" (forma "Futer sajta"),
        šalje se kao pravo slanje forme u skriveni iframe (vidi 7b zašto ne fetch)
     2) Supabase tabela "mailovi", kao rezervna kopija */
  var ML_FOOTER_ACTION = 'https://assets.mailerlite.com/jsonp/2517581/forms/201134071185671914/subscribe';
  function sendFooterToMailerLite(email) {
    try {
      var frameName = 'ml-footer-frame';
      if (!document.getElementsByName(frameName).length) {
        var fr = document.createElement('iframe');
        fr.name = frameName;
        fr.style.display = 'none';
        fr.setAttribute('aria-hidden', 'true');
        document.body.appendChild(fr);
      }
      var f = document.createElement('form');
      f.method = 'post';
      f.action = ML_FOOTER_ACTION;
      f.target = frameName;
      f.style.display = 'none';
      [['fields[email]', email], ['ml-submit', '1'], ['anticsrf', 'true']].forEach(function (pair) {
        var i = document.createElement('input');
        i.type = 'hidden'; i.name = pair[0]; i.value = pair[1];
        f.appendChild(i);
      });
      document.body.appendChild(f);
      f.submit();
      setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 3000);
    } catch (err) {}
  }
  document.querySelectorAll('[data-newsletter]').forEach(function (nl) {
    nl.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = nl.querySelector('input[type="email"]');
      var msg = nl.parentElement.querySelector('[data-newsletter-msg]');
      var value = (input.value || '').trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      var submitBtn = nl.querySelector('button[type="submit"]');

      if (!valid) {
        if (msg) {
          msg.textContent = 'Unesi ispravnu email adresu.';
          msg.setAttribute('data-stanje', 'greska');
          msg.style.opacity = '1';
        }
        return;
      }

      function showSuccess() {
        if (msg) {
          msg.textContent = 'Hvala, prijavljen si! Javljamo ti se sa najvažnijim AI novostima i korisnim promptovima.';
          msg.setAttribute('data-stanje', 'ok');
          msg.style.opacity = '1';
        }
        nl.reset();
        if (window.maiTrack) window.maiTrack('Lead', { content_name: 'Newsletter' });
      }

      sendFooterToMailerLite(value);

      if (submitBtn) submitBtn.disabled = true;
      getSupabase().then(function (supabaseClient) {
      if (submitBtn) submitBtn.disabled = false;
      // Fallback: ako Supabase nije podešen, samo prikaži poruku (kao ranije)
      if (!supabaseClient) {
        showSuccess();
        return;
      }

      if (submitBtn) submitBtn.disabled = true;

      supabaseClient
        .from('mailovi')
        .insert([{ email: value }])
        .then(function (res) {
          if (submitBtn) submitBtn.disabled = false;
          // Ako email već postoji (23505 = duplikat), i dalje je uspeh za korisnika
          if (res && res.error && res.error.code !== '23505') {
            if (msg) {
              msg.textContent = 'Nešto nije u redu, pokušaj ponovo malo kasnije.';
              msg.setAttribute('data-stanje', 'greska');
              msg.style.opacity = '1';
            }
            return;
          }
          showSuccess();
        })
        .catch(function () {
          if (submitBtn) submitBtn.disabled = false;
          if (msg) {
            msg.textContent = 'Nešto nije u redu, pokušaj ponovo malo kasnije.';
            msg.setAttribute('data-stanje', 'greska');
            msg.style.opacity = '1';
          }
        });
      });
    });
  });

  /* ---------- 7b. MailerLite forme (e-book) ----------
     Napomena: MailerLite-ov endpoint za forme (jsonp/.../subscribe) ne
     prihvata pozive poslate preko fetch(), vraća grešku 503. Zato mora
     da se šalje kao pravo slanje forme (kao kad bi korisnik sam kliknuo
     submit), samo u skriveni iframe da se stranica ne osveži. Isti
     pristup koristi i MailerLite-ov zvanični embed kod. */
  (function () {
    var ML_FRAME = 'ml-hidden-frame';
    var mlForms = document.querySelectorAll('[data-mailerlite]');
    if (!mlForms.length) return;

    if (!document.getElementsByName(ML_FRAME).length) {
      var frame = document.createElement('iframe');
      frame.name = ML_FRAME;
      frame.style.display = 'none';
      frame.setAttribute('aria-hidden', 'true');
      document.body.appendChild(frame);
    }

    mlForms.forEach(function (nl) {
      nl.setAttribute('target', ML_FRAME);

      nl.addEventListener('submit', function (e) {
        var input = nl.querySelector('input[type="email"]');
        var msg = nl.parentElement.querySelector('[data-newsletter-msg]');
        var value = (input.value || '').trim();
        var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

        if (!valid) {
          e.preventDefault();
          if (msg) {
            msg.textContent = 'Unesi ispravnu email adresu.';
            msg.setAttribute('data-stanje', 'greska');
            msg.style.opacity = '1';
          }
          return;
        }

        // Ne pozivamo e.preventDefault(): forma se stvarno šalje,
        // samo u skriveni iframe (target="ml-hidden-frame"), pa se
        // stranica ne osvežava i MailerLite je prihvata.
        if (msg) {
          var leadMagnet = nl.getAttribute('data-lead-magnet') || 'Tvoj vodič';
          msg.textContent = 'Uspešno si se prijavio. ' + leadMagnet + ' upravo stiže na tvoj email 📩\n\nNe vidiš ga za par minuta? Proveri spam ili promocije folder, ponekad tu zna da se sakrije.';
          msg.setAttribute('data-stanje', 'ok');
          msg.style.opacity = '1';
        }
        if (window.maiTrack) {
          window.maiTrack('Lead', { content_name: nl.getAttribute('data-lead-magnet') || document.title });
        }
        setTimeout(function () { nl.reset(); }, 50);
      });
    });
  })();

  /* ---------- 7c. Poruka kad obavezan checkbox saglasnosti nije čekiran ----------
     Bez ovoga browser potpuno tiho blokira slanje forme (prikaže samo
     svoj podrazumevani baloončić, često na engleskom, lako se ne
     primeti), a korisnik ne vidi nikakvu poruku na sajtu i misli da
     je nešto pokvareno. */
  document.querySelectorAll('form .consent input[type="checkbox"][required]').forEach(function (cb) {
    cb.addEventListener('invalid', function (e) {
      e.preventDefault();
      var form = cb.closest('form');
      var msg = form && form.parentElement && form.parentElement.querySelector('[data-newsletter-msg]');
      if (msg) {
        msg.textContent = 'Označi kvadratić da se slažeš sa slanjem mejlova, pa pošalji ponovo.';
        msg.setAttribute('data-stanje', 'greska');
        msg.style.opacity = '1';
        msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  /* ---------- 8. Godina u footeru ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- 9. Aktivan link u navigaciji ---------- */
  function normPath(v) {
    v = (v || '').toLowerCase().split('#')[0].split('?')[0];
    v = v.replace(/\/+$/, '').replace(/(^|\/)(kviz)\/index(\.html)?$/, '$1$2');  // podstranice u svom folderu
    v = v.split('/').pop() || '';            // poslednji deo adrese (radi i lokalno)
    v = v.replace(/\.html$/, '');
    return (v === '' || v === 'index') ? '/' : v;
  }
  var path = normPath(location.pathname);
  document.querySelectorAll('.nav__links a, .mobile-menu nav a').forEach(function (a) {
    var href = a.getAttribute('href') || '';
    if (href.indexOf('://') > -1 || href.charAt(0) === '#') return;
    if (normPath(href) === path) {
      a.classList.add('is-active');
      a.setAttribute('aria-current', 'page');
    }
  });
})();
