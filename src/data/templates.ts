import { ProjectTemplate } from '../types/studio';

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'blank',
    name: 'Blank HTML Document',
    category: 'Starter',
    description: 'Clean minimal HTML5 starter ready for rapid prototyping or pasting code.',
    accentColor: '#4D8DFF',
    html: `<main class="canvas">
  <h1>Blank HTML Document</h1>
  <p>Edit HTML, CSS, and JavaScript to build your page live.</p>
</main>`,
    css: `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  background: #f8fafc;
  color: #0f172a;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}

.canvas {
  max-width: 520px;
  text-align: center;
}

h1 {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 10px;
}

p {
  color: #475569;
  line-height: 1.6;
}`,
    js: `console.log('Blank document ready.');`,
  },
  {
    id: 'basic-website',
    name: 'Basic Website',
    category: 'Starter',
    description: 'Simple multi-section site with header navigation, content blocks, and footer.',
    accentColor: '#3B82F6',
    html: `<header class="site-header">
  <div class="container nav">
    <a class="brand" href="#top">Northwind Notes</a>
    <nav>
      <a href="#features">Features</a>
      <a href="#about">About</a>
      <a href="#contact">Contact</a>
    </nav>
  </div>
</header>

<main id="top" class="container">
  <section class="intro">
    <h1>Clear structure for everyday websites.</h1>
    <p>A lightweight semantic HTML5 layout built with responsive CSS Grid and zero dependencies.</p>
    <button id="helloBtn" type="button">Test Interaction</button>
    <span id="clickCount" class="count-label"></span>
  </section>

  <section id="features" class="grid">
    <article class="card">
      <h2>Fast Loading</h2>
      <p>Clean markup and concise styles keep pages responsive on every device.</p>
    </article>
    <article class="card">
      <h2>Accessible</h2>
      <p>Semantic landmarks, high-contrast type, and keyboard-friendly controls by default.</p>
    </article>
    <article class="card">
      <h2>Easy to Extend</h2>
      <p>Add new sections, custom fonts, or scripts without fighting complex tooling.</p>
    </article>
  </section>

  <section id="about" class="about">
    <h2>About this layout</h2>
    <p>Use this starter to draft documentation pages, local business sites, or quick frontend experiments directly in HTML Studio.</p>
  </section>
</main>

<footer id="contact" class="site-footer">
  <div class="container footer-inner">
    <span>Northwind Notes</span>
    <span>Built in HTML Studio</span>
  </div>
</footer>`,
    css: `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  color: #1e293b;
  background: #ffffff;
  line-height: 1.6;
}

.container {
  max-width: 960px;
  margin: 0 auto;
  padding: 0 24px;
}

.site-header {
  border-bottom: 1px solid #e2e8f0;
  background: #f8fafc;
}

.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
}

.brand {
  font-weight: 700;
  color: #0f172a;
  text-decoration: none;
}

nav {
  display: flex;
  gap: 20px;
}

nav a {
  color: #475569;
  text-decoration: none;
  font-size: 0.92rem;
}

nav a:hover {
  color: #2563eb;
}

.intro {
  padding: 72px 0 48px;
  max-width: 640px;
}

.intro h1 {
  font-size: clamp(2rem, 4vw, 2.8rem);
  line-height: 1.15;
  color: #0f172a;
  margin-bottom: 16px;
}

.intro p {
  font-size: 1.05rem;
  color: #475569;
  margin-bottom: 24px;
}

button {
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 10px 18px;
  font-size: 0.92rem;
  font-weight: 600;
  cursor: pointer;
}

button:hover {
  background: #1d4ed8;
}

.count-label {
  margin-left: 12px;
  font-size: 0.88rem;
  color: #64748b;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 48px;
}

.card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 24px;
  background: #f8fafc;
}

.card h2 {
  font-size: 1.1rem;
  margin-bottom: 8px;
  color: #0f172a;
}

.card p {
  color: #475569;
  font-size: 0.94rem;
}

.about {
  border-top: 1px solid #e2e8f0;
  padding: 40px 0 64px;
  max-width: 640px;
}

.about h2 {
  font-size: 1.35rem;
  margin-bottom: 10px;
}

.about p {
  color: #475569;
}

.site-footer {
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
  padding: 24px 0;
  font-size: 0.86rem;
  color: #64748b;
}

.footer-inner {
  display: flex;
  justify-content: space-between;
}`,
    js: `let count = 0;
const btn = document.getElementById('helloBtn');
const label = document.getElementById('clickCount');

btn.addEventListener('click', () => {
  count += 1;
  label.textContent = \`Clicked \${count} \${count === 1 ? 'time' : 'times'}\`;
  console.log('Button clicked:', count);
});

console.info('Basic Website template initialized.');`,
  },
  {
    id: 'responsive-landing',
    name: 'Responsive Landing Page',
    category: 'Marketing',
    description: 'Modern SaaS landing page with responsive grid, value pillars, and interactive demo modal.',
    accentColor: '#2563EB',
    html: `<header class="topbar">
  <div class="wrap topbar-inner">
    <span class="logo">Fieldwork</span>
    <nav class="links">
      <a href="#workflow">Workflow</a>
      <a href="#metrics">Results</a>
      <a href="#pricing">Pricing</a>
    </nav>
    <button id="openModal" class="btn-primary" type="button">Request Demo</button>
  </div>
</header>

<main>
  <section class="hero wrap">
    <div class="hero-copy">
      <h1>Plan site operations without spreadsheet chaos.</h1>
      <p>Coordinate schedules, field checklists, and equipment handoffs from one calm workspace designed for distributed teams.</p>
      <div class="actions">
        <button id="startTrial" class="btn-primary" type="button">Start Free Trial</button>
        <a href="#workflow" class="btn-ghost">See how it works</a>
      </div>
    </div>
    <div class="hero-visual" aria-hidden="true">
      <div class="mock-bar"></div>
      <div class="mock-grid">
        <div class="mock-cell accent"><strong>18</strong><span>Active sites</span></div>
        <div class="mock-cell"><strong>94%</strong><span>On schedule</span></div>
        <div class="mock-cell wide">
          <div class="progress-row"><span>Site Alpha</span><span>82%</span></div>
          <div class="track"><div class="fill" style="width:82%"></div></div>
          <div class="progress-row"><span>Dock North</span><span>64%</span></div>
          <div class="track"><div class="fill" style="width:64%"></div></div>
        </div>
      </div>
    </div>
  </section>

  <section id="workflow" class="section wrap">
    <h2>Built for clarity under deadline pressure</h2>
    <div class="three-col">
      <article class="pillar">
        <h3>01. Unified Schedule</h3>
        <p>Keep crew shifts, inspections, and vendor arrivals aligned in a single live timeline.</p>
      </article>
      <article class="pillar">
        <h3>02. Structured Reports</h3>
        <p>Turn daily field notes into clean PDF summaries without retyping observations.</p>
      </article>
      <article class="pillar">
        <h3>03. Instant Handoffs</h3>
        <p>Pass open tasks cleanly between morning and evening teams with clear ownership.</p>
      </article>
    </div>
  </section>

  <section id="metrics" class="band">
    <div class="wrap stats">
      <div><strong>420+</strong><span>Teams running daily</span></div>
      <div><strong>6.4 hrs</strong><span>Saved weekly per lead</span></div>
      <div><strong>99.95%</strong><span>Historical uptime</span></div>
    </div>
  </section>

  <section id="pricing" class="section wrap">
    <h2>Simple annual pricing</h2>
    <div class="pricing-grid">
      <div class="plan">
        <h3>Starter</h3>
        <p class="price">$29<span>/mo</span></p>
        <ul>
          <li>Up to 5 team members</li>
          <li>Unlimited checklists</li>
          <li>Email support</li>
        </ul>
      </div>
      <div class="plan featured">
        <h3>Operations</h3>
        <p class="price">$79<span>/mo</span></p>
        <ul>
          <li>Up to 30 team members</li>
          <li>Custom report exports</li>
          <li>Priority onboarding</li>
        </ul>
      </div>
    </div>
  </section>
</main>

<div id="demoModal" class="modal" hidden>
  <div class="modal-card">
    <h3>Book a quick walkthrough</h3>
    <p>Enter your work email and we will send available times.</p>
    <form id="demoForm">
      <input type="email" required placeholder="you@company.com" />
      <div class="modal-actions">
        <button type="button" id="closeModal" class="btn-ghost">Cancel</button>
        <button type="submit" class="btn-primary">Send Request</button>
      </div>
    </form>
  </div>
</div>`,
    css: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: system-ui, -apple-system, sans-serif;
  background: #0f1218;
  color: #edf0f5;
  line-height: 1.55;
}
.wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
.topbar { border-bottom: 1px solid #232833; background: #141820; }
.topbar-inner { height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.logo { font-weight: 700; font-size: 1.05rem; letter-spacing: -0.02em; }
.links { display: flex; gap: 24px; }
.links a { color: #9ea7b8; text-decoration: none; font-size: 0.9rem; }
.links a:hover { color: #fff; }
.btn-primary {
  background: #4d8dff; color: #09111f; border: none; border-radius: 6px;
  padding: 9px 16px; font-weight: 600; font-size: 0.88rem; cursor: pointer;
}
.btn-primary:hover { background: #6ba1ff; }
.btn-ghost {
  color: #cbd5e1; text-decoration: none; border: 1px solid #2b3240; border-radius: 6px;
  padding: 9px 16px; font-size: 0.88rem; background: transparent; cursor: pointer;
}
.hero {
  display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 48px; align-items: center; padding: 80px 24px;
}
.hero h1 { font-size: clamp(2.1rem, 4vw, 3.2rem); line-height: 1.1; letter-spacing: -0.025em; margin-bottom: 18px; }
.hero p { color: #9ea7b8; font-size: 1.05rem; max-width: 520px; margin-bottom: 28px; }
.actions { display: flex; gap: 12px; flex-wrap: wrap; }
.hero-visual {
  border: 1px solid #262c38; border-radius: 10px; background: #161a22; padding: 20px;
}
.mock-bar { height: 10px; width: 42%; background: #262c38; border-radius: 99px; margin-bottom: 18px; }
.mock-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.mock-cell {
  border: 1px solid #262c38; border-radius: 8px; padding: 16px; background: #11141a;
  display: flex; flex-direction: column; gap: 4px;
}
.mock-cell.accent { border-color: rgba(77, 141, 255, 0.45); }
.mock-cell strong { font-size: 1.6rem; font-variant-numeric: tabular-nums; }
.mock-cell span { font-size: 0.82rem; color: #8c95a7; }
.mock-cell.wide { grid-column: 1 / -1; gap: 10px; }
.progress-row { display: flex; justify-content: space-between; font-size: 0.82rem; color: #cbd5e1; }
.track { height: 6px; background: #222732; border-radius: 99px; overflow: hidden; }
.fill { height: 100%; background: #4d8dff; border-radius: 99px; }
.section { padding: 64px 24px; }
.section h2 { font-size: 1.6rem; margin-bottom: 28px; letter-spacing: -0.02em; }
.three-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; }
.pillar { border: 1px solid #242a35; border-radius: 8px; padding: 24px; background: #141820; }
.pillar h3 { font-size: 1.05rem; margin-bottom: 8px; }
.pillar p { color: #9ea7b8; font-size: 0.92rem; }
.band { border-top: 1px solid #232833; border-bottom: 1px solid #232833; background: #141820; padding: 40px 0; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.stats div { display: flex; flex-direction: column; gap: 4px; }
.stats strong { font-size: 2rem; font-variant-numeric: tabular-nums; }
.stats span { color: #8c95a7; font-size: 0.88rem; }
.pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; max-width: 720px; }
.plan { border: 1px solid #242a35; border-radius: 8px; padding: 24px; background: #141820; }
.plan.featured { border-color: #4d8dff; }
.price { font-size: 2rem; font-weight: 700; margin: 10px 0 16px; }
.price span { font-size: 0.9rem; font-weight: 400; color: #8c95a7; }
.plan ul { list-style: none; display: grid; gap: 8px; color: #b5bece; font-size: 0.92rem; }
.modal {
  position: fixed; inset: 0; background: rgba(0,0,0,0.65); display: grid; place-items: center; padding: 24px;
}
.modal[hidden] { display: none; }
.modal-card {
  width: 100%; max-width: 400px; background: #161a22; border: 1px solid #2c3342;
  border-radius: 10px; padding: 24px; display: grid; gap: 14px;
}
.modal-card input {
  width: 100%; padding: 10px 12px; border-radius: 6px; border: 1px solid #303747;
  background: #0f1218; color: #fff; font-size: 0.92rem; margin-bottom: 12px;
}
.modal-actions { display: flex; justify-content: flex-end; gap: 10px; }
@media (max-width: 760px) {
  .hero { grid-template-columns: 1fr; padding: 48px 24px; }
  .links { display: none; }
  .stats { grid-template-columns: 1fr; }
}`,
    js: `const modal = document.getElementById('demoModal');
const openBtn = document.getElementById('openModal');
const closeBtn = document.getElementById('closeModal');
const trialBtn = document.getElementById('startTrial');
const form = document.getElementById('demoForm');

openBtn.addEventListener('click', () => { modal.hidden = false; });
trialBtn.addEventListener('click', () => { modal.hidden = false; });
closeBtn.addEventListener('click', () => { modal.hidden = true; });
modal.addEventListener('click', (e) => { if (e.target === modal) modal.hidden = true; });

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = form.querySelector('input').value;
  console.log('Demo request submitted for:', email);
  modal.hidden = true;
  form.reset();
});`,
  },
  {
    id: 'portfolio',
    name: 'Portfolio Website',
    category: 'Creative',
    description: 'Editorial portfolio with filterable project grid and clean case-study typography.',
    accentColor: '#6366F1',
    html: `<div class="page">
  <header class="header">
    <div>
      <h1>Daniel Mensah</h1>
      <p class="role">Frontend Engineer &amp; Interface Designer · Accra</p>
    </div>
    <a class="contact-link" href="mailto:hello@example.com">Get in touch</a>
  </header>

  <section class="intro">
    <p>I design and build fast, resilient web interfaces for independent publishers, developer tools, and product teams.</p>
  </section>

  <section class="filters" aria-label="Filter projects">
    <button class="filter active" data-cat="all" type="button">All</button>
    <button class="filter" data-cat="web" type="button">Web Apps</button>
    <button class="filter" data-cat="ui" type="button">Design Systems</button>
    <button class="filter" data-cat="editorial" type="button">Editorial</button>
  </section>

  <section id="projects" class="work-grid">
    <article class="work" data-cat="web">
      <div class="thumb t1"></div>
      <div class="meta"><span>Web Apps</span><span>2026</span></div>
      <h2>Chronicle Audio Console</h2>
      <p>Browser-based podcast mastering interface with waveform scrubbing.</p>
    </article>
    <article class="work" data-cat="ui">
      <div class="thumb t2"></div>
      <div class="meta"><span>Design Systems</span><span>2025</span></div>
      <h2>Meridian UI Kit</h2>
      <p>Accessible component primitives for three financial dashboards.</p>
    </article>
    <article class="work" data-cat="editorial">
      <div class="thumb t3"></div>
      <div class="meta"><span>Editorial</span><span>2025</span></div>
      <h2>Coastline Quarterly</h2>
      <p>Typography-first digital magazine with offline reading mode.</p>
    </article>
    <article class="work" data-cat="web">
      <div class="thumb t4"></div>
      <div class="meta"><span>Web Apps</span><span>2024</span></div>
      <h2>Parcel Track Lite</h2>
      <p>Real-time dispatch board built for regional courier teams.</p>
    </article>
  </section>
</div>`,
    css: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: system-ui, -apple-system, sans-serif;
  background: #faf9f6;
  color: #171717;
  line-height: 1.55;
}
.page { max-width: 980px; margin: 0 auto; padding: 56px 24px 80px; }
.header {
  display: flex; justify-content: space-between; align-items: baseline;
  border-bottom: 1px solid #e2dfd7; padding-bottom: 24px; gap: 16px; flex-wrap: wrap;
}
h1 { font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; }
.role { color: #66635c; font-size: 0.9rem; margin-top: 2px; }
.contact-link { color: #171717; font-size: 0.9rem; font-weight: 600; text-underline-offset: 4px; }
.intro { padding: 40px 0 28px; max-width: 650px; font-size: 1.45rem; line-height: 1.38; letter-spacing: -0.015em; }
.filters { display: flex; gap: 8px; margin-bottom: 28px; flex-wrap: wrap; }
.filter {
  border: 1px solid #dad6cc; background: transparent; color: #52504a;
  padding: 6px 14px; border-radius: 6px; font-size: 0.85rem; cursor: pointer;
}
.filter.active { background: #171717; color: #faf9f6; border-color: #171717; }
.work-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 28px; }
.work { display: flex; flex-direction: column; gap: 10px; }
.work[hidden] { display: none; }
.thumb { aspect-ratio: 16 / 10; border-radius: 6px; border: 1px solid #e2dfd7; }
.t1 { background: linear-gradient(135deg, #1d2433 0%, #374667 100%); }
.t2 { background: linear-gradient(135deg, #e5e8f2 0%, #c6cfe8 100%); }
.t3 { background: linear-gradient(135deg, #2d2926 0%, #5c534c 100%); }
.t4 { background: linear-gradient(135deg, #dfe8e4 0%, #b7cfc5 100%); }
.meta { display: flex; justify-content: space-between; font-size: 0.8rem; color: #6c6860; }
.work h2 { font-size: 1.15rem; letter-spacing: -0.01em; }
.work p { color: #52504a; font-size: 0.92rem; }`,
    js: `const buttons = document.querySelectorAll('.filter');
const cards = document.querySelectorAll('.work');

buttons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const cat = btn.dataset.cat;
    buttons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    cards.forEach((card) => {
      card.hidden = cat !== 'all' && card.dataset.cat !== cat;
    });
    console.log('Filtered portfolio by:', cat);
  });
});`,
  },
  {
    id: 'business-website',
    name: 'Business Website',
    category: 'Marketing',
    description: 'Clean corporate service website with expertise list, credentials, and inquiry form.',
    accentColor: '#0EA5E9',
    html: `<header class="nav-wrap">
  <div class="container nav">
    <strong>Harborline Advisory</strong>
    <div class="nav-links">
      <a href="#services">Services</a>
      <a href="#process">Approach</a>
      <a href="#contact">Contact</a>
    </div>
  </div>
</header>

<section class="hero">
  <div class="container">
    <h1>Practical engineering &amp; operations consulting for growing firms.</h1>
    <p>We partner with logistics, manufacturing, and energy teams to streamline systems and reduce operating bottlenecks.</p>
    <a class="cta" href="#contact">Schedule a consultation</a>
  </div>
</section>

<section id="services" class="section container">
  <h2>Core Services</h2>
  <div class="services">
    <div class="service">
      <h3>Process Audits</h3>
      <p>Comprehensive review of workflows, reporting cycles, and vendor handoffs.</p>
    </div>
    <div class="service">
      <h3>Systems Modernization</h3>
      <p>Incremental migration away from fragile spreadsheets to maintainable software.</p>
    </div>
    <div class="service">
      <h3>Team Enablement</h3>
      <p>Playbooks, internal training, and hands-on transition leadership.</p>
    </div>
  </div>
</section>

<section id="process" class="alt-band">
  <div class="container">
    <h2>Engagement Approach</h2>
    <ol class="steps">
      <li><strong>Week 1–2:</strong> Discovery interviews &amp; baseline metrics.</li>
      <li><strong>Week 3–6:</strong> Targeted pilot &amp; workflow architecture.</li>
      <li><strong>Week 7+:</strong> Rollout, staff training, and quarterly review.</li>
    </ol>
  </div>
</section>

<section id="contact" class="section container">
  <h2>Start a Conversation</h2>
  <form id="contactForm" class="form">
    <label>Full name <input type="text" required placeholder="Alex Morgan" /></label>
    <label>Work email <input type="email" required placeholder="alex@company.com" /></label>
    <label>How can we help? <textarea rows="3" required placeholder="Tell us about your project"></textarea></label>
    <button type="submit" class="cta">Submit Inquiry</button>
    <p id="formFeedback" class="feedback"></p>
  </form>
</section>`,
    css: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, -apple-system, sans-serif; color: #162032; background: #fff; line-height: 1.6; }
.container { max-width: 1020px; margin: 0 auto; padding: 0 24px; }
.nav-wrap { border-bottom: 1px solid #e2e8f0; background: #fff; }
.nav { height: 64px; display: flex; align-items: center; justify-content: space-between; }
.nav-links { display: flex; gap: 22px; }
.nav-links a { color: #475569; text-decoration: none; font-size: 0.9rem; }
.hero { background: #102038; color: #f8fafc; padding: 76px 0; }
.hero h1 { font-size: clamp(1.9rem, 3.8vw, 2.75rem); max-width: 680px; line-height: 1.18; margin-bottom: 16px; }
.hero p { color: #cbd5e1; max-width: 560px; margin-bottom: 24px; }
.cta {
  display: inline-block; background: #0284c7; color: #fff; text-decoration: none;
  border: none; border-radius: 6px; padding: 11px 20px; font-weight: 600; cursor: pointer;
}
.section { padding: 60px 24px; }
h2 { font-size: 1.45rem; margin-bottom: 24px; color: #0f172a; }
.services { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 20px; }
.service { border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; }
.service h3 { font-size: 1.05rem; margin-bottom: 8px; }
.service p { color: #475569; font-size: 0.92rem; }
.alt-band { background: #f1f5f9; padding: 52px 0; }
.steps { display: grid; gap: 12px; padding-left: 20px; color: #334155; }
.form { max-width: 480px; display: grid; gap: 14px; }
label { display: grid; gap: 6px; font-size: 0.88rem; font-weight: 600; color: #334155; }
input, textarea {
  font: inherit; padding: 9px 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-weight: 400;
}
.feedback { color: #0f766e; font-size: 0.9rem; font-weight: 500; }`,
    js: `const form = document.getElementById('contactForm');
const feedback = document.getElementById('formFeedback');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  feedback.textContent = 'Thank you. Your inquiry has been recorded locally for preview.';
  console.log('Contact form submitted.');
  form.reset();
});`,
  },
  {
    id: 'dashboard',
    name: 'Dashboard Interface',
    category: 'Application',
    description: 'Compact analytics dashboard with KPI row, interactive bar chart (Canvas), and sortable table.',
    accentColor: '#4D8DFF',
    html: `<div class="app">
  <aside class="sidebar">
    <div class="brand">PulseOps</div>
    <nav class="side-nav">
      <a class="active" href="#">Overview</a>
      <a href="#">Revenue</a>
      <a href="#">Customers</a>
      <a href="#">Invoices</a>
      <a href="#">Settings</a>
    </nav>
  </aside>

  <main class="main">
    <header class="header">
      <h1>Overview</h1>
      <div class="range">
        <button class="seg active" data-period="7d" type="button">7 days</button>
        <button class="seg" data-period="30d" type="button">30 days</button>
      </div>
    </header>

    <section class="kpis">
      <div class="kpi"><span>Total Revenue</span><strong id="kpiRev">$48,240</strong><small>+12.4% vs prior</small></div>
      <div class="kpi"><span>Active Accounts</span><strong id="kpiAcc">1,284</strong><small>+48 this period</small></div>
      <div class="kpi"><span>Conversion</span><strong id="kpiConv">3.8%</strong><small>+0.4 pts</small></div>
      <div class="kpi"><span>Avg. Response</span><strong id="kpiResp">1.4 h</strong><small>-18% faster</small></div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <h2>Daily Activity</h2>
        <span id="chartLabel" class="muted">Last 7 days</span>
      </div>
      <canvas id="barChart" width="720" height="220"></canvas>
    </section>

    <section class="panel">
      <h2>Recent Accounts</h2>
      <table>
        <thead>
          <tr><th>Account</th><th>Plan</th><th>Status</th><th class="num">MRR</th></tr>
        </thead>
        <tbody>
          <tr><td>Northstar Labs</td><td>Business</td><td>Active</td><td class="num">$1,200</td></tr>
          <tr><td>Kestrel Freight</td><td>Pro</td><td>Active</td><td class="num">$480</td></tr>
          <tr><td>Cedar Health</td><td>Business</td><td>Trial</td><td class="num">$0</td></tr>
          <tr><td>Brampton Press</td><td>Starter</td><td>Active</td><td class="num">$190</td></tr>
        </tbody>
      </table>
    </section>
  </main>
</div>`,
    css: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, -apple-system, sans-serif; background: #111318; color: #e8ecf2; }
.app { display: grid; grid-template-columns: 210px 1fr; min-height: 100vh; }
.sidebar { background: #161920; border-right: 1px solid #242934; padding: 20px 14px; }
.brand { font-weight: 700; font-size: 1rem; padding: 0 10px 20px; }
.side-nav { display: grid; gap: 4px; }
.side-nav a {
  color: #8f98aa; text-decoration: none; font-size: 0.88rem; padding: 8px 10px; border-radius: 6px;
}
.side-nav a.active, .side-nav a:hover { background: #202530; color: #fff; }
.main { padding: 24px 28px; display: grid; gap: 20px; align-content: start; }
.header { display: flex; justify-content: space-between; align-items: center; }
h1 { font-size: 1.35rem; font-weight: 600; }
.range { display: flex; background: #1a1e27; border: 1px solid #262c38; border-radius: 6px; padding: 2px; }
.seg {
  border: none; background: transparent; color: #8f98aa; font-size: 0.8rem;
  padding: 5px 12px; border-radius: 4px; cursor: pointer;
}
.seg.active { background: #4d8dff; color: #09111f; font-weight: 600; }
.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 14px; }
.kpi {
  background: #171a22; border: 1px solid #242934; border-radius: 8px; padding: 16px;
  display: grid; gap: 4px;
}
.kpi span { font-size: 0.8rem; color: #8f98aa; }
.kpi strong { font-size: 1.45rem; font-variant-numeric: tabular-nums; }
.kpi small { font-size: 0.78rem; color: #34d399; }
.panel { background: #171a22; border: 1px solid #242934; border-radius: 8px; padding: 18px; }
.panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
h2 { font-size: 0.96rem; font-weight: 600; }
.muted { font-size: 0.8rem; color: #8f98aa; }
canvas { width: 100%; height: 220px; display: block; }
table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 0.86rem; }
th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #232833; }
th { color: #8f98aa; font-weight: 500; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
@media (max-width: 720px) { .app { grid-template-columns: 1fr; } .sidebar { display: none; } }`,
    js: `const canvas = document.getElementById('barChart');
const ctx = canvas.getContext('2d');

const datasets = {
  '7d': {
    label: 'Last 7 days',
    values: [42, 58, 49, 76, 68, 92, 84],
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    rev: '$48,240', acc: '1,284', conv: '3.8%', resp: '1.4 h'
  },
  '30d': {
    label: 'Last 30 days',
    values: [38, 44, 52, 60, 56, 70, 79, 85, 81, 95],
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10'],
    rev: '$184,910', acc: '1,342', conv: '4.1%', resp: '1.2 h'
  }
};

function draw(period) {
  const data = datasets[period];
  document.getElementById('chartLabel').textContent = data.label;
  document.getElementById('kpiRev').textContent = data.rev;
  document.getElementById('kpiAcc').textContent = data.acc;
  document.getElementById('kpiConv').textContent = data.conv;
  document.getElementById('kpiResp').textContent = data.resp;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const padX = 28;
  const padY = 24;
  const max = 100;
  const slot = (w - padX * 2) / data.values.length;
  const barW = slot * 0.56;

  data.values.forEach((v, i) => {
    const barH = ((h - padY * 2) * v) / max;
    const x = padX + i * slot + (slot - barW) / 2;
    const y = h - padY - barH;
    ctx.fillStyle = '#4d8dff';
    ctx.fillRect(x, y, barW, barH);
    ctx.fillStyle = '#8f98aa';
    ctx.font = '12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(data.labels[i], x + barW / 2, h - 6);
  });
}

document.querySelectorAll('.seg').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.seg').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    draw(btn.dataset.period);
    console.log('Dashboard period switched to:', btn.dataset.period);
  });
});

draw('7d');`,
  },
  {
    id: 'auth-page',
    name: 'Login & Registration',
    category: 'Application',
    description: 'Accessible authentication card with tab switching, password visibility toggle, and validation.',
    accentColor: '#10B981',
    html: `<main class="auth-shell">
  <section class="auth-card">
    <div class="brand">LedgerBox</div>
    <div class="tabs" role="tablist">
      <button id="loginTab" class="tab active" type="button">Sign In</button>
      <button id="registerTab" class="tab" type="button">Create Account</button>
    </div>

    <form id="authForm" novalidate>
      <div id="nameGroup" class="field" hidden>
        <label for="fullName">Full name</label>
        <input id="fullName" type="text" placeholder="Jordan Taylor" />
      </div>
      <div class="field">
        <label for="email">Email address</label>
        <input id="email" type="email" required placeholder="name@company.com" />
      </div>
      <div class="field">
        <label for="password">Password</label>
        <div class="pw-wrap">
          <input id="password" type="password" required minlength="6" placeholder="At least 6 characters" />
          <button id="togglePw" type="button" class="pw-btn">Show</button>
        </div>
      </div>
      <p id="status" class="status"></p>
      <button id="submitBtn" class="submit" type="submit">Sign In</button>
    </form>
  </section>
</main>`,
    css: `* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: system-ui, -apple-system, sans-serif;
  background: #111318;
  color: #e8ecf2;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}
.auth-card {
  width: 100%; max-width: 390px; background: #191c23; border: 1px solid #262b36;
  border-radius: 10px; padding: 28px;
}
.brand { font-size: 1.15rem; font-weight: 700; margin-bottom: 18px; text-align: center; }
.tabs {
  display: grid; grid-template-columns: 1fr 1fr; background: #12151b;
  border: 1px solid #262b36; border-radius: 6px; padding: 3px; margin-bottom: 20px;
}
.tab {
  border: none; background: transparent; color: #8c95a7; padding: 8px;
  font-size: 0.86rem; border-radius: 4px; cursor: pointer; font-weight: 500;
}
.tab.active { background: #222733; color: #fff; }
.field { display: grid; gap: 6px; margin-bottom: 14px; }
.field[hidden] { display: none; }
label { font-size: 0.84rem; color: #b5bece; }
input {
  width: 100%; padding: 10px 12px; border-radius: 6px; border: 1px solid #2c3342;
  background: #12151b; color: #fff; font-size: 0.92rem;
}
input:focus { outline: 2px solid rgba(77, 141, 255, 0.5); border-color: #4d8dff; }
.pw-wrap { display: flex; gap: 6px; }
.pw-btn {
  border: 1px solid #2c3342; background: #12151b; color: #9ea7b8;
  border-radius: 6px; padding: 0 12px; font-size: 0.8rem; cursor: pointer;
}
.submit {
  width: 100%; background: #4d8dff; color: #09111f; border: none; border-radius: 6px;
  padding: 11px; font-weight: 600; font-size: 0.92rem; cursor: pointer; margin-top: 4px;
}
.status { font-size: 0.82rem; min-height: 18px; margin-bottom: 8px; color: #34d399; }
.status.err { color: #f87171; }`,
    js: `let mode = 'login';
const loginTab = document.getElementById('loginTab');
const registerTab = document.getElementById('registerTab');
const nameGroup = document.getElementById('nameGroup');
const submitBtn = document.getElementById('submitBtn');
const togglePw = document.getElementById('togglePw');
const pwInput = document.getElementById('password');
const statusEl = document.getElementById('status');
const form = document.getElementById('authForm');

function setMode(next) {
  mode = next;
  const isReg = mode === 'register';
  loginTab.classList.toggle('active', !isReg);
  registerTab.classList.toggle('active', isReg);
  nameGroup.hidden = !isReg;
  submitBtn.textContent = isReg ? 'Create Account' : 'Sign In';
  statusEl.textContent = '';
}

loginTab.addEventListener('click', () => setMode('login'));
registerTab.addEventListener('click', () => setMode('register'));

togglePw.addEventListener('click', () => {
  const show = pwInput.type === 'password';
  pwInput.type = show ? 'text' : 'password';
  togglePw.textContent = show ? 'Hide' : 'Show';
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const pw = pwInput.value;
  if (!email.includes('@')) {
    statusEl.className = 'status err';
    statusEl.textContent = 'Please enter a valid email address.';
    return;
  }
  if (pw.length < 6) {
    statusEl.className = 'status err';
    statusEl.textContent = 'Password must be at least 6 characters.';
    return;
  }
  statusEl.className = 'status';
  statusEl.textContent = mode === 'login' ? 'Signed in (demo validation passed).' : 'Account created (demo validation passed).';
  console.log('Auth action:', mode, email);
});`,
  },
  {
    id: 'product-page',
    name: 'Product Landing Page',
    category: 'Marketing',
    description: 'Clean hardware product page with finish selector, spec table, and cart counter.',
    accentColor: '#F59E0B',
    html: `<header class="bar">
  <div class="wrap bar-inner">
    <strong>Koma Audio</strong>
    <span class="cart">Bag (<span id="bagCount">0</span>)</span>
  </div>
</header>

<main class="wrap product">
  <div id="previewBox" class="visual">
    <svg viewBox="0 0 260 180" width="260" height="180" aria-label="Headphones illustration">
      <path d="M55 110 C55 45, 205 45, 205 110" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round"/>
      <rect x="38" y="96" width="34" height="58" rx="14" fill="currentColor"/>
      <rect x="188" y="96" width="34" height="58" rx="14" fill="currentColor"/>
    </svg>
  </div>

  <div class="details">
    <h1>Model 02 Studio Headphones</h1>
    <p class="price">$289</p>
    <p class="desc">Closed-back reference drivers tuned for long editing sessions, with replaceable memory foam pads and a detachable braided cable.</p>

    <div class="finish">
      <span class="label">Finish: <strong id="finishName">Graphite</strong></span>
      <div class="swatches">
        <button class="swatch active" data-name="Graphite" data-bg="#1f2430" data-fg="#d5dae3" style="background:#2d3340" type="button" aria-label="Graphite"></button>
        <button class="swatch" data-name="Stone" data-bg="#e8e5de" data-fg="#3e3a34" style="background:#cfc9be" type="button" aria-label="Stone"></button>
        <button class="swatch" data-name="Cobalt" data-bg="#182a4c" data-fg="#dbeafe" style="background:#2563eb" type="button" aria-label="Cobalt"></button>
      </div>
    </div>

    <button id="addBtn" class="add-btn" type="button">Add to Bag</button>

    <dl class="specs">
      <div><dt>Driver</dt><dd>45 mm dynamic</dd></div>
      <div><dt>Impedance</dt><dd>32 Ω</dd></div>
      <div><dt>Weight</dt><dd>248 g</dd></div>
      <div><dt>Cable</dt><dd>1.8 m removable</dd></div>
    </dl>
  </div>
</main>`,
    css: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, -apple-system, sans-serif; background: #fff; color: #16181d; }
.wrap { max-width: 1020px; margin: 0 auto; padding: 0 24px; }
.bar { border-bottom: 1px solid #e5e7eb; }
.bar-inner { height: 60px; display: flex; justify-content: space-between; align-items: center; }
.cart { font-size: 0.9rem; color: #4b5563; font-variant-numeric: tabular-nums; }
.product { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; padding: 56px 24px; align-items: center; }
.visual {
  aspect-ratio: 4 / 3; border-radius: 10px; background: #1f2430; color: #d5dae3;
  display: grid; place-items: center; transition: background 0.2s, color 0.2s;
}
h1 { font-size: 2rem; line-height: 1.15; letter-spacing: -0.02em; }
.price { font-size: 1.35rem; font-weight: 600; margin: 10px 0 14px; font-variant-numeric: tabular-nums; }
.desc { color: #4b5563; line-height: 1.6; margin-bottom: 24px; }
.label { display: block; font-size: 0.88rem; color: #4b5563; margin-bottom: 10px; }
.swatches { display: flex; gap: 10px; margin-bottom: 24px; }
.swatch {
  width: 28px; height: 28px; border-radius: 50%; border: 2px solid transparent; cursor: pointer;
  outline: 2px solid transparent; outline-offset: 2px;
}
.swatch.active { outline-color: #16181d; }
.add-btn {
  width: 100%; background: #16181d; color: #fff; border: none; border-radius: 6px;
  padding: 13px; font-size: 0.95rem; font-weight: 600; cursor: pointer; margin-bottom: 28px;
}
.add-btn:hover { background: #2c313d; }
.specs { border-top: 1px solid #e5e7eb; }
.specs div {
  display: flex; justify-content: space-between; padding: 10px 0;
  border-bottom: 1px solid #e5e7eb; font-size: 0.88rem;
}
dt { color: #6b7280; }
dd { font-weight: 500; font-variant-numeric: tabular-nums; }
@media (max-width: 720px) { .product { grid-template-columns: 1fr; } }`,
    js: `let count = 0;
const bag = document.getElementById('bagCount');
const preview = document.getElementById('previewBox');
const finishName = document.getElementById('finishName');

document.querySelectorAll('.swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
    btn.classList.add('active');
    preview.style.background = btn.dataset.bg;
    preview.style.color = btn.dataset.fg;
    finishName.textContent = btn.dataset.name;
    console.log('Selected finish:', btn.dataset.name);
  });
});

document.getElementById('addBtn').addEventListener('click', () => {
  count += 1;
  bag.textContent = count;
  console.log('Added Model 02 (' + finishName.textContent + ') to bag. Total:', count);
});`,
  },
  {
    id: 'blog-layout',
    name: 'Blog Layout',
    category: 'Creative',
    description: 'Readable editorial blog article layout with sidebar index and reading progress bar.',
    accentColor: '#8B5CF6',
    html: `<div id="progressBar" class="progress"></div>
<header class="site-head">
  <div class="wrap">
    <a href="#" class="pub">The Frontend Dispatch</a>
  </div>
</header>

<div class="wrap layout">
  <article>
    <p class="kicker">CSS Architecture · 5 min read</p>
    <h1>Designing calm developer interfaces that stay fast</h1>
    <p class="byline">By Hannah Osei · December 2026</p>

    <p>Great developer tools rarely win by looking louder than the code inside them. The best editors, terminals, and inspectors treat screen space carefully and let content carry the visual weight.</p>

    <h2 id="hierarchy">1. Establish quiet hierarchy</h2>
    <p>Rely on spacing, subtle hairline dividers, and deliberate typography rather than nested boxes or decorative badges. A single neutral palette with one accent color keeps attention focused where work happens.</p>

    <pre><code>:root {
  --surface-canvas: #111318;
  --surface-panel: #191c23;
  --accent-action: #4d8dff;
}</code></pre>

    <h2 id="performance">2. Keep rendering predictable</h2>
    <p>Debounce expensive preview updates, avoid unnecessary layout animations, and test on modest hardware. Responsiveness is felt in every keystroke.</p>

    <h2 id="isolation">3. Isolate user previews</h2>
    <p>Whenever a tool executes untrusted HTML or JavaScript, run it inside a sandboxed iframe without same-origin access so the workspace remains protected.</p>
  </article>

  <aside class="toc">
    <h3>On this page</h3>
    <a href="#hierarchy">Quiet hierarchy</a>
    <a href="#performance">Predictable rendering</a>
    <a href="#isolation">Isolate previews</a>
  </aside>
</div>`,
    css: `* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, -apple-system, sans-serif; background: #fff; color: #1e2430; line-height: 1.7; }
.progress { position: fixed; top: 0; left: 0; height: 3px; width: 0%; background: #4d8dff; z-index: 10; }
.site-head { border-bottom: 1px solid #e5e7eb; padding: 18px 0; }
.wrap { max-width: 980px; margin: 0 auto; padding: 0 24px; }
.pub { font-weight: 700; color: #111827; text-decoration: none; }
.layout { display: grid; grid-template-columns: minmax(0, 680px) 200px; gap: 48px; padding: 48px 24px 96px; }
.kicker { font-size: 0.85rem; color: #4f46e5; font-weight: 600; margin-bottom: 10px; }
h1 { font-size: clamp(1.9rem, 3.6vw, 2.5rem); line-height: 1.18; letter-spacing: -0.02em; margin-bottom: 10px; }
.byline { font-size: 0.88rem; color: #6b7280; margin-bottom: 28px; }
article p { margin-bottom: 18px; color: #334155; }
article h2 { font-size: 1.3rem; margin: 34px 0 12px; color: #0f172a; }
pre {
  background: #15171d; color: #e2e8f0; padding: 16px; border-radius: 8px;
  overflow-x: auto; font-size: 0.86rem; line-height: 1.55; margin: 20px 0;
}
.toc { position: sticky; top: 32px; align-self: start; display: grid; gap: 8px; border-left: 1px solid #e5e7eb; padding-left: 16px; }
.toc h3 { font-size: 0.8rem; color: #6b7280; font-weight: 600; margin-bottom: 4px; }
.toc a { font-size: 0.86rem; color: #475569; text-decoration: none; }
.toc a:hover { color: #111827; }
@media (max-width: 780px) { .layout { grid-template-columns: 1fr; } .toc { display: none; } }`,
    js: `const bar = document.getElementById('progressBar');
window.addEventListener('scroll', () => {
  const doc = document.documentElement;
  const max = doc.scrollHeight - doc.clientHeight;
  const pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
  bar.style.width = pct + '%';
});`,
  },
  {
    id: 'css-animation',
    name: 'CSS Animation Playground',
    category: 'Creative',
    description: 'Interactive keyframes showcase with speed control, play/pause toggle, and curve selector.',
    accentColor: '#EC4899',
    html: `<main class="studio">
  <header class="head">
    <h1>CSS Animation Playground</h1>
    <div class="controls">
      <button id="toggleBtn" type="button">Pause</button>
      <label>Speed <input id="speed" type="range" min="0.4" max="2.5" step="0.1" value="1" /><span id="speedVal">1.0x</span></label>
    </div>
  </header>

  <section class="grid">
    <div class="tile">
      <div class="orb"></div>
      <span>Float</span>
    </div>
    <div class="tile">
      <div class="spinner"></div>
      <span>Rotate</span>
    </div>
    <div class="tile">
      <div class="bars"><i></i><i></i><i></i><i></i></div>
      <span>Equalizer</span>
    </div>
    <div class="tile">
      <div class="morph"></div>
      <span>Morph</span>
    </div>
  </section>
</main>`,
    css: `* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --dur: 1s; --play: running; }
body {
  font-family: system-ui, -apple-system, sans-serif;
  background: #111318;
  color: #edf0f5;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}
.studio { width: 100%; max-width: 760px; }
.head {
  display: flex; justify-content: space-between; align-items: center;
  flex-wrap: wrap; gap: 16px; margin-bottom: 24px;
}
h1 { font-size: 1.35rem; font-weight: 600; }
.controls { display: flex; align-items: center; gap: 14px; font-size: 0.86rem; color: #9ea7b8; }
button {
  background: #4d8dff; color: #09111f; border: none; border-radius: 6px;
  padding: 7px 14px; font-weight: 600; cursor: pointer;
}
label { display: flex; align-items: center; gap: 8px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; }
.tile {
  aspect-ratio: 1; background: #191c23; border: 1px solid #262b36; border-radius: 10px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px;
}
.tile span { font-size: 0.84rem; color: #8c95a7; }
.orb {
  width: 44px; height: 44px; border-radius: 50%; background: #4d8dff;
  animation: float calc(var(--dur) * 1.8) ease-in-out infinite var(--play);
}
.spinner {
  width: 44px; height: 44px; border-radius: 50%;
  border: 4px solid #2a3140; border-top-color: #34d399;
  animation: spin calc(var(--dur) * 1.0) linear infinite var(--play);
}
.bars { display: flex; align-items: flex-end; gap: 6px; height: 44px; }
.bars i {
  width: 7px; height: 14px; background: #fbbf24; border-radius: 3px;
  animation: wave calc(var(--dur) * 1.1) ease-in-out infinite var(--play);
}
.bars i:nth-child(2) { animation-delay: 0.15s; }
.bars i:nth-child(3) { animation-delay: 0.3s; }
.bars i:nth-child(4) { animation-delay: 0.45s; }
.morph {
  width: 44px; height: 44px; background: #f472b6;
  animation: morph calc(var(--dur) * 2.4) ease-in-out infinite var(--play);
}
@keyframes float { 0%,100% { transform: translateY(6px); } 50% { transform: translateY(-10px); } }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes wave { 0%,100% { height: 12px; } 50% { height: 42px; } }
@keyframes morph {
  0%,100% { border-radius: 10px; transform: rotate(0deg); }
  50% { border-radius: 50%; transform: rotate(180deg); }
}`,
    js: `const root = document.documentElement;
const toggle = document.getElementById('toggleBtn');
const speed = document.getElementById('speed');
const speedVal = document.getElementById('speedVal');
let playing = true;

toggle.addEventListener('click', () => {
  playing = !playing;
  root.style.setProperty('--play', playing ? 'running' : 'paused');
  toggle.textContent = playing ? 'Pause' : 'Play';
  console.log('Animation playback:', playing ? 'running' : 'paused');
});

speed.addEventListener('input', () => {
  const rate = parseFloat(speed.value);
  root.style.setProperty('--dur', (1 / rate).toFixed(2) + 's');
  speedVal.textContent = rate.toFixed(1) + 'x';
});`,
  },
];

export const DEFAULT_TEMPLATE = PROJECT_TEMPLATES[2]; // Responsive Landing Page
