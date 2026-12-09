// BlackFault prototype, round 2: entrances, the "trace a number" control and a motion layer
// taken from the channel's v8 style (lit = documented, dark = unconfirmed, figures change once).
// Under "reduce motion" the page stays animated but calm: no travel, parallax, zoom or shake
// (handled in CSS and by `calm` below). Fades, typing, counting and light changes remain.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const reduce = false;
const root = document.documentElement;
root.classList.add('js', 'motion');
if (calm) root.classList.add('calm');

const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const once = (el, fn, threshold = 0.25) => {
  const o = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { o.disconnect(); fn(el); }
  }, { threshold });
  o.observe(el);
};

// Section entrances: heading, then text, then picture.
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.querySelectorAll('.rise').forEach((el, i) => {
      el.style.setProperty('--d', `${i * 75}ms`);
      el.classList.add('in');
    });
    io.unobserve(e.target);
  }
}, { threshold: 0.12 });
$$('[data-enter]').forEach((s) => io.observe(s));

// Headings enter word by word, like the channel's on-screen titles.
function splitWords(el) {
  const walk = (node) => {
    for (const n of [...node.childNodes]) {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        for (const part of n.textContent.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { f.append(part); continue; }
          const w = document.createElement('span');
          w.className = 'wd'; w.textContent = part; f.append(w);
        }
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    }
  };
  walk(el);
  $$('.wd', el).forEach((w, i) => { w.style.transitionDelay = `${i * 35}ms`; });
}
if (!reduce) {
  $$('.h-sec, .ep-title h1, .mosaic .c h2, .mosaic-facts h2').forEach((h) => {
    splitWords(h);
    h.classList.add('split-in');
    once(h, () => h.classList.add('in'), 0.4);
  });
}

// The wordmark types in letter by letter, then FAULT breaks once and settles.
$$('[data-type]').forEach((name) => {
  const b = name.querySelector('b');
  if (b) b.dataset.t = b.textContent;
  if (reduce) return;
  const chars = [];
  const wrap = (node) => {
    for (const n of [...node.childNodes]) {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        for (const c of n.textContent) {
          if (!c.trim()) { f.append(c); continue; }
          const s = document.createElement('span');
          s.className = 'ch'; s.textContent = c; f.append(s); chars.push(s);
        }
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') wrap(n);
    }
  };
  name.setAttribute('aria-label', 'BlackFault');
  wrap(name);
  (async () => {
    await wait(380);
    for (const c of chars) { c.classList.add('on'); await wait(55); }
    if (b) { b.classList.add('glitch'); await wait(600); b.classList.remove('glitch'); }
  })();
});

// Hero: tiles open in turn; the pictures move a little with the pointer.
const hero = document.querySelector('.hero');
if (hero) {
  if (!reduce) {
    $$('.tile', hero).forEach((t, i) => t.style.setProperty('--i', `${i * 110}ms`));
    setTimeout(() => hero.classList.add('on'), 60); // timer, not rAF: rAF can stall in background tabs
    // Depth: the pictures sit behind the name and move a little with the pointer.
    if (!calm && matchMedia('(pointer: fine)').matches) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      hero.addEventListener('pointerleave', () => { hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
    }
  }
}

// Hero live trace: one figure per episode, each with its primary source.
// Figures and sources come from each episode's published description.
const EPISODES = [
  { id: 'EP006', nm: 'Heartbleed', img: 'ep006', fig: '<small>UP TO </small>64 KB',
    what: "of a server's memory per heartbeat, sent back to a request a few bytes long.",
    src: 'OpenSSL Security Advisory [S01]', url: 'https://www.openssl.org/news/secadv/20140407.txt' },
  { id: 'EP005', nm: 'event-stream', img: 'ep005', fig: '114,753',
    what: 'downloads of flatmap-stream on September 10, 2018, after a single one on September 7.',
    src: 'npm download statistics [S10]', url: 'https://api.npmjs.org/downloads/range/2018-09-01:2018-11-30/flatmap-stream' },
  { id: 'EP004', nm: 'Log4Shell', img: 'ep004', fig: '10/10',
    what: 'CVSS severity score of CVE-2021-44228, the Log4Shell flaw.',
    src: 'NVD, CVE-2021-44228 [S02]', url: 'https://nvd.nist.gov/vuln/detail/CVE-2021-44228' },
  { id: 'EP003', nm: 'CrowdStrike', img: 'ep003', fig: '8.5M',
    what: 'Windows devices hit by the faulty update, as estimated by Microsoft.',
    src: 'Official Microsoft Blog [S05]', url: 'https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/' },
  { id: 'EP002', nm: 'PHP2Shell', img: 'ep002', fig: '4 days',
    what: 'before public disclosure, AWS honeypots recorded an exploitation attempt.',
    src: 'AWS Security Blog [S14]', url: 'https://aws.amazon.com/blogs/security/amazon-threat-intelligence-identifies-php2shell-exploitation-prior-to-public-disclosure-in-madpot/' },
  { id: 'EP001', nm: 'xz backdoor', img: 'ep001', fig: '0.5 s',
    what: 'extra on an SSH login that should take 0.3 seconds. That delay led to the xz backdoor.',
    src: 'Andres Freund, oss-security [S01]', url: 'https://www.openwall.com/lists/oss-security/2024/03/29/4' },
];
const tracer = document.querySelector('.tracer');
if (tracer) {
  const TR_MS = 6000;
  const shot = document.querySelector('.hero .shot-a');
  const body = tracer.querySelector('.tr-body');
  const fig = tracer.querySelector('.tr-fig');
  const what = tracer.querySelector('.tr-what');
  const src = tracer.querySelector('.tr-src');
  const btns = $$('.tr-eps button', tracer);
  const pauseBtn = tracer.querySelector('.tr-pause');
  const bar = tracer.querySelector('.tr-bar');
  const barI = bar.querySelector('i');
  let cur = 0;
  let timer = null;
  let userPaused = false;
  let hoverPaused = false;
  const esc = (t) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  tracer.style.setProperty('--tr-ms', `${TR_MS}ms`);

  const restartBar = () => {
    barI.classList.remove('run'); void barI.offsetWidth;
    if (!userPaused) barI.classList.add('run');
  };
  const schedule = () => {
    clearTimeout(timer);
    if (userPaused || hoverPaused) return;
    timer = setTimeout(() => show((cur + 1) % EPISODES.length), TR_MS);
  };
  function show(i, fromUser = false) {
    if (i === cur && !fromUser) return;
    const e = EPISODES[i];
    cur = i;
    btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    fig.innerHTML = e.fig;
    what.textContent = e.what;
    src.innerHTML = `source · <a href="${esc(e.url)}" rel="noopener">${esc(e.src)}</a>`;
    shot.querySelector('.id').textContent = e.id;
    shot.querySelector('.nm').textContent = e.nm;
    // the new thumbnail wipes in over the old one
    const old = shot.querySelector('img:not(.next)');
    const img = new Image(1280, 720);
    img.src = `assets/img/${e.img}.jpg`;
    img.alt = `${e.id} thumbnail.`;
    img.className = 'next';
    shot.insertBefore(img, shot.querySelector('.shot-cap'));
    const done = () => { img.classList.remove('next', 'go'); if (old) old.remove(); };
    if (reduce) done();
    else {
      img.decode().catch(() => {}).then(() => requestAnimationFrame(() => {
        img.classList.add('go');
        setTimeout(done, 950);
      }));
      body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap');
      fig.style.minWidth = '';
      countUp(fig);
    }
    restartBar();
    schedule();
  }
  btns.forEach((b, i) => b.addEventListener('click', () => {
    body.setAttribute('aria-live', 'polite');
    show(i, true);
  }));
  pauseBtn.addEventListener('click', () => {
    userPaused = !userPaused;
    pauseBtn.setAttribute('aria-pressed', String(userPaused));
    pauseBtn.textContent = userPaused ? 'Play' : 'Pause';
    restartBar();
    schedule();
  });
  if (userPaused) { pauseBtn.setAttribute('aria-pressed', 'true'); pauseBtn.textContent = 'Play'; }
  // Hovering or focusing the trace tile pauses the rotation, so nothing moves while being read.
  const hold = (on) => { hoverPaused = on; bar.classList.toggle('paused', on); if (on) clearTimeout(timer); else schedule(); };
  tracer.addEventListener('pointerenter', () => hold(true));
  tracer.addEventListener('pointerleave', () => hold(false));
  tracer.addEventListener('focusin', () => hold(true));
  tracer.addEventListener('focusout', () => hold(false));
  setTimeout(() => { restartBar(); schedule(); }, reduce ? 0 : 1600);
}

// Signature move: shutter on the image that matters most, then a slow drift.
setTimeout(() => $$('.shutter').forEach((s) => s.classList.add('open')), 60);
if (!calm) setTimeout(() => $$('.hero .shutter').forEach((s) => s.classList.add('drift')), 1500);

// Figures count up once and stay (v8: documented values change once).
function countUp(el) {
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let tn;
  while ((tn = tw.nextNode())) if (/\d/.test(tn.textContent)) break;
  if (!tn) return;
  const txt = tn.textContent;
  const m = txt.match(/\d[\d,]*(?:\.\d+)?/);
  const raw = m[0];
  const target = parseFloat(raw.replace(/,/g, ''));
  const dec = (raw.split('.')[1] || '').length;
  const fmt = (v) => {
    const s = raw.includes(',')
      ? v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })
      : v.toFixed(dec);
    return txt.slice(0, m.index) + s + txt.slice(m.index + raw.length);
  };
  el.style.minWidth = `${el.getBoundingClientRect().width}px`;
  const t0 = performance.now();
  const D = 1300;
  const step = (t) => {
    const p = Math.min(1, (t - t0) / D);
    tn.textContent = p < 1 ? fmt(target * (1 - (1 - p) ** 3)) : txt;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
if (!reduce) $$('.fig, .trace, .lk-fig, .stat-n').forEach((el) => once(el, countUp, 0.6));

// Mosaic: the pieces of the thumbnail fly in and lock into place; the facts follow.
$$('.mosaic').forEach((m) => {
  $$('.m', m).forEach((p) => {
    const r = calm ? () => 0.5 : Math.random;
    p.style.setProperty('--sx', `${Math.round((r() - 0.5) * 90)}px`);
    p.style.setProperty('--sy', `${Math.round((r() - 0.5) * 70)}px`);
    p.style.setProperty('--sr', `${((r() - 0.5) * 16).toFixed(1)}deg`);
    p.style.setProperty('--md', `${Math.round(r() * 520)}ms`);
  });
  $$('.c', m).forEach((c, i) => c.style.setProperty('--cd', `${600 + i * 110}ms`));
  once(m, () => m.classList.add('on'), 0.2);
});

// Method: each stage grows from the floor when it comes into view.
$$('.stage').forEach((s) => {
  $$('.srcs li', s).forEach((li, k) => li.style.setProperty('--k', k));
  once(s, () => s.classList.add('lit'), 0.35);
});

// Episode page: claims light up in turn, chapters play through, sources scan in.
$$('.facts-board').forEach((fb) => {
  $$('.tile.ok', fb).forEach((t, k) => t.style.setProperty('--k', k));
  once(fb, () => fb.classList.add('lit'), 0.15);
});
$$('.chapters').forEach((c) => {
  $$('li', c).forEach((li, k) => li.style.setProperty('--k', k));
  once(c, () => c.classList.add('in'), 0.2);
});
$$('.sources').forEach((l) => {
  $$('li', l).forEach((li, k) => li.style.setProperty('--k', k));
  once(l, () => l.classList.add('on'), 0.1);
});

// Terminal types its lines one after another.
const pre = document.querySelector('.terminal pre');
if (pre && !reduce) {
  pre.innerHTML = pre.innerHTML.split('\n').map((l) => `<span class="ln">${l}</span>`).join('\n');
  once(pre.closest('.terminal'), async () => {
    for (const ln of $$('.ln', pre)) { ln.classList.add('on'); await wait(520); }
  }, 0.4);
}

// Footer wordmark rises block by block.
$$('.blocks').forEach((bl) => {
  $$('span', bl).forEach((s, k) => s.style.setProperty('--k', k));
  once(bl, () => bl.classList.add('on'), 0.3);
});

// Tabs (episodes / shorts).
$$('[role="tablist"]').forEach((list) => {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const select = (t) => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (ev) => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
      if (!k) return;
      ev.preventDefault();
      const n = tabs[(i + k + tabs.length) % tabs.length];
      select(n); n.focus();
    });
  });
});

// The live thing: every number has a trace. Without script, the trace lines stay visible.
$$('.trace').forEach((b) => {
  const out = document.getElementById(b.getAttribute('aria-controls'));
  out.hidden = true;
  b.setAttribute('aria-expanded', 'false');
  b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', String(!open));
    if (open) {
      out.classList.remove('open');
      setTimeout(() => { if (b.getAttribute('aria-expanded') === 'false') out.hidden = true; }, reduce ? 0 : 360);
    } else {
      out.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => out.classList.add('open')));
    }
  });
});

// Proof: a cited source is lit and the rest dims for a moment.
$$('.cites a').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href').slice(1);
  const li = document.getElementById(id);
  if (!li) return;
  e.preventDefault();
  li.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
  history.replaceState(null, '', `#${id}`);
  const list = li.parentElement;
  $$('.hit', list).forEach((x) => x.classList.remove('hit'));
  list.classList.add('proof');
  li.classList.add('hit');
  clearTimeout(list.dimTimer);
  list.dimTimer = setTimeout(() => list.classList.remove('proof'), 2600);
}));

// Player: the real site loads the YouTube embed only after this click (privacy-enhanced mode).
$$('[data-play]').forEach((b) => {
  b.addEventListener('click', () => {
    b.querySelector('.play').textContent = 'Prototype: the video loads here after the click';
  });
});

// Never leave content hidden: after 4 s, anything already on screen or above it is shown,
// even if an observer did not fire. Content further down keeps its entrance.
setTimeout(() => {
  const seen = (el) => el.getBoundingClientRect().top < innerHeight;
  $$('.rise, .split-in').filter(seen).forEach((el) => el.classList.add('in'));
  $$('.ch').forEach((el) => el.classList.add('on'));
  $$('.hero, .mosaic, .blocks').filter(seen).forEach((el) => el.classList.add('on'));
  $$('.stage, .facts-board').filter(seen).forEach((el) => el.classList.add('lit'));
  $$('.sources').filter(seen).forEach((el) => el.classList.add('on'));
  $$('.chapters').filter(seen).forEach((el) => el.classList.add('in'));
  $$('.terminal').filter(seen).forEach((t) => $$('.ln', t).forEach((el) => el.classList.add('on')));
}, 4000);
