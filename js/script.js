{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* The logo writes itself, in the order a hand would write it. */
  const ink = $('#ink');
  const pens = $$('.pen', ink);
  const letters = $$('.letters path', ink);
  const dots = $$('.dots path', ink);
  const masks = letters.map(p => p.getAttribute('mask'));
  let running = [];

  function write() {
    running.forEach(a => a.cancel());
    running = [];
    if (calm.matches) return letters.forEach(p => p.removeAttribute('mask'));
    letters.forEach((p, i) => p.setAttribute('mask', masks[i]));

    const steps = [[250, 1500], [1500, 650], [2050, 850], [2800, 600]];
    pens.forEach((pen, i) => {
      const len = pen.getTotalLength() + 80;
      pen.style.strokeDasharray = len + ' ' + len;
      const [delay, duration] = steps[i];
      const a = pen.animate(
        [{ strokeDashoffset: len, opacity: 0 }, { opacity: 1, offset: .01 }, { strokeDashoffset: 0, opacity: 1 }],
        { delay, duration, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' });
      /* once a stroke is finished, show the exact shape */
      a.onfinish = () => letters[i].removeAttribute('mask');
      running.push(a);
    });
    dots.forEach((dot, i) => running.push(dot.animate(
      [
        { transform: 'translateY(-150px) rotate(-90deg) scale(.4)', opacity: 0 },
        { transform: 'translateY(7px) scale(1.1,.9)', opacity: 1, offset: .7 },
        { transform: 'none', opacity: 1 }
      ],
      { delay: 3350 + i * 150, duration: 560, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' })));
  }
  write();
  ink.addEventListener('click', write);

  /* Dots lean toward the pointer. */
  const dotBox = $('.dots', ink);
  if (matchMedia('(hover: hover)').matches) {
    $('.hero').addEventListener('pointermove', e => {
      if (calm.matches) return;
      const b = ink.getBoundingClientRect();
      const x = (e.clientX - b.left - b.width / 2) / innerWidth;
      const y = (e.clientY - b.top - b.height / 2) / innerHeight;
      dotBox.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)';
      dotBox.style.transform = `translate(${x * 22}px,${y * 14}px)`;
    });
  }

  /* On the way down, the large name shrinks into its place in the menu, so it is never shown twice. */
  const big = $('svg', ink);
  const small = $('.mark svg');
  const phone = matchMedia('(max-width: 720px)');
  let waiting = false;
  function travel() {
    waiting = false;
    const p = calm.matches ? 0 : Math.min(1, Math.max(0, scrollY / ($('.hero').offsetHeight * .55)));
    const from = ink.getBoundingClientRect();
    if (phone.matches && !calm.matches) { /* no room to travel: it goes behind the menu and the small one rises */
      const gone = Math.min(1, Math.max(0, (68 + from.height * .5 - from.bottom) / (from.height * .5)));
      big.style.transform = big.style.visibility = ink.style.pointerEvents = '';
      small.style.opacity = gone;
      small.style.transform = `translateY(${(1 - gone) * 24}px)`;
      return;
    }
    small.style.transform = '';
    const to = small.getBoundingClientRect();
    const unit = to.width / 566; /* both drawings share one grid, 566 wide in the menu and 600 here */
    const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    const rise = ease(p / .65); /* up and smaller first, then along the menu, clear of the text */
    const slide = ease((p - .4) / .6);
    const x = (to.left - 17 * unit - from.left) * slide;
    const y = (to.top - 16 * unit - from.top) * rise;
    const size = 1 + (unit * 600 / from.width - 1) * rise;
    big.style.transform = p ? `translate(${x}px,${y}px) scale(${size})` : '';
    big.style.visibility = p === 1 ? 'hidden' : '';
    ink.style.pointerEvents = p > .05 ? 'none' : '';
    small.style.opacity = p === 1 || calm.matches ? 1 : 0;
  }
  const move = () => { if (!waiting) { waiting = true; requestAnimationFrame(travel); } };
  addEventListener('scroll', move, { passive: true });
  addEventListener('resize', move);
  calm.addEventListener('change', move);
  travel();

  /* The menu underlines the part of the page being read. */
  const links = $$('.links a');
  const parts = new IntersectionObserver(list => list.forEach(e => {
    const link = links.find(a => a.hash === '#' + e.target.id);
    if (e.isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -55% 0px' });
  links.forEach(a => parts.observe($(a.hash)));

  /* The route is drawn on the map when it is reached, as in the app. */
  let drawing;
  function play(pic) {
    if (calm.matches) return;
    const full = $('.full', pic);
    full.setAttribute('mask', 'url(#walk)');
    drawing?.cancel();
    drawing = $('.walk', pic).animate([{ strokeDasharray: '0 1' }, { strokeDasharray: '1 1' }], { duration: 2000, easing: 'ease-in-out', fill: 'backwards' });
    /* once the route is finished, show the whole picture */
    drawing.onfinish = () => full.removeAttribute('mask');
  }
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { play(e.target); seen.unobserve(e.target); }
  }), { threshold: .35 });
  $$('[data-play]').forEach(p => {
    seen.observe(p);
    p.addEventListener('pointerenter', () => play(p));
  });

  /* Project previews play while they are on screen. With reduced motion only the still shows. */
  const onScreen = new Set();
  const roll = v => {
    if (onScreen.has(v) && !calm.matches) v.play().catch(() => {});
    else v.pause();
  };
  const previews = $$('.shot video');
  const watch = new IntersectionObserver(list => list.forEach(e => {
    onScreen[e.isIntersecting ? 'add' : 'delete'](e.target);
    roll(e.target);
  }), { threshold: .25 });
  previews.forEach(v => { v.muted = true; watch.observe(v); });
  calm.addEventListener('change', () => previews.forEach(roll));

  /* Light and dark. */
  $('#theme').addEventListener('click', () => {
    const root = document.documentElement;
    const now = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset.theme = now === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  });

  /* Copy email. */
  const copy = $('#copy');
  const tip = $('#tip');
  let back;
  copy.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText('almatrudishahad@gmail.com'); } catch (e) { ok = false; }
    tip.textContent = ok ? 'Copied' : 'Could not copy';
    copy.classList.toggle('ok', ok);
    clearTimeout(back);
    back = setTimeout(() => { copy.classList.remove('ok'); tip.textContent = 'Copy email'; }, 1800);
  });

  /* Contact form.
     Put your Formspree form ID between the quotes, e.g. 'xyzabcde'. It is public, not a password.
     While it is empty, the form opens the visitor's email app with the message filled in. */
  const FORM_ID = 'mkjbkoqd';
  const MY_EMAIL = 'almatrudishahad@gmail.com';
  const form = $('#form');
  const status = $('#status');
  const send = $('#send');
  const rules = {
    name: v => v.length > 1 || 'Please add your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Please check your email address.',
    message: v => v.length > 9 || 'Please write a slightly longer message.'
  };
  form.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); status.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    let first = null;
    for (const [key, rule] of Object.entries(rules)) {
      const field = form.elements[key];
      const result = rule(data[key].trim());
      field.setAttribute('aria-invalid', result !== true);
      if (result !== true && !first) { first = field; status.textContent = result; }
    }
    if (first) return first.focus();

    if (!FORM_ID) {
      const body = `${data.message}\n\n${data.name}\n${data.email}`;
      location.href = `mailto:${MY_EMAIL}?subject=${encodeURIComponent('Message from ' + data.name)}&body=${encodeURIComponent(body)}`;
      status.textContent = `Your email app should open with the message ready to send. If it doesn't, write to ${MY_EMAIL}.`;
      return;
    }
    send.disabled = true;
    status.textContent = 'Sending...';
    try {
      const res = await fetch('https://formspree.io/f/' + FORM_ID, {
        method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form)
      });
      if (!res.ok) throw new Error(res.status);
      status.textContent = 'Message sent. Thank you, I will reply by email.';
      form.reset();
    } catch (err) {
      /* never say "sent" unless it was, and keep what they typed */
      status.textContent = `The message did not send. Please write to ${MY_EMAIL}.`;
    }
    send.disabled = false;
  });
}
