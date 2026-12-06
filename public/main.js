(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = !document.documentElement.classList.contains('motion');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const weak = navigator.connection?.saveData || (navigator.deviceMemory || 8) <= 2;

  const reveal = $$('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    reveal.forEach(el => io.observe(el));
    if (!fine) { const c = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in-center', e.isIntersecting)), { rootMargin: '-40% 0px -40% 0px' }); $$('.card').forEach(el => c.observe(el)); }
    const links = $$('#menu a');
    const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section').forEach(s => spy.observe(s));
  } else reveal.forEach(el => el.classList.add('in'));

  const top = $('.top'), burger = $('.burger'), par = $('[data-parallax]');
  let tick = false;
  const onScroll = () => { tick = false; top.classList.toggle('solid', scrollY > 20); if (!reduce && !weak && scrollY < innerHeight * 1.2) par.style.transform = `translate3d(0,${scrollY * par.dataset.parallax}px,0)`; };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  const menu = open => { top.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); };
  burger.addEventListener('click', () => menu(!top.classList.contains('open')));
  $$('#menu a, .brand').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && top.classList.contains('open')) { menu(false); burger.focus(); } });
  document.addEventListener('click', e => { if (!top.contains(e.target)) menu(false); });

  if (fine && !reduce && !weak) { const hero = $('.hero'), tilt = $('.tilt');
    hero.addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; tilt.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg)`; });
    hero.addEventListener('pointerleave', () => tilt.style.transform = ''); }

  const box = $('#lightbox'), big = $('img', box);
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => { big.src = b.dataset.zoom; big.alt = $('img', b).alt; $('figcaption', box).textContent = b.dataset.title; box.showModal(); }));
  box.addEventListener('click', e => { if (e.target !== big) box.close(); });

  $('#ig').addEventListener('click', e => { const note = $('#ig-note');
    navigator.clipboard?.writeText(e.currentTarget.dataset.msg).then(() => note.textContent = 'Mensagem copiada. Cole no direct do Instagram.', () => note.textContent = 'Não foi possível copiar a mensagem, mas o perfil foi aberto.'); });

  const form = $('#form'), status = $('#status'), button = $('button[type=submit]', form);
  const fields = $$('input:not([name=website]), select, textarea', form);
  const check = f => { const v = f.value.trim(); let m = '';
    if (f.required && !v) m = 'Preencha este campo.';
    else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) m = 'Digite um e-mail válido.';
    else if (f.name === 'descricao' && v.length < 10) m = 'Descreva o projeto com pelo menos 10 caracteres.';
    f.setAttribute('aria-invalid', !!m); f.nextElementSibling.textContent = m; return !m; };
  fields.forEach(f => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); }));
  const say = (text, bad, mail) => { status.className = bad ? 'bad' : ''; status.textContent = text;
    if (mail) { const a = document.createElement('a'); a.href = mail; a.textContent = ' Enviar por e-mail com os dados preenchidos.'; status.append(a); } };
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (button.disabled) return;
    const bad = fields.filter(f => !check(f));
    if (bad.length) { say('Revise os campos destacados.', true); bad[0].focus(); return; }
    const data = Object.fromEntries(new FormData(form));
    button.disabled = true; button.textContent = 'Enviando…'; say('', false);
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const r = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: ctrl.signal });
      const j = await r.json().catch(() => null);
      if (!r.ok || j?.ok !== true) throw new Error(j?.error || '');
      form.reset(); fields.forEach(f => f.removeAttribute('aria-invalid')); say('Solicitação enviada com sucesso. Responderemos pelo e-mail informado.');
    } catch (err) {
      const body = `Nome: ${data.nome}\nEmpresa: ${data.empresa || '-'}\nE-mail: ${data.email}\nServiço: ${data.servico}\n\n${data.descricao.slice(0, 1200)}`;
      say((err.name === 'Error' && err.message) || 'Não foi possível confirmar o envio.', true, `mailto:kauacidrinho20@gmail.com?subject=${encodeURIComponent('Solicitação de orçamento — Studios Almeida')}&body=${encodeURIComponent(body)}`);
    } finally { clearTimeout(timer); button.disabled = false; button.textContent = 'Enviar solicitação'; }
  });

  $('.motion-btn').addEventListener('click', () => { try { localStorage.setItem('motion', '1'); } catch {} document.documentElement.classList.add('motion'); location.reload(); });
  if (reduce) return;

  const bar = $('.bar'), shots = $$('.frame img');
  const scrollFx = () => { bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
    shots.forEach(i => { const r = i.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) i.style.setProperty('--py', `${((r.top + r.height / 2) / innerHeight - .5) * -10}px`); }); };
  addEventListener('scroll', () => requestAnimationFrame(scrollFx), { passive: true }); scrollFx();

  const glow = $('.glow'); let off;
  const light = e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; glow.classList.add('on'); clearTimeout(off); if (e.pointerType !== 'mouse') off = setTimeout(() => glow.classList.remove('on'), 900); };
  addEventListener('pointermove', light, { passive: true }); addEventListener('pointerdown', light, { passive: true });

  $$('.card').forEach(c => { const move = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%'); c.style.setProperty('--ry', (x - .5) * 12 + 'deg'); c.style.setProperty('--rx', (.5 - y) * 12 + 'deg'); };
    const rest = () => ['--mx', '--my', '--rx', '--ry'].forEach(p => c.style.removeProperty(p));
    c.addEventListener('pointermove', move); c.addEventListener('pointerdown', move); ['pointerleave', 'pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, rest)); });

  $$('.btn').forEach(b => b.addEventListener('pointerdown', e => { const r = b.getBoundingClientRect(), s = document.createElement('span'); s.className = 'ripple'; s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px'; b.append(s); setTimeout(() => s.remove(), 750); }));

  // poeira dourada no topo: leve, e pausada quando fora da tela
  const cv = $('#dust'), cx = cv.getContext('2d'); let W, H, dots = [], seen = true, frame = 0, px = -999, py = -999;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    dots = Array.from({ length: weak ? 25 : Math.min(110, Math.round(W / 11) + 20) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .5, v: Math.random() * .45 + .12, p: Math.random() * 6.3 })); };
  const draw = t => { frame = 0; cx.clearRect(0, 0, W, H);
    for (const o of dots) { o.y -= o.v; o.x += Math.sin(t / 1400 + o.p) * .25; const dx = o.x - px, dy = o.y - py, q = Math.hypot(dx, dy); if (q < 110 && q > 0) { o.x += dx / q * 1.6; o.y += dy / q * 1.6; }
      if (o.y < -5) { o.y = H + 5; o.x = Math.random() * W; }
      const a = .25 + .6 * Math.abs(Math.sin(t / 900 + o.p)); cx.fillStyle = `rgba(214,181,109,${a})`; cx.beginPath(); cx.arc(o.x, o.y, o.r, 0, 6.283); cx.fill(); }
    run(); };
  const run = () => { if (seen && !document.hidden && !frame) frame = requestAnimationFrame(draw); };
  cv.addEventListener('pointerleave', () => px = py = -999);
  $('.hero').addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }, { passive: true });
  $('.hero').addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') px = py = -999; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe($('.hero'));
  document.addEventListener('visibilitychange', run); let wd = innerWidth; addEventListener('resize', () => { if (innerWidth !== wd) { wd = innerWidth; size(); } });
  size(); run();
})();
