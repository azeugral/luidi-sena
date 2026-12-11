(function () {
  var d = document, WA = '5511985114591';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: parede de troféus ----------
     Três placas de premiação na parede: no centro a peça da vez, nas laterais a
     anterior e a próxima. A cada 5 s as placas saem da parede uma a uma, recebem
     a peça seguinte e voltam; a do centro abre em close no detalhe e afasta até
     a peça inteira (~1,3 s). Toque no centro avança, nas laterais vai para ela.
     Só transform/opacity. */
  var hero = d.getElementById('inicio');
  var OBRAS_H = [{"n": "aguia", "fx": 0.56, "fy": 0.34, "z": 2.0, "l1": "1º lugar · Oriental", "l2": "Insight Tattoo Convenção · RJ 2023", "alt": "Águia e serpente coloridas em estilo oriental, tatuadas na coxa"}, {"n": "leao", "fx": 0.5, "fy": 0.42, "z": 1.9, "l1": "Fechamento de costas", "l2": "Leão em preto e cinza", "alt": "Leão em preto e cinza fechando as costas inteiras"}, {"n": "adaga", "fx": 0.46, "fy": 0.4, "z": 2.0, "l1": "1º lugar · Old School", "l2": "Insight Tattoo Convenção · RJ 2023", "alt": "Adaga atravessando uma águia, old school colorido na perna"}, {"n": "onca", "fx": 0.5, "fy": 0.36, "z": 1.9, "l1": "Fechamento de costas", "l2": "Onça-pintada em preto e cinza", "alt": "Onça-pintada em preto e cinza fechando as costas de uma cliente"}, {"n": "hannya", "fx": 0.5, "fy": 0.42, "z": 1.9, "l1": "Oriental · 7 h 43 min", "l2": "Paraguay Tattoo Fest 2023", "alt": "Máscara hannya vermelha e serpentes tatuadas no peito"}, {"n": "tigre", "fx": 0.5, "fy": 0.4, "z": 1.9, "l1": "Do zero ao fechamento", "l2": "Tigre nas costas", "alt": "Tigre entre folhagens fechando as costas"}, {"n": "gueixa", "fx": 0.5, "fy": 0.4, "z": 1.9, "l1": "Categoria ArtFusion", "l2": "Paraguay Tattoo Fest 2024", "alt": "Gueixa colorida com máscara de tigre tatuada no antebraço"}, {"n": "peito", "fx": 0.5, "fy": 0.5, "z": 1.8, "l1": "Fechamento de peito", "l2": "Feito em 2 sessões", "alt": "Fechamento de peito com Cristo, leão, asas e rosário"}, {"n": "fenix", "fx": 0.5, "fy": 0.45, "z": 1.9, "l1": "Categoria Oriental Moderno", "l2": "Convenção em Taboão da Serra · 2024", "alt": "Fênix azul entre peônias vermelhas tatuada no antebraço"}, {"n": "tengu", "fx": 0.45, "fy": 0.35, "z": 1.9, "l1": "Tatuagem premiada", "l2": "Convenção Mafia Tattoo · 2023", "alt": "Tengu vermelho com nuvens, oriental colorido no braço"}];
  var CICLO = 5000, N = OBRAS_H.length, pos = 0;
  var parede = d.getElementById('parede');
  /* altura livre da parede -> tamanho das placas (o hero cabe sempre na tela) */
  function medir() { hero.style.setProperty('--ph', parede.clientHeight + 'px'); }
  medir();
  if (window.ResizeObserver) new ResizeObserver(medir).observe(parede); else window.addEventListener('resize', medir);
  var P = ['p-e', 'p-c', 'p-d'].map(function (c) {
    var f = parede.querySelector('.' + c);
    return { f: f, img: f.querySelector('img'), b: f.querySelector('b'), s: f.querySelector('span') };
  });
  OBRAS_H.forEach(function (o) { o.im = new Image(); o.im.src = 'img/h/' + o.n + '.webp'; });
  function obra(i) { return OBRAS_H[(i % N + N) % N]; }
  function pronto(lista) {
    var p = lista.map(function (o) { return o.im.decode ? o.im.decode().catch(function () {}) : Promise.resolve(); });
    return Promise.race([Promise.all(p), new Promise(function (ok) { setTimeout(ok, 1500); })]);
  }
  function encher(slot, o) {
    slot.img.src = o.im.src; slot.img.alt = o.alt;
    slot.b.textContent = o.l1; slot.s.textContent = o.l2;
  }
  /* close no detalhe da peça do centro, depois afasta até inteira */
  function zoom() {
    var o = obra(pos), im = P[1].img;
    im.classList.add('sem-t');
    im.style.transformOrigin = (o.fx * 100) + '% ' + (o.fy * 100) + '%';
    im.style.transform = reduz ? 'none' : 'scale(' + o.z + ')';
    void im.offsetWidth;
    im.classList.remove('sem-t');
    requestAnimationFrame(function () { im.style.transform = 'scale(1)'; });
  }

  var trocando = false;
  function ir(novo) {
    if (trocando || novo === pos) return; trocando = true;
    var lista = [obra(novo - 1), obra(novo), obra(novo + 1)];
    pronto(lista).then(function () {
      parede.classList.add('fora');
      setTimeout(function () {
        pos = (novo % N + N) % N;
        P.forEach(function (sl, i) { encher(sl, lista[i]); });
        zoom();
        requestAnimationFrame(function () { parede.classList.remove('fora'); });
        setTimeout(function () { trocando = false; }, reduz ? 0 : 900);
      }, reduz ? 0 : 520);
    });
  }

  /* entrada: as placas chegam na parede assim que as fotos estão prontas */
  requestAnimationFrame(function () { setTimeout(function () { hero.classList.add('pronto'); }, 30); });
  Promise.race([pronto([obra(-1), obra(0), obra(1)]), new Promise(function (ok) { setTimeout(ok, 600); })]).then(function () {
    zoom();
    requestAnimationFrame(function () { parede.classList.remove('fora'); });
  });

  var relogio, vis = true;
  function tocar() { clearInterval(relogio); if (reduz) return; relogio = setInterval(function () { if (!vis || d.hidden) return; ir(pos + 1); }, CICLO); }
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(parede);
  P[0].f.addEventListener('click', function (e) { e.stopPropagation(); ir(pos - 1); tocar(); });
  P[2].f.addEventListener('click', function (e) { e.stopPropagation(); ir(pos + 1); tocar(); });
  parede.addEventListener('click', function () { ir(pos + 1); tocar(); });
  parede.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); ir(pos + 1); tocar(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(pos - 1); tocar(); }
  });
  setTimeout(tocar, 1400);
  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Luidi Sena" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  aplicar(); observar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Luidi Sena'; lbCap.textContent = p.t; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    ideia.value = 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. ';
    var mapa = {"fech": "Fechamento", "pec": "Realismo preto e cinza", "ori": "Oriental", "cor": "Old School e colorido"};
    var r = form.querySelector('input[name=estilo][value="' + mapa[p.f] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  d.querySelectorAll('[data-quero]').forEach(function (b) {
    b.addEventListener('click', function () {
      ideia.value = b.getAttribute('data-quero') + ' ';
      var v = b.getAttribute('data-estilo'); if (v) { var r = form.querySelector('input[name=estilo][value="' + v + '"]'); if (r) r.checked = true; }
      form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
    });
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Luidi! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
