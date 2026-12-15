const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reducedMotion) document.documentElement.classList.add('motion-ready');
const nav = document.querySelector('.side-nav');
const menu = document.querySelector('.mobile-menu');
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('.side-nav a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }
});

const observed = document.querySelectorAll('.reveal, .growth-chart, .metric-stage, .community-evolution');
if ('IntersectionObserver' in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    }
  }, { threshold: .08, rootMargin: '0px 0px 30px 0px' });
  observed.forEach(el => revealObserver.observe(el));
} else observed.forEach(el => el.classList.add('visible'));

const sections = [...document.querySelectorAll('main section')];
const links = [...document.querySelectorAll('.side-nav nav a')];
const progress = document.querySelector('.reading-progress');
let ticking = false;
function updatePosition() {
  const scrollable = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${scrollable > 0 ? scrollY / scrollable * 100 : 0}%`;
  const boundary = innerHeight * .34;
  let current = sections[0]?.id;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= boundary) current = section.id;
  }
  links.forEach(link => {
    const active = link.dataset.target === current;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(updatePosition); ticking = true; } }, { passive: true });
addEventListener('resize', updatePosition);
updatePosition();

const animatedValues = [...document.querySelectorAll('[data-animate-value]')];
const formatterCache = new Map();
function formattedValue(el, value) {
  const decimals = Number(el.dataset.decimals || 0);
  if (!formatterCache.has(decimals)) formatterCache.set(decimals, new Intl.NumberFormat('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
  const suffix = el.dataset.suffix || '';
  return `${el.dataset.prefix || ''}${formatterCache.get(decimals).format(value)}${suffix === 'mil' ? ' mil' : suffix}`;
}
function animateValue(el) {
  const finalValue = Number(el.dataset.animateValue);
  const duration = 760;
  const start = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - start) / duration);
    el.textContent = formattedValue(el, finalValue * (1 - (1 - t) ** 3));
    if (t < 1) requestAnimationFrame(frame);
    else el.textContent = formattedValue(el, finalValue);
  }
  requestAnimationFrame(frame);
}
if ('IntersectionObserver' in window && !reducedMotion) {
  const numberObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        animateValue(entry.target);
        numberObserver.unobserve(entry.target);
      }
    }
  }, { threshold: .35 });
  animatedValues.forEach(el => numberObserver.observe(el));
}
addEventListener('beforeprint', () => animatedValues.forEach(el => { el.textContent = formattedValue(el, Number(el.dataset.animateValue)); }));

const heroCount = document.querySelector('[data-count]');
if (heroCount && !reducedMotion) {
  const finalValue = Number(heroCount.dataset.count);
  const format = value => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(value);
  let started = false;
  const countObserver = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting || started) return;
    started = true;
    countObserver.disconnect();
    const start = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - start) / 800);
      heroCount.textContent = format(Math.round(finalValue * (1 - (1 - t) ** 3)));
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }, { threshold: .2 });
  countObserver.observe(heroCount);
  addEventListener('beforeprint', () => { heroCount.textContent = format(finalValue); });
}

const contacts = document.getElementById('contacts');
const conversion = document.getElementById('conversion');
const fee = document.getElementById('fee');
const brl = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 2 }).format(value).replace(',00', '');
const integer = value => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);
function updateSimulation() {
  const c = Math.max(0, Number(contacts.value) || 0);
  const rate = Math.min(100, Math.max(0, Number(conversion.value) || 0));
  const monthlyFee = Math.max(0, Number(fee.value) || 0);
  if (Number(contacts.value) < 0) contacts.value = '0';
  if (Number(conversion.value) < 0 || Number(conversion.value) > 100) conversion.value = String(rate);
  if (Number(fee.value) < 0) fee.value = '0';
  const members = c * rate / 100;
  const monthly = members * monthlyFee;
  document.getElementById('members').textContent = integer(members);
  document.getElementById('monthly').textContent = brl(monthly);
  document.getElementById('annual').textContent = brl(monthly * 12);
  if (!reducedMotion) document.querySelectorAll('.sim-results strong').forEach(el => {
    el.getAnimations().forEach(animation => animation.cancel());
    el.animate([{ opacity: .45, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
  });
}
[contacts, conversion, fee].forEach(input => input.addEventListener('input', updateSimulation));
updateSimulation();
