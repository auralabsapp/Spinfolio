// Effets de la page d'accueil (index.html) et de la page Spinfolio Deluxe (deluxe/) : apparition au défilement, vidéos,
// parallaxe et vinyle du héros, inclinaison des téléphones, trio épinglé, onglets, étapes Deluxe, nuancier des thèmes.
// Chaque bloc vérifie que ses éléments existent : une page peut n'en contenir qu'une partie.
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Apparition douce au défilement
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('in'); }); }

  // Vignettes animées (écoute sur platine) : lues seulement à l'écran, jamais en mouvement réduit ; sans JavaScript, l'image fixe
  // (poster) reste affichée
  var clips = [].slice.call(document.querySelectorAll('video[data-play]'));
  if (clips.length && 'IntersectionObserver' in window && !reduced) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { v.pause(); }
      });
    }, { threshold: .25 });
    clips.forEach(function (v) { vio.observe(v); });
  }

  // Héros visible ? Hors écran, ni parallaxe ni vinyle ne travaillent : moins de calculs pendant le défilement ailleurs
  var heroVisible = true;
  // Parallaxe du héros : chaque téléphone se décale à sa vitesse
  var layers = [].slice.call(document.querySelectorAll('[data-speed]'));
  if (layers.length && !reduced) {
    var ticking = false;
    // `translate` (propriété indépendante de `transform`) : n'interfère pas avec les rotations en CSS
    function frame() {
      if (!heroVisible) { ticking = false; return; }
      var y = Math.min(window.scrollY, 900);
      layers.forEach(function (el) {
        el.style.translate = '0 ' + (y * parseFloat(el.dataset.speed) * -1) + 'px';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  }


  // 1. Vinyle du héros : tourne lentement, accélère quand on fait défiler puis ralentit
  var vinyl = document.getElementById('vinyl-img');
  if (vinyl && !reduced && vinyl.animate) {
    var spin = vinyl.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 34000, iterations: Infinity });
    var lastY = window.scrollY, rate = 1, ticking2 = false;
    function eased() {
      if (!heroVisible) { spin.playbackRate = 1; ticking2 = false; return; }
      var dy = Math.abs(window.scrollY - lastY); lastY = window.scrollY;
      var target = 1 + Math.min(dy * 0.35, 7);
      rate += (target - rate) * 0.18;
      spin.playbackRate = rate;
      if (rate > 1.02 || dy > 0) requestAnimationFrame(eased); else { spin.playbackRate = 1; ticking2 = false; }
    }
    window.addEventListener('scroll', function () { if (!ticking2) { ticking2 = true; requestAnimationFrame(eased); } }, { passive: true });
  }

  var heroEl = document.querySelector('.hero');
  if (heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      heroVisible = e[0].isIntersecting;
      if (typeof spin !== 'undefined' && spin) { if (heroVisible) spin.play(); else spin.pause(); }
    }).observe(heroEl);
  }

  // 3. Inclinaison 3D des téléphones au survol (souris seulement) + reflet qui suit le pointeur
  if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.phone').forEach(function (ph) {
      ph.addEventListener('pointermove', function (e) {
        var r = ph.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width * 2 - 1, py = (e.clientY - r.top) / r.height * 2 - 1;
        var rx = -py * 7, ry = px * 9, a = Math.hypot(rx, ry);
        ph.style.rotate = a < .05 ? 'none' : rx.toFixed(3) + ' ' + ry.toFixed(3) + ' 0 ' + a.toFixed(2) + 'deg';
        ph.style.setProperty('--mx', ((px + 1) * 50) + '%');
        ph.style.setProperty('--my', ((py + 1) * 50) + '%');
        ph.classList.add('tilting');
      });
      ph.addEventListener('pointerleave', function () { ph.style.rotate = 'none'; ph.classList.remove('tilting'); });
    });
  }

  // 8. Trio d'écoute épinglé : la page reste en place et les trois écrans défilent horizontalement.
  //    Navigateur récent : le CSS pilote tout (voir `animation-timeline`), le script ne fait que mesurer la distance.
  //    Sinon : repli en JavaScript, un seul calcul par image (aucune lecture de géométrie pendant le défilement).
  var pin = document.getElementById('pin');
  if (pin && !reduced) {
    var track = pin.querySelector('.pin-track');
    var cssDriven = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: view()'));
    var figs = Array.prototype.slice.call(track.querySelectorAll('figure')), spread = false;
    var pinDist = 0, pinTop = 0, pinFrame = 0, lastWidth = 0;
    var measure = function () {
      lastWidth = window.innerWidth;
      // Remise à zéro (changement de largeur : on peut passer d'un mode à l'autre)
      pin.classList.remove('spread'); track.style.transform = '';
      figs.forEach(function (f) { f.style.transform = ''; f.querySelector('figcaption').style.opacity = ''; });
      pin.classList.add('on'); pin.style.removeProperty('--pin-dist');
      spread = window.innerWidth >= 1100;
      if (spread) {
        // Assez large pour les trois côte à côte : l'écart se fait sur une distance de défilement fixe
        pin.classList.add('spread'); pinDist = 600;
      } else {
        pinDist = track.scrollWidth - window.innerWidth;
        if (pinDist < 40) { pin.classList.remove('on'); pinDist = 0; return; }
      }
      pin.style.setProperty('--pin-dist', pinDist + 'px');
      pinTop = pin.getBoundingClientRect().top + window.scrollY;
      if (!cssDriven) slide();
    };
    var slide = function () {
      pinFrame = 0;
      if (!pinDist) return;
      var p = Math.min(1, Math.max(0, (window.scrollY - pinTop) / pinDist));
      if (spread) {
        // Même courbe que le CSS (ease-in-out), appliquée par figure
        var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, d = 344 * (1 - e);
        figs[0].style.transform = 'translate3d(' + d + 'px,0,0)';
        figs[1].style.transform = 'rotate(' + (-6 * (1 - e)) + 'deg) scale(' + (.95 + .05 * e) + ')';
        figs[2].style.transform = 'translate3d(' + (-d) + 'px,0,0) rotate(' + (6 * (1 - e)) + 'deg)';
        var c = Math.min(1, Math.max(0, (p - .6) / .4));
        figs.forEach(function (f) { f.querySelector('figcaption').style.opacity = c; });
        return;
      }
      track.style.transform = 'translate3d(' + (-p * pinDist) + 'px,0,0)';
    };
    if (!cssDriven) {
      window.addEventListener('scroll', function () { if (!pinFrame) pinFrame = requestAnimationFrame(slide); }, { passive: true });
    }
    // Seule la largeur compte : la barre d'adresse de Safari qui se replie ne change que la hauteur
    window.addEventListener('resize', function () { if (window.innerWidth !== lastWidth) measure(); });
    // Les images au-dessus peuvent changer la position du bloc en se chargeant
    window.addEventListener('load', measure);
    measure();
  }

  // Sélecteur de mode d'affichage
  function swapTo(container, id) {
    container.querySelectorAll('[data-id]').forEach(function (el) { el.classList.toggle('on', el.dataset.id === id); });
  }
  // Chaque groupe d'onglets pilote sa propre cible (data-target, « modes » par défaut) : les affichages de la
  // Collection et les chapitres des Statistiques ne s'influencent pas.
  document.querySelectorAll('.tabs').forEach(function (group) {
    var target = document.getElementById(group.dataset.target || 'modes');
    group.querySelectorAll('button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        group.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        swapTo(target, btn.dataset.shot);
      });
    });
  });

  // Premium : l'écran du téléphone suit l'étape visible
  var phone = document.getElementById('premium-phone');
  var steps = document.querySelectorAll('.step');
  if (phone && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          steps.forEach(function (s) { s.classList.toggle('active', s === e.target); });
          swapTo(phone, e.target.dataset.shot);
          setDuo('duo' in e.target.dataset ? e.target : null);
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { so.observe(s); });
    // Étape à deux écrans : passé le milieu de l'étape (au centre de l'écran), le second téléphone passe
    // devant ; en remontant, le premier revient. Suit le défilement, sans minuteur.
    var sticky = phone.parentElement, duoStep = null, duoTick = false;
    function updateDuo() {
      duoTick = false;
      if (!duoStep) return;
      var r = duoStep.getBoundingClientRect();
      sticky.classList.toggle('flip', (window.innerHeight / 2 - r.top) / r.height > .5);
    }
    function setDuo(step) {
      duoStep = step;
      sticky.classList.toggle('duo', !!step);
      if (step) updateDuo(); else sticky.classList.remove('flip');
    }
    window.addEventListener('scroll', function () {
      if (duoStep && !duoTick) { duoTick = true; requestAnimationFrame(updateDuo); }
    }, { passive: true });
    if (steps[0]) steps[0].classList.add('active');
  } else { steps.forEach(function (s) { s.classList.add('active'); }); }

  // Thèmes : l'écran touché ou survolé passe devant et son nom s'affiche
  var fan = document.getElementById('fan'), label = document.getElementById('theme-name');
  var cards = fan ? fan.querySelectorAll('.phone') : [];
  function pick(card) {
    cards.forEach(function (c) { c.classList.toggle('sel', c === card); });
    label.textContent = card.dataset.label;
  }
  cards.forEach(function (c) {
    c.addEventListener('pointerenter', function () { pick(c); });
    c.addEventListener('focus', function () { pick(c); });
    c.addEventListener('click', function () { pick(c); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c); } });
  });
})();
