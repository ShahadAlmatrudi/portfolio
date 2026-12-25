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

  /* The pen keeps going down the page as you scroll. */
  const trail = $('#trail');
  const work = $('#projects');
  let queued = false;
  function draw() {
    queued = false;
    const b = work.getBoundingClientRect();
    const p = calm.matches ? 1 : Math.min(1, Math.max(0, (innerHeight * .8 - b.top) / b.height));
    trail.style.strokeDashoffset = 1 - p;
    trail.style.visibility = p > 0 ? 'visible' : 'hidden';
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  draw();

  /* Each drawing comes alive when it is reached. */
  const ease = 'cubic-bezier(.2,.8,.2,1)';
  function play(pic) {
    if (calm.matches) return;
    const film = $('.film', pic);
    if (film) {
      film.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }],
        { duration: 1500, delay: 300, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' });
      $('.dim', pic).animate([{ fill: '#F6E7B4' }, { fill: '#D3C49F' }],
        { duration: 1500, delay: 300, easing: 'ease-in-out', fill: 'backwards' });
      /* both sides start equally hot, then the covered side cools */
      $('.coolline', pic).animate([{ transform: 'scaleY(2.1)' }, { transform: 'scaleY(1)' }],
        { duration: 1700, delay: 500, easing: ease, fill: 'backwards' });
    }
    const route = $('.route', pic);
    if (route) {
      route.animate([{ strokeDasharray: '0 1' }, { strokeDasharray: '1 1' }], { duration: 1900, easing: 'ease-in-out', fill: 'backwards' });
      $$('.stops g', pic).forEach((g, i) => g.animate(
        [{ transform: 'scale(0)' }, { transform: 'scale(1.2)', offset: .7 }, { transform: 'scale(1)' }],
        { duration: 420, delay: [0, 950, 1750][i], easing: 'ease-out', fill: 'backwards' }));
    }
    $$('.sizes rect', pic).forEach((r, i) => r.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: 800, delay: i * 130, easing: ease, fill: 'backwards' }));
    $$('.runners g', pic).forEach((g, i) => g.animate(
      [{ transform: `translateX(${[-190, -250, -150][i]}px)` }, { transform: 'none' }],
      { duration: [2000, 1800, 2200][i], easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'backwards' }));
    $$('.bars rect', pic).forEach((r, i) => r.animate(
      [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }],
      { duration: 900, delay: i * 90, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'backwards' }));
    const goal = $('.goal', pic);
    if (goal) goal.animate([{ strokeDasharray: '0 1' }, { strokeDasharray: '.68 1' }],
      { duration: 1300, delay: 350, easing: ease, fill: 'backwards' });
  }
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { play(e.target); seen.unobserve(e.target); }
  }), { threshold: .35 });
  $$('[data-play]').forEach(p => {
    seen.observe(p);
    p.addEventListener('pointerenter', () => play(p));
  });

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
