(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const audio = window.radioOficina;
  const room = window.oficina;
  const sound = $('.radio');
  const clock = $('.place time');
  const local = new Intl.DateTimeFormat('pt-BR', {timeZone:'America/Sao_Paulo', hour:'2-digit', minute:'2-digit'});
  function tick() {
    const now = local.format(new Date());
    clock.textContent = now;
    clock.dateTime = now;
    clock.setAttribute('aria-label', now + ' no Rio de Janeiro');
  }
  tick();
  setInterval(tick, 15000);
  if (audio && (window.AudioContext || window.webkitAudioContext)) {
    sound.hidden = false;
    sound.addEventListener('click', () => audio.alternar());
    window.addEventListener('radiochange', ({detail:on}) => {
      sound.setAttribute('aria-pressed', String(on));
      sound.querySelector('span').textContent = on ? 'Pausar som' : 'Ligar som';
      sound.title = on ? 'Desligar música' : 'Ligar música';
    });
  }

  const sky = $('.sky');
  for (let i=1; i<=138; i++) {
    const star = document.createElement('i');
    star.className = i%15 ? 'star' : 'star big';
    star.style.left = (i*53.76)%100 + '%';
    star.style.top = ((i*i*1.56)%91) + '%';
    star.style.setProperty('--brightness', .14 + i%6*.09);
    star.style.setProperty('--delay', -(i%8) + 's');
    sky.append(star);
  }

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pause = $('.pause');
  const zoom = $('.zoom');
  const hint = $('.status');
  const original = hint.textContent;
  function label(button, text) {
    button.title = text;
    button.setAttribute('aria-label', text);
  }
  function setPaused(paused) {
    document.body.classList.toggle('paused', paused);
    room?.pausa(paused);
    label(pause, paused ? 'Retomar animações' : 'Pausar animações');
  }
  setPaused(motion.matches);
  pause.onclick = () => setPaused(!document.body.classList.contains('paused'));
  motion.addEventListener('change', () => setPaused(motion.matches));
  const weatherButtons = all('[data-weather]');
  weatherButtons.forEach(button => button.onclick = () => {
    if(button.getAttribute('aria-pressed') === 'true') return;
    weatherButtons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    document.body.dataset.weather = button.dataset.weather;
    room?.clima(Number(button.dataset.weather));
    audio?.efeito('clima');
  });

  const atlas = $('.atlas');
  const slot = $('.workshop-slot');
  const expanded = $('#expandida');
  const card = $('#ficha');
  const objects = all('[data-stop]');
  const stories = [
    { name:'Suporte', date:'Abr. de 2024 — jun. de 2025', title:'Do caixa à impressora',
      text:'Na Americanas, eu ajudava os colegas a usar os terminais de venda e a resolver falhas nas impressoras térmicas e a laser.',
      link:'#experiencia', cta:'Ver experiência' },
    { name:'Formação', date:'Conclusão prevista para 2027', title:'ADS na UNINTER',
      text:'Estudo Análise e Desenvolvimento de Sistemas. O Cofrinho Virtual foi um jeito de praticar orientação a objetos em Java usando moedas de países diferentes.',
      link:'#formacao', cta:'Ver formação' },
    { name:'Projetos', date:'Java · Spring Boot · JavaScript', title:'O que já construí',
      text:'Tem uma API para uma loja de baozi, uma agência de viagens fictícia e até um guia para quem está aprendendo a usar o celular.',
      link:'#projetos', cta:'Ver os cinco projetos' }
  ];

  function restore() {
    if (atlas.parentElement !== expanded) return;
    slot.append(atlas);
    slot.style.height = '';
    label(zoom,'Ampliar oficina');
    zoom.focus({preventScroll:true});
  }
  function shrink() {
    if (!expanded.open) return;
    expanded.close();
    restore();
  }
  zoom.onclick = () => {
    if (expanded.open) return shrink();
    slot.style.height = atlas.offsetHeight + 'px';
    expanded.append(atlas);
    label(zoom, 'Fechar oficina ampliada');
    expanded.showModal();
    zoom.focus({preventScroll:true});
  };
  expanded.addEventListener('close', () => { if (!expanded.open) restore(); });
  for (const box of [expanded,card]) {
    box.addEventListener('click', event => {
      if (event.target !== box) return;
      const bounds = box.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) box.close();
    });
  }
  let current = 0;
  function story(n) {
    current = (n + stories.length) % stories.length;
    const item = stories[current];
    $('.ficha-label').textContent = item.name;
    $('.ficha-body .eyebrow').textContent = item.date;
    $('#ficha-title').textContent = item.title;
    $('.ficha-body .description').textContent = item.text;
    $('.ficha-count').textContent = '0' + (current + 1) + ' / 03';
    const [link, extra] = all('.ficha-links a');
    link.href = item.link;
    link.textContent = item.cta;
    extra.hidden = current !== 1;
    if (!card.open) card.showModal();
    audio?.efeito('abrir');
  }
  all('.ficha-links a').forEach(link => link.onclick = () => {
    if (link.hash === '#projetos') $('[data-project-filter="todos"]').click();
    card.close();
    shrink();
  });
  $('.close').onclick = () => card.close();
  all('[data-step]').forEach(button => button.onclick = () => story(current + Number(button.dataset.step)));
  card.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      story(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  let resetHint;
  function showHint(i) {
    clearTimeout(resetHint);
    room?.destaque(i);
    hint.textContent = i === -1 ? original : (stories[i]?.name || 'Fazer carinho no gato');
  }
  objects.forEach((button, i) => {
    button.onpointerenter = () => showHint(i);
    button.onpointerleave = () => showHint(-1);
    button.onfocus = () => showHint(i);
    button.onblur = () => showHint(-1);
    button.onclick = () => {
      if (i < stories.length) return story(i);
      room?.carinho();
      audio?.efeito('gato');
      hint.textContent = 'Prrrrr...';
      clearTimeout(resetHint);
      resetHint = setTimeout(() => showHint(-1), 2600);
    };
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      objects[(i+objects.length+(event.key==='ArrowLeft'?-1:1))%objects.length].focus();
    });
  });

  const menu = $('#menu');
  const toggle = $('.toggle-menu');
  const nav = all('#menu a');
  const sections = nav.map(a => $(a.hash));
  function openMenu(open) {
    menu.classList.toggle('closed', !open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.hidden = false;
  openMenu(false);
  toggle.onclick = () => {
    const open = menu.classList.contains('closed');
    openMenu(open);
    if (open) nav[0].focus();
  };
  document.addEventListener('click', e => { if (!toggle.contains(e.target)) openMenu(false); });
  document.addEventListener('focusin', e => { if (!e.target.closest('.site-header')) openMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !menu.classList.contains('closed')) {
      openMenu(false);
      toggle.focus();
    }
  });

  let scheduled = false;
  function reading() {
    scheduled = false;
    const distance = document.documentElement.scrollHeight - innerHeight;
    const progress = distance > 0 ? Math.max(0,Math.min(scrollY / distance,1)) : 0;
    document.documentElement.style.setProperty('--reading', String(progress));
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top < innerHeight*.36) active = i;
    });
    if (progress > .998) active = nav.length-1;
    nav.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (!scheduled) requestAnimationFrame(reading);
    scheduled = true;
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  schedule();
})();
