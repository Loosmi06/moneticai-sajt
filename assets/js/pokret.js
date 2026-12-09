/* =========================================================
   moneticai: pokret.js
   Pokret i sitne animacije novog dizajna ("čist zlatni sat").
   Svaki deo radi samo ako na stranici postoji njegov element,
   pa se isti fajl učitava na svim stranicama.
   Kad posetilac u sistemu uključi "smanji pokret", sve staje.
   ========================================================= */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function mq(q) { return window.matchMedia ? window.matchMedia(q) : { matches: false }; }
  var smanjen = mq('(prefers-reduced-motion: reduce)').matches;
  var fino = mq('(hover: hover) and (pointer: fine)').matches;
  var imaIO = 'IntersectionObserver' in window;

  function naEkranu(el, cb, opcije) {
    if (!el) return;
    if (!imaIO) { cb(true); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { cb(e.isIntersecting); });
    }, opcije || {}).observe(el);
  }

  /* ---------- 1. Odsjaj koji obiđe prsten sa robotom ---------- */
  (function () {
    var sjaj = $$('.prsten__sjaj');
    if (!sjaj.length || smanjen) return;
    function pokreni(svg) { svg.classList.remove('radi'); void svg.getBoundingClientRect(); svg.classList.add('radi'); }
    sjaj.forEach(function (svg) { setTimeout(function () { pokreni(svg); }, 900); });
    /* dugme sa data-sjaj ponovo pokreće odsjaj kad pređeš mišem preko njega */
    $$('[data-sjaj]').forEach(function (d) {
      d.addEventListener('mouseenter', function () { sjaj.forEach(pokreni); });
    });
  })();

  /* ---------- 2. Petlje (traka sa alatima) rade samo dok su na ekranu ---------- */
  $$('.traka').forEach(function (t) {
    naEkranu(t, function (v) { t.classList.toggle('is-paused', !v); }, { rootMargin: '60px 0px' });
  });

  /* ---------- 3. Brojke u hero delu (0 EUR pada sa 99 na 0) ---------- */
  (function () {
    var kutija = $('[data-stats]');
    var brojevi = $$('[data-count-to]');
    if (!kutija || !brojevi.length || smanjen) return;
    var gotovo = false;
    function vrti(el) {
      var od = parseFloat(el.getAttribute('data-count-from') || '0');
      var doo = parseFloat(el.getAttribute('data-count-to'));
      var start = 0, trajanje = 1500;
      function korak(t) {
        if (!start) start = t;
        var p = Math.min(1, (t - start) / trajanje), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(od + (doo - od) * e);
        if (p < 1) requestAnimationFrame(korak);
      }
      requestAnimationFrame(korak);
    }
    brojevi.forEach(function (el) { el.textContent = el.getAttribute('data-count-from') || '0'; });
    naEkranu(kutija, function (v) {
      if (!v || gotovo) return;
      gotovo = true;
      setTimeout(function () { brojevi.forEach(vrti); }, 500);
    });
  })();

  /* ---------- 4. Vodiči: kucaju se pravi kodovi iz "99 skrivenih kodova" ---------- */
  (function () {
    var kutija = $('[data-codes]');
    if (!kutija || smanjen) return;
    var kucano = $('[data-typed]', kutija);
    var znacenje = $('[data-meaning]', kutija);
    var spisak = [
      ['eli5', 'objasni mi kao da imam 5 godina'],
      ['hook', 'kreiraj snažan hook'],
      ['stepbystep', 'objasni korak po korak'],
      ['human', 'piši prirodno, kao čovek'],
      ['brief', 'daj najkraći mogući odgovor']
    ];
    var idx = 0, poz = spisak[0][0].length, faza = 'drzi', tajmer = 0, radi = false;
    function tik() {
      var rec = spisak[idx][0], cekaj = 95;
      if (faza === 'kucaj') {
        poz++; kucano.textContent = rec.slice(0, poz);
        if (poz >= rec.length) { faza = 'pokazi'; cekaj = 260; }
      } else if (faza === 'pokazi') {
        znacenje.textContent = spisak[idx][1];
        znacenje.classList.remove('is-hidden');
        faza = 'drzi'; cekaj = 2300;
      } else if (faza === 'drzi') {
        znacenje.classList.add('is-hidden');
        faza = 'brisi'; cekaj = 320;
      } else {
        poz--; kucano.textContent = rec.slice(0, poz); cekaj = 38;
        if (poz <= 0) { faza = 'kucaj'; idx = (idx + 1) % spisak.length; cekaj = 380; }
      }
      tajmer = setTimeout(tik, cekaj);
    }
    naEkranu(kutija, function (v) {
      if (v && !radi) { radi = true; tajmer = setTimeout(tik, 1200); }
      else if (!v && radi) { radi = false; clearTimeout(tajmer); }
    });
  })();

  /* ---------- 5. Kurs: 7 dana se pale redom ---------- */
  (function () {
    var kutija = $('[data-days]');
    if (!kutija) return;
    var cvorovi = $$('.dani__cvor', kutija);
    var oznaka = $('[data-day-label]', kutija);
    var tema = $('[data-day-topic]', kutija);
    var teme = ['Brend i ideja', 'Logo i vizuelni identitet', 'Prva landing stranica', 'Instagram i prve 3 objave', 'Profesionalni AI vizuali', 'Automatski odgovor na poruke', 'Email lista i prvi email'];
    var d = 0, tajmer = 0, radi = false;
    function crtaj() {
      cvorovi.forEach(function (c, i) { c.classList.toggle('on', i <= d); c.classList.toggle('now', i === d); });
      kutija.style.setProperty('--p', (d / (cvorovi.length - 1)).toFixed(3));
      oznaka.textContent = 'Dan ' + (d + 1) + ':';
      tema.textContent = teme[d];
    }
    function tik() {
      if (d < cvorovi.length - 1) { d++; crtaj(); tajmer = setTimeout(tik, 1350); }
      else { tajmer = setTimeout(function () { d = 0; crtaj(); tajmer = setTimeout(tik, 1350); }, 2600); }
    }
    crtaj();
    if (smanjen) return;
    naEkranu(kutija, function (v) {
      if (v && !radi) { radi = true; tajmer = setTimeout(tik, 1100); }
      else if (!v && radi) { radi = false; clearTimeout(tajmer); }
    });
  })();

  /* ---------- 6. Vesti: šum koji se slaže u naslov ---------- */
  (function () {
    var kutija = $('[data-signal]');
    if (!kutija || smanjen) return;
    var tekst = $('[data-signal-text]', kutija);
    var sum = $('.noise', tekst);
    var tag = $('[data-signal-tag]', kutija);
    var datum = $('[data-signal-date]', kutija);
    var vesti = [
      { t: 'Apple razmatrao zamenu 5.000 radnika podrške AI-jem', g: 'Biznis', d: '09.10.2026.' },
      { t: 'Google pušta Gemini agenta sa sopstvenom email adresom', g: 'Alati', d: '08.10.2026.' },
      { t: 'USA Today tuži OpenAI za preko 250 miliona dolara', g: 'Regulativa', d: '08.10.2026.' }
    ];
    var znaci = 'ABCDEFGHIJKLMNOPRSTUVZČĆŠĐŽ#%&*+=<>/0123456789';
    var i = 1, tajmer = 0, raf = 0, radi = false;
    function pokazi(v) {
      tag.textContent = v.g; datum.textContent = v.d;
      var cilj = v.t, start = performance.now(), trajanje = 950, posl = 0;
      cancelAnimationFrame(raf);
      function kadar(sad) {
        var p = Math.min(1, (sad - start) / trajanje);
        if (sad - posl > 45 || p >= 1) {
          posl = sad;
          var n = Math.floor(p * cilj.length), ostatak = '';
          for (var k = n; k < cilj.length; k++) ostatak += cilj.charAt(k) === ' ' ? ' ' : znaci.charAt((Math.random() * znaci.length) | 0);
          tekst.firstChild.nodeValue = cilj.slice(0, n);
          sum.textContent = p >= 1 ? '' : ostatak;
        }
        if (p < 1) raf = requestAnimationFrame(kadar);
      }
      raf = requestAnimationFrame(kadar);
    }
    function petlja() { pokazi(vesti[i]); i = (i + 1) % vesti.length; tajmer = setTimeout(petlja, 4300); }
    naEkranu(kutija, function (v) {
      if (v && !radi) { radi = true; tajmer = setTimeout(petlja, 2600); }
      else if (!v && radi) { radi = false; clearTimeout(tajmer); cancelAnimationFrame(raf); sum.textContent = ''; }
    });
  })();

  /* ---------- 7. Prsten od 7 dana oko korice ---------- */
  (function () {
    var dial = $('[data-dial]');
    if (!dial) return;
    var cvorovi = $$('.dial__node', dial);
    var natpis = $('.dial__cap');
    var dan = $('[data-dial-day]');
    var tema = $('[data-dial-topic]');
    var teme = (dial.getAttribute('data-teme') || '').split('|');
    var gotovoTekst = dial.getAttribute('data-gotovo') || '';
    var k = 0, tajmer = 0, radi = false;
    function poluprecnik() {
      /* čvorovi sede tačno na luku: poluprečnik luka je 46% širine prstena */
      dial.style.setProperty('--r', Math.round(dial.getBoundingClientRect().width * 0.46) + 'px');
    }
    poluprecnik();
    window.addEventListener('resize', poluprecnik);
    function crtaj(gotovo) {
      cvorovi.forEach(function (c, i) {
        c.classList.toggle('on', gotovo || i <= k);
        c.classList.toggle('now', !gotovo && i === k);
      });
      dial.style.setProperty('--p', gotovo ? 1 : ((k + 1) / cvorovi.length).toFixed(4));
      dial.classList.toggle('done', !!gotovo);
      if (dan && tema) {
        dan.textContent = gotovo ? 'Gotovo' : 'Dan ' + (k + 1);
        tema.textContent = gotovo ? gotovoTekst : (teme[k] || '');
        if (natpis && !smanjen) { natpis.classList.remove('flip'); void natpis.offsetWidth; natpis.classList.add('flip'); }
      }
    }
    function tik() {
      if (k < cvorovi.length - 1) { k++; crtaj(false); tajmer = setTimeout(tik, 1150); }
      else {
        crtaj(true);
        tajmer = setTimeout(function () { k = 0; crtaj(false); tajmer = setTimeout(tik, 1150); }, 2700);
      }
    }
    if (smanjen) { crtaj(true); return; }
    crtaj(false);
    naEkranu(dial, function (v) {
      if (v && !radi) { radi = true; tajmer = setTimeout(tik, 1500); }
      else if (!v && radi) { radi = false; clearTimeout(tajmer); }
    });
  })();

  /* ---------- 8. Prepisivač ili AI nastavnik: dva razgovora u petlji ---------- */
  (function () {
    var duo = $('[data-duo]');
    if (!duo) return;
    var scenaA = $('[data-scene="a"]', duo);
    var scenaB = $('[data-scene="b"]', duo);
    function deca(s) { return Array.prototype.slice.call(s.children); }
    function ocisti(s) { deca(s).forEach(function (el) { el.classList.remove('on', 'struck'); }); }
    function rezim(dobro) {
      duo.classList.toggle('is-good', dobro);
      scenaA.classList.toggle('is-off', dobro);
      scenaB.classList.toggle('is-off', !dobro);
    }
    if (smanjen || !imaIO) {
      rezim(true);
      deca(scenaB).forEach(function (el) { if (!el.classList.contains('msg--typing')) el.classList.add('on'); });
      return;
    }
    var koraci = [];
    function dodaj(fn, cekaj) { koraci.push({ fn: fn, cekaj: cekaj }); }
    function scena(s) {
      deca(s).forEach(function (el) {
        var cekaj = +(el.getAttribute('data-wait') || 900);
        if (el.classList.contains('msg--typing')) {
          dodaj(function () { el.classList.add('on'); }, cekaj);
          dodaj(function () { el.classList.remove('on'); }, 0);
        } else if (el.hasAttribute('data-strike')) {
          dodaj(function () { el.classList.add('on'); }, cekaj);
          dodaj(function () { el.classList.add('struck'); }, 700);
        } else {
          dodaj(function () { el.classList.add('on'); }, cekaj);
        }
      });
    }
    dodaj(function () { ocisti(scenaA); rezim(false); }, 650);
    dodaj(function () { ocisti(scenaB); }, 0);
    scena(scenaA);
    dodaj(function () { rezim(true); }, 650);
    scena(scenaB);
    var i = 0, tajmer = 0, radi = false;
    function vrti() { var k = koraci[i]; k.fn(); i = (i + 1) % koraci.length; tajmer = setTimeout(vrti, k.cekaj); }
    naEkranu(duo, function (v) {
      if (v && !radi) { radi = true; tajmer = setTimeout(vrti, 350); }
      else if (!v && radi) { radi = false; clearTimeout(tajmer); }
    }, { threshold: 0.35 });
  })();

  /* ---------- 9. Starter kit: stavke se pale jedna po jedna ---------- */
  (function () {
    var kit = $('[data-kit]');
    if (!kit) return;
    var stavke = $$('.kit__item:not(.kit__item--plus)', kit);
    var plus = $('.kit__item--plus', kit);
    var n = $('[data-kit-n]', kit);
    function postavi(k) {
      stavke.forEach(function (s, i) { s.classList.toggle('on', i < k); });
      if (plus) plus.classList.toggle('on', k >= stavke.length);
      kit.style.setProperty('--k', k);
      if (n) n.textContent = k;
    }
    if (smanjen || !imaIO) { postavi(stavke.length); return; }
    postavi(0);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.disconnect();
        var k = 0;
        (function korak() { k++; postavi(k); if (k < stavke.length) setTimeout(korak, 260); })();
      });
    }, { threshold: 0.3 });
    io.observe(kit);
  })();

  /* ---------- 10. Plan po danima: kartice ulaze, dan se pali na sredini ekrana ---------- */
  (function () {
    var tl = $('[data-tl]');
    if (!tl) return;
    var stavke = $$('.tl__item', tl);
    if (smanjen || !imaIO) {
      stavke.forEach(function (s) { s.classList.add('seen', 'lit'); });
      tl.style.setProperty('--p', 1);
      return;
    }
    var videno = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); videno.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    var posl = 0;
    var upaljeno = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var broj = +e.target.getAttribute('data-n');
        for (var i = 0; i < broj; i++) stavke[i].classList.add('lit');
        if (broj > posl) { posl = broj; tl.style.setProperty('--p', ((broj - 1) / (stavke.length - 1)).toFixed(3)); }
      });
    }, { rootMargin: '-46% 0px -46% 0px' });
    stavke.forEach(function (s) { videno.observe(s); upaljeno.observe(s); });
  })();

  /* ---------- 11. Lepljivo dugme na telefonu: vidi se kad nijedna forma nije na ekranu ---------- */
  (function () {
    var traka = $('.sticky-cta');
    if (!traka || !imaIO) return;
    var vidljivi = [];
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = vidljivi.indexOf(e.target);
        if (e.isIntersecting && i < 0) vidljivi.push(e.target);
        if (!e.isIntersecting && i > -1) vidljivi.splice(i, 1);
      });
      var ukljuci = vidljivi.length === 0;
      traka.classList.toggle('is-on', ukljuci);
      traka.setAttribute('aria-hidden', ukljuci ? 'false' : 'true');
      var a = $('a', traka); if (a) a.tabIndex = ukljuci ? 0 : -1;
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('form[data-mailerlite]').forEach(function (f) { io.observe(f); });
    var hero = document.getElementById('preuzmi'); if (hero) io.observe(hero);
    var futer = $('.footer'); if (futer) io.observe(futer);
  })();

  /* ---------- 12. Istaknuta korica se naginje prema kursoru (samo računar) ---------- */
  if (fino && !smanjen) {
    $$('[data-tilt]').forEach(function (k) {
      k.addEventListener('pointermove', function (e) {
        var r = k.getBoundingClientRect();
        k.style.setProperty('--tx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
        k.style.setProperty('--ty', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
      });
      k.addEventListener('pointerleave', function () { k.style.setProperty('--tx', 0); k.style.setProperty('--ty', 0); });
    });
  }

  /* ---------- Video robota u prstenu (samo gde video sa providnom pozadinom radi) ---------- */
  (function () {
    var v = document.querySelector('.prsten__video');
    if (!v) return;
    var ua = navigator.userAgent;
    var safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|Android|Firefox|FxiOS/.test(ua);
    var ios = /iPhone|iPad|iPod/.test(ua);
    var ok = v.canPlayType('video/webm; codecs="vp9"');
    if (safari || ios || !ok || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { v.remove(); return; }
    v.addEventListener('playing', function () { v.parentNode.classList.add('video-radi'); }, { once: true });
    v.src = v.getAttribute('data-src');
    var p = v.play(); if (p && p.catch) p.catch(function () { v.remove(); });
  })();
})();
