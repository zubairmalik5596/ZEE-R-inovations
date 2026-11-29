'use strict';

const { esc, href, emphasize, whatsappHref, telHref } = require('../util');
const { page } = require('../layout');
const { btn, icon, sectionHead, breadcrumbs, pageHero, serviceCard, projectCard, ctaBand, accordion, contentNote, whatsappButton } = require('../components');
const { contactForm, successModal, contactInfoCard } = require('../forms');
const schema = require('../schema');

/* ---------------------------------------------------------------- About */

function aboutPage(site) {
  const { cfg, services } = site;
  const depth = 0;
  const crumbs = [
    { label: 'Home', href: 'index.html', path: 'index.html' },
    { label: 'About', href: 'about.html', path: 'about.html' },
  ];

  const content = [
    pageHero({
      depth,
      image: 'assets/images/about/studio.jpg',
      imageAlt: 'The ZEE-R Innovations studio at night, with dark surfaces and cool blue lighting',
      eyebrow: 'About ZEE-R Innovations',
      titleHtml: 'A studio built on <em>identity and innovation.</em>',
      text: 'We are a digital solutions studio working with businesses that want their website, software and brand to feel like one considered thing — not four disconnected projects.',
      actions:
        btn('Work With Us', 'contact.html', { size: 'lg', icon: 'bi-arrow-up-right' }) +
        btn('See Our Work', 'projects.html', { variant: 'btn-ghost', size: 'lg' }),
      breadcrumbs: breadcrumbs(crumbs, depth),
    }),

    '<section class="section story">',
    '  <div class="container-xxl">',
    '    <div class="story__grid">',
    '      <div class="story__copy" data-reveal>',
    '        <p class="eyebrow">The dream behind ZEE-R</p>',
    '        <h2 class="section-title">A company that lived in one person\'s head <em>long before it had a name.</em></h2>',
    '        <p>ZEE-R Innovations was not assembled from a business plan. It began as a promise Zubair Malik made to himself years before the first client: that one day he would build a studio where good digital work was the rule rather than the exception, and where the person who shaped a project was still there when it went live.</p>',
    '        <p>For a long time that company existed only in notebooks and late nights — sketches of a logo, a list of services he was determined to master, folders of ideas saved for “someday”. Freelance work paid the bills, but every project doubled as research: what clients actually needed, where larger agencies kept letting them down, and what a smaller, more honest studio could do differently.</p>',
    '        <p>The dream was never to be the loudest name in the market. It was to be the studio that answers its phone, quotes honestly, delivers on the date it promised and leaves the client with something they can actually maintain. Those habits became the company\'s standards long before they became its marketing.</p>',
    '        <p>When ZEE-R Innovations finally opened its doors, it carried all of that with it — the patience of a plan held for years, the instincts of someone who learned by building, and the belief that identity and innovation belong in the same conversation. It is still, at its core, one founder\'s dream with a team now standing behind it.</p>',
    '      </div>',
    '      <figure class="story__media" data-reveal>',
    '        <img src="assets/images/about/studio.jpg" alt="Meeting table and acoustic panelling inside the ZEE-R studio" width="1392" height="752" loading="lazy" decoding="async">',
    '        <figcaption>Years of planning went into the studio Zubair eventually opened — every detail chosen before the first client walked in.</figcaption>',
    '      </figure>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section mission">',
    '  <div class="container-xxl">',
    '    <div class="grid grid--2">',
    '      <article class="panel" data-reveal>',
    '        <span class="panel__icon">' + icon('bi-compass') + '</span>',
    '        <h2 class="panel__title">Our mission</h2>',
    '        <p>To give growing businesses the quality of digital work usually reserved for larger companies — considered, functional and honest about what it can achieve.</p>',
    '      </article>',
    '      <article class="panel" data-reveal>',
    '        <span class="panel__icon">' + icon('bi-binoculars') + '</span>',
    '        <h2 class="panel__title">Our vision</h2>',
    '        <p>A studio known for work that holds up years after launch: websites and platforms that are still fast, still clear and still earning their place.</p>',
    '      </article>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section values">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'Core values',
      titleHtml: 'The principles we <em>actually work by.</em>',
      text: 'Not a poster in the office. These are the decisions we make when a project gets difficult.',
      split: true,
    }),
    '    <div class="grid grid--4">',
    cfg.values
      .map(
        (value, i) =>
          '      <article class="value-card" data-reveal data-reveal-delay="' + i * 0.06 + '">' +
          '<span class="value-card__icon">' + icon(value.icon) + '</span>' +
          '<h3 class="value-card__title">' + esc(value.title) + '</h3>' +
          '<p>' + esc(value.description) + '</p>' +
          '</article>'
      )
      .join('\n'),
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section why">',
    '  <div class="container-xxl">',
    '    <div class="why__grid">',
    '      <div class="why__head" data-reveal>',
    '        <p class="eyebrow">Why choose us</p>',
    '        <h2 class="section-title">Fewer layers.<br><em>Clearer work.</em></h2>',
    '        <p class="section-text">You speak to the people doing the work, and you get a straight answer when something needs to change.</p>',
    '      </div>',
    '      <ol class="why__list">',
    '        <li data-reveal><span class="why__num">01</span><div><h3>Direct access to the team</h3><p>No account manager relaying messages. The people designing and building your project are in the conversation.</p></div></li>',
    '        <li data-reveal><span class="why__num">02</span><div><h3>Scope agreed in writing</h3><p>Deliverables, timeline and cost are documented before work begins, so there is less room for surprises.</p></div></li>',
    '        <li data-reveal><span class="why__num">03</span><div><h3>Design and engineering together</h3><p>What is designed can be built. What is built can be maintained. Those constraints are considered from day one.</p></div></li>',
    '        <li data-reveal><span class="why__num">04</span><div><h3>Support after launch</h3><p>Handover includes documentation and access. If something needs attention afterwards, you know who to call.</p></div></li>',
    '      </ol>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section approach">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'Our approach',
      titleHtml: 'We ask first. We build in the open. <em>We hand over properly.</em>',
      split: true,
      text: 'Three habits that shape every project, whether it is a five-page website or a platform your team uses daily.',
    }),
    '    <div class="grid grid--3">',
    '      <article class="panel panel--plain" data-reveal><span class="panel__index">01</span><h3 class="panel__title">We ask first</h3><p>Discovery is not a formality. We want to understand the commercial goal, the audience and the constraint before proposing a solution.</p></article>',
    '      <article class="panel panel--plain" data-reveal><span class="panel__index">02</span><h3 class="panel__title">We build in the open</h3><p>Progress is visible at every stage. You see designs, working builds and the reasoning behind decisions while they can still change.</p></article>',
    '      <article class="panel panel--plain" data-reveal><span class="panel__index">03</span><h3 class="panel__title">We hand over properly</h3><p>Source files, accounts, documentation and training. You should be able to move forward with or without us.</p></article>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section capabilities-section">',
    '  <div class="container-xxl">',
    '    <div class="capabilities-section__inner" data-reveal>',
    '      <div>',
    '        <p class="eyebrow">Capabilities</p>',
    '        <h2 class="section-title">What we can take on.</h2>',
    '      </div>',
    '      <ul class="capabilities capabilities--large">',
    cfg.capabilities.map((c) => '        <li>' + icon(c.icon) + '<span>' + esc(c.label) + '</span></li>').join('\n'),
    '      </ul>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section founder founder--meet" id="founder">',
    '  <div class="container-xxl">',
    '    <div class="founder__grid">',
    '      <figure class="founder__portrait" data-reveal>',
    '        <img src="' + href(depth, cfg.founder.image) + '" alt="' + esc(cfg.founder.imageAlt) + '" width="880" height="1184" loading="lazy" decoding="async">',
    (cfg.founder.initials ? '        <span class="founder__monogram" aria-hidden="true">' + esc(cfg.founder.initials) + '</span>' : ''),
    '      </figure>',
    '      <div class="founder__copy" data-reveal>',
    '        <p class="eyebrow">Meet the founder</p>',
    '        <h2 class="founder__name">' + esc(cfg.founder.name) + '</h2>',
    (cfg.founder.fullName ? '        <p class="founder__fullname">' + esc(cfg.founder.fullName) + '</p>' : ''),
    '        <p class="founder__role">' + esc(cfg.founder.role) + '</p>',
    (cfg.founder.tagline ? '        <p class="founder__tagline">' + esc(cfg.founder.tagline) + '</p>' : ''),
        cfg.founder.bio
          .split(/\n\n+/)
          .map((p) => '        <p class="founder__bio">' + esc(p.trim()) + '</p>')
          .join('\n'),
    (cfg.founder.facts && cfg.founder.facts.length
      ? '        <ul class="founder__facts">\n' +
        cfg.founder.facts
          .map((f) => '          <li><span>' + esc(f.label) + '</span>' + esc(f.value) + '</li>')
          .join('\n') +
        '\n        </ul>'
      : ''),
    '        <div class="founder__actions">',
    '          <a class="btn btn-ghost" href="' + esc(cfg.founder.linkedin) + '" target="_blank" rel="noopener noreferrer">' + icon('bi-linkedin') + ' LinkedIn Profile</a>',
    '          <a class="link-arrow" href="author/zubair-malik.html">Full founder profile ' + icon('bi-arrow-right') + '</a>',
    '        </div>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>',

    ctaBand(cfg, {
      depth,
      eyebrow: 'Work with us',
      titleHtml: 'A studio small enough to care, <em>experienced enough to deliver.</em>',
      text: 'Tell us what you are planning. We will tell you honestly whether we are the right fit.',
      primaryLabel: 'Start a Conversation',
    }),
  ].join('\n');

  return page(cfg, {
    active: 'about',
    depth,
    path: 'about.html',
    title: 'About ZEE-R Innovations | Founded by Zubair Malik',
    description: 'Meet Zubair Malik, founder of ZEE-R Innovations: the long-held dream behind the studio, how it was built, and the standards it still works by.',
    keywords: ['ZEE-R Innovations', 'Zubair Malik', 'Zubair Malik founder', 'digital studio Pakistan', 'about ZEE-R'],
    ogImage: 'assets/images/about/studio.jpg',
    preloadImage: 'assets/images/about/studio.jpg',
    services,
    jsonld: [schema.organization(cfg), schema.person(cfg), schema.breadcrumb(cfg, crumbs)],
    content,
  });
}

/* ------------------------------------------------------------- Services */

function servicesPage(site) {
  const { cfg, services } = site;
  const depth = 0;
  const crumbs = [
    { label: 'Home', href: 'index.html', path: 'index.html' },
    { label: 'Services', href: 'services.html', path: 'services.html' },
  ];

  const content = [
    pageHero({
      depth,
      image: 'assets/images/services/services-hero.jpg',
      imageAlt: 'Hand interacting with glowing service icons beside the words Our Services',
      width: 1440,
      height: 925,
      eyebrow: 'Services',
      titleHtml: 'Capabilities that move the business <em>forward.</em>',
      text: 'Eight focused services that work as one system: the website, the software behind it, the brand people recognise and the campaigns that bring them there.',
      actions:
        btn('Start a Project', 'contact.html', { size: 'lg', icon: 'bi-arrow-up-right' }) +
        btn('See Our Work', 'projects.html', { variant: 'btn-ghost', size: 'lg' }),
      breadcrumbs: breadcrumbs(crumbs, depth),
    }),

    '<section class="section services-all" id="all-services">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'What we do',
      titleHtml: 'Choose the capability, <em>or the whole system.</em>',
      text: 'Every service is delivered by the same team, with the same standard of documentation and handover.',
      split: true,
    }),
    '    <div class="grid grid--3">',
    services.map((s) => '      ' + serviceCard(s, depth, { group: 'all-services' })).join('\n'),
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section engagements">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'How engagements work',
      titleHtml: 'Choose the shape that <em>fits the work.</em>',
      text: 'Not every project needs the same arrangement. These are the three ways clients usually work with us.',
      split: true,
    }),
    '    <div class="grid grid--3">',
    '      <article class="panel panel--plain" data-reveal><span class="panel__index">01</span><h3 class="panel__title">Fixed-scope project</h3><p>A defined outcome, a fixed price and a written timeline. Best for websites, identities, launches and one-off builds.</p></article>',
    '      <article class="panel panel--plain" data-reveal><span class="panel__index">02</span><h3 class="panel__title">Monthly retainer</h3><p>Ongoing design, development and marketing support with a predictable monthly cost and a prioritised queue.</p></article>',
    '      <article class="panel panel--plain" data-reveal><span class="panel__index">03</span><h3 class="panel__title">Advisory & support</h3><p>Senior input on a project your team is running, or maintenance for something we built earlier.</p></article>',
    '    </div>',
    '  </div>',
    '</section>',

    ctaBand(cfg, {
      depth,
      eyebrow: 'Not sure where to start?',
      titleHtml: 'Describe the problem. <em>We will name the service.</em>',
      text: 'Most enquiries do not arrive neatly labelled. Tell us what is not working and we will suggest the smallest sensible way forward.',
      primaryLabel: 'Discuss Your Project',
    }),
  ].join('\n');

  return page(cfg, {
    active: 'services',
    depth,
    path: 'services.html',
    title: 'Services | Web, Software, Marketing & Branding — ZEE-R',
    description: 'Explore ZEE-R Innovations services: web development, custom software, digital marketing, SEO, branding, social media, Meta and WhatsApp ads, and video editing.',
    keywords: ['web development services', 'software development services', 'digital marketing services', 'SEO services', 'branding services', 'social media marketing', 'meta ads', 'video editing services'],
    ogImage: 'assets/images/services/services-hero.jpg',
    preloadImage: 'assets/images/services/services-hero.jpg',
    services,
    jsonld: [
      schema.collection(
        cfg,
        'Services — ZEE-R Innovations',
        'Web development, custom software, digital marketing, SEO, branding and social media services.',
        'services.html',
        services.map((s) => ({ title: s.title, path: 'service/' + s.slug + '.html' }))
      ),
      schema.breadcrumb(cfg, crumbs),
    ],
    content,
  });
}

/* ------------------------------------------------------------- Projects */

function projectsPage(site) {
  const { cfg, services, projects } = site;
  const depth = 0;
  const crumbs = [
    { label: 'Home', href: 'index.html', path: 'index.html' },
    { label: 'Projects', href: 'projects.html', path: 'projects.html' },
  ];
  const categories = Array.from(new Set(projects.map((p) => p.category)));

  const content = [
    pageHero({
      depth,
      image: 'assets/images/projects/market-link.jpg',
      imageAlt: 'Market Link platform showing a live map of farmers and markets',
      width: 1184,
      height: 880,
      eyebrow: 'Selected work',
      titleHtml: 'Work that speaks <em>for itself.</em>',
      text: 'Platforms, management systems and online stores built for real constraints. Every project below has its own case study, with the problem, the build and what it does today.',
      actions:
        btn('Start Your Project', 'contact.html', { size: 'lg', icon: 'bi-arrow-up-right' }) +
        btn('Explore Services', 'services.html', { variant: 'btn-ghost', size: 'lg' }),
      breadcrumbs: breadcrumbs(crumbs, depth),
    }),

    '<section class="section projects-all" id="projects">',
    '  <div class="container-xxl">',
    '    <div class="projects-toolbar" data-reveal>',
    '      <div class="filter-bar" role="group" aria-label="Filter projects by category">',
    '        <button class="chip is-active" type="button" data-project-filter="all" aria-pressed="true">All Work</button>',
    categories.map((c) => '        <button class="chip" type="button" data-project-filter="' + esc(c) + '" aria-pressed="false">' + esc(c) + '</button>').join('\n'),
    '      </div>',
    '      <p class="projects-count" aria-live="polite"><span data-project-count>' + projects.length + '</span> projects</p>',
    '    </div>',
    '    <div class="projects-grid" data-project-grid>',
    projects.map((p, i) => '      ' + projectCard(p, depth, { wide: i % 3 === 0 })).join('\n'),
    '    </div>',
    '    <p class="projects-empty" data-project-empty hidden>No projects in this category yet. <button type="button" class="link-arrow" data-project-reset>Show all work</button></p>',
    '  </div>',
    '</section>',

    ctaBand(cfg, {
      depth,
      eyebrow: 'Your project next',
      titleHtml: 'Have something similar in mind? <em>Let\'s scope it properly.</em>',
      text: 'We will look at what you need, what already exists and what it will realistically take.',
      primaryLabel: 'Discuss a Similar Project',
    }),
  ].join('\n');

  return page(cfg, {
    active: 'projects',
    depth,
    path: 'projects.html',
    title: 'Projects & Portfolio | ZEE-R Innovations',
    description: 'Selected ZEE-R Innovations work: a farmer and market platform, a society management system and an e-commerce store, each with a full case study.',
    keywords: ['web design portfolio', 'software development portfolio', 'digital agency projects', 'branding portfolio Pakistan'],
    ogImage: 'assets/images/projects/market-link.jpg',
    preloadImage: 'assets/images/projects/market-link.jpg',
    services,
    jsonld: [
      schema.collection(
        cfg,
        'Projects — ZEE-R Innovations',
        'Case studies across web development, custom software and brand identity.',
        'projects.html',
        projects.map((p) => ({ title: p.title, path: 'project/' + p.slug + '.html' }))
      ),
      schema.breadcrumb(cfg, crumbs),
    ],
    content,
  });
}

/* ------------------------------------------------------------------ FAQ */

function faqPage(site) {
  const { cfg, services, faq } = site;
  const depth = 0;
  const crumbs = [
    { label: 'Home', href: 'index.html', path: 'index.html' },
    { label: 'FAQ', href: 'faq.html', path: 'faq.html' },
  ];

  const groups = faq.categories
    .map((category) => {
      const items = faq.items.filter((item) => item.category === category.id);
      if (!items.length) return '';
      return (
        '<div class="faq__group" data-faq-group data-category="' + esc(category.id) + '">' +
        '<h2 class="faq__group-title"><span class="faq__group-label">' + esc(category.label) + '</span><span class="faq__group-count">' + items.length + ' questions</span></h2>' +
        accordion(items, { prefix: 'faq-' + category.id }) +
        '</div>'
      );
    })
    .filter(Boolean)
    .join('\n');

  const content = [
    pageHero({
      depth,
      image: 'assets/images/hero/hero-2.jpg',
      imageAlt: 'Glass architecture lit with cool blue light',
      eyebrow: 'Frequently asked questions',
      titleHtml: 'Questions, <em>answered clearly.</em>',
      text: 'How we work, what things cost and what happens after launch. If your question is not here, ask us directly — you will get a straight answer.',
      actions: btn('Ask Us Directly', 'contact.html', { size: 'lg', icon: 'bi-arrow-up-right' }),
      breadcrumbs: breadcrumbs(crumbs, depth),
    }),

    '<section class="section faq" id="faq">',
    '  <div class="container-xxl">',
    '    <div class="faq-tools" data-reveal>',
    '      <div class="faq-search">',
    '        <label class="visually-hidden" for="faqSearch">Search frequently asked questions</label>',
    '        ' + icon('bi-search') + '',
    '        <input type="search" id="faqSearch" data-faq-search placeholder="Search questions…" autocomplete="off">',
    '        <button type="button" class="faq-search__clear" data-faq-clear aria-label="Clear search" hidden>' + icon('bi-x-lg') + '</button>',
    '      </div>',
    '      <div class="filter-bar" role="group" aria-label="Filter questions by category">',
    '        <button class="chip is-active" type="button" data-faq-filter="all" aria-pressed="true">All</button>',
    faq.categories.map((c) => '        <button class="chip" type="button" data-faq-filter="' + esc(c.id) + '" aria-pressed="false">' + esc(c.label) + '</button>').join('\n'),
    '      </div>',
    '    </div>',
    '    <div class="faq__groups" data-faq-groups>',
    groups,
    '    </div>',
    '    <div class="faq__empty" data-faq-empty hidden>',
    '      <p>No questions match that search.</p>',
    '      <a class="link-arrow" href="contact.html">Ask us directly ' + icon('bi-arrow-right') + '</a>',
    '    </div>',
    '    <div class="faq__foot" data-reveal>',
    '      <div><h2 class="faq__foot-title">Still unsure about something?</h2><p>Send a short message and we will answer honestly, even if the answer is that we are not the right fit.</p></div>',
    '      <div class="faq__foot-actions">' + btn('Contact Us', 'contact.html', { icon: 'bi-arrow-up-right' }) + whatsappButton(cfg, 'WhatsApp') + '</div>',
    '    </div>',
    '  </div>',
    '</section>',

    ctaBand(cfg, {
      depth,
      eyebrow: 'Ready when you are',
      titleHtml: 'One conversation usually answers <em>most questions.</em>',
      text: cfg.contact.responseTime,
      primaryLabel: 'Start a Conversation',
    }),
  ].join('\n');

  return page(cfg, {
    active: 'faq',
    depth,
    path: 'faq.html',
    title: 'Frequently Asked Questions | ZEE-R Innovations',
    description: 'Answers about working with ZEE-R Innovations: services, project timelines, pricing, process and ongoing support.',
    keywords: ['ZEE-R FAQ', 'web development pricing', 'project timeline', 'digital agency process'],
    ogImage: 'assets/images/hero/hero-2.jpg',
    preloadImage: 'assets/images/hero/hero-2.jpg',
    services,
    jsonld: [schema.faqPage(faq.items), schema.breadcrumb(cfg, crumbs)],
    content,
  });
}

/* -------------------------------------------------------------- Contact */

function contactPage(site) {
  const { cfg, services } = site;
  const depth = 0;
  const crumbs = [
    { label: 'Home', href: 'index.html', path: 'index.html' },
    { label: 'Contact', href: 'contact.html', path: 'contact.html' },
  ];

  const contactFaqs = [
    {
      question: 'How quickly will I hear back?',
      answer: 'Every enquiry is read within 24 hours. If it is urgent, call or message the number above — that reaches us directly instead of waiting in a queue.',
    },
    {
      question: 'What should I include in my message?',
      answer: 'The goal, what exists today, roughly when you need it and any budget range you are working with. A few lines is enough to start; we will ask the rest on the call.',
    },
    {
      question: 'Do you work with clients outside Pakistan?',
      answer: 'Yes. Most of the work happens remotely, with calls scheduled around your time zone and everything agreed in writing so both sides have a record.',
    },
    {
      question: 'Can you work with our existing website or team?',
      answer: 'Often. We can improve what is already there, work alongside an in-house developer, or take over a project that stalled — the first step is usually a short audit.',
    },
    {
      question: 'Do you take on small projects?',
      answer: 'Sometimes. A focused landing page, a brand refresh or a technical audit is a real project. If we are not the right fit, we will say so and point you somewhere better.',
    },
  ];

  const infoCards = [
    contactInfoCard(cfg, { icon: 'bi-envelope', label: 'Email', value: cfg.contact.email, note: 'Best for detailed briefs', href: 'mailto:' + cfg.contact.email }),
    contactInfoCard(cfg, { icon: 'bi-telephone', label: 'Phone', value: cfg.contact.phone, note: cfg.contact.hours, href: telHref(cfg.contact.phoneHref) }),
    contactInfoCard(cfg, { icon: 'bi-whatsapp', label: 'WhatsApp', value: cfg.contact.phone, note: 'Fastest response', href: whatsappHref(cfg), external: true }),
    contactInfoCard(cfg, { icon: 'bi-geo-alt', label: 'Location', value: cfg.contact.location, note: cfg.contact.locationNote }),
  ].join('\n');

  const content = [
    pageHero({
      depth,
      image: 'assets/images/about/studio.jpg',
      imageAlt: 'ZEE-R Innovations studio interior at night',
      eyebrow: 'Contact',
      titleHtml: 'Let\'s talk about <em>what you are building.</em>',
      text: 'Tell us the goal, the constraint and the timeline. We will reply within 24 hours with a clear next step — not a sales sequence.',
      actions:
        btn(cfg.contact.phone, telHref(cfg.contact.phoneHref), { size: 'lg', icon: 'bi-telephone' }) +
        whatsappButton(cfg, 'Message on WhatsApp'),
      breadcrumbs: breadcrumbs(crumbs, depth),
      scrollHref: '#contact',
      scrollLabel: 'Scroll to the form',
    }),

    '<section class="section contact" id="contact">',
    '  <div class="container-xxl">',
    '    <div class="contact__grid">',
    '      <div class="contact__aside">',
    '        <div class="contact__info" data-reveal>',
    '          <p class="eyebrow">Contact details</p>',
    '          <h2 class="contact__title">Reach us directly.</h2>',
    '          <div class="info-grid">',
    '            ' + infoCards,
    '          </div>',
    '          <div class="contact__social">',
    '            <p class="contact__social-label">Follow ZEE-R Innovations</p>',
    '            <div class="social-row">',
    cfg.social
      .map((s) => '              <a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(cfg.brand.name + ' on ' + s.name) + '">' + icon(s.icon) + '<span>' + esc(s.name) + '</span></a>')
      .join('\n'),
    '            </div>',
    '          </div>',
    '        </div>',
    '        <div class="contact__next" data-reveal>',
    '          <p class="eyebrow">What happens next</p>',
    '          <ol>',
    '            <li><span>01</span><div><h3>We read it properly</h3><p>Your message reaches the people who would do the work, not a shared inbox.</p></div></li>',
    '            <li><span>02</span><div><h3>A short conversation</h3><p>A 20–30 minute call to understand the goal and check whether we are a good fit.</p></div></li>',
    '            <li><span>03</span><div><h3>A written proposal</h3><p>Scope, timeline and cost, in plain language, with no obligation to proceed.</p></div></li>',
    '          </ol>',
    '        </div>',
    '      </div>',
    '      <div class="contact__form-panel" data-reveal>',
    '        <p class="eyebrow">Project enquiry</p>',
    '        <h2 class="contact__form-title">Tell us what you need.</h2>',
    '        <p class="contact__form-text">The more detail you give, the more useful our first reply will be.</p>',
    contactForm(cfg, services, { prefix: 'cf', source: 'contact-page', submitLabel: 'Send Message' }),
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section contact-engagements">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'Ways to work together',
      titleHtml: 'Three ways to <em>start.</em>',
      text: 'Most projects begin as one of these. If you are not sure which fits, say so in the form — that is part of what the first call is for.',
      split: true,
    }),
    '    <div class="grid grid--3">',
    '      <article class="panel" data-reveal><span class="panel__index">01</span><h3 class="panel__title">A single project</h3><p>A defined outcome with a clear start and end: a new website, a rebrand, a booking system or a campaign. Fixed scope, agreed milestones, one clean handover.</p></article>',
    '      <article class="panel" data-reveal><span class="panel__index">02</span><h3 class="panel__title">An ongoing partnership</h3><p>Reserved design and development time each month for businesses that keep shipping: new pages, product updates, campaigns and quiet ongoing support.</p></article>',
    '      <article class="panel" data-reveal><span class="panel__index">03</span><h3 class="panel__title">Advice and audit</h3><p>A focused review of what you already have — technical SEO, performance, conversion or brand consistency — with a prioritised list of what to fix first.</p></article>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section contact-faq">',
    '  <div class="container-xxl">',
    '    <div class="contact-faq__grid">',
    '      <div class="contact-faq__head" data-reveal>',
    '        <p class="eyebrow">Before you write</p>',
    '        <h2 class="section-title">Questions people ask <em>first.</em></h2>',
    '        <p class="section-text">If yours is not here, the full list covers scope, timelines, pricing and support in more detail.</p>',
    '        <a class="link-arrow" href="faq.html">Read the full FAQ ' + icon('bi-arrow-right') + '</a>',
    '      </div>',
    '      <div data-reveal>',
    accordion(contactFaqs, { prefix: 'contact-faq' }),
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="cta-band contact-band">',
    '  <div class="container-xxl cta-band__inner" data-reveal>',
    '    <div class="cta-band__copy">',
    '      <p class="eyebrow">Prefer to talk?</p>',
    '      <h2 class="cta-band__title">Call or message <em>directly.</em></h2>',
    '      <p class="cta-band__text">' + esc(cfg.contact.hours) + '. If we miss you, we call back the same day.</p>',
    '      <a class="link-arrow contact-band__email" href="mailto:' + esc(cfg.contact.email) + '">' + esc(cfg.contact.email) + ' ' + icon('bi-arrow-up-right') + '</a>',
    '    </div>',
    '    <div class="cta-band__actions">',
    btn(cfg.contact.phone, telHref(cfg.contact.phoneHref), { size: 'lg', icon: 'bi-telephone' }),
    btn('WhatsApp', whatsappHref(cfg), { size: 'lg', variant: 'btn-ghost', icon: 'bi-whatsapp', external: true }),
    '    </div>',
    '  </div>',
    '</section>',

    successModal(cfg, depth),
  ].join('\n');

  return page(cfg, {
    active: 'contact',
    depth,
    path: 'contact.html',
    title: 'Contact ZEE-R Innovations | Start a Project',
    description: 'Talk to ZEE-R Innovations about web development, software, branding or digital marketing. Email, phone and WhatsApp details, plus a project enquiry form.',
    keywords: ['contact ZEE-R Innovations', 'web development enquiry', 'digital agency contact Pakistan', 'hire web developer'],
    ogImage: 'assets/images/about/studio.jpg',
    preloadImage: 'assets/images/about/studio.jpg',
    services,
    jsonld: [schema.organization(cfg), schema.breadcrumb(cfg, crumbs)],
    content,
  });
}

/* ----------------------------------------------------------------- 404 */

function notFoundPage(site) {
  const { cfg, services } = site;
  const content = [
    '<section class="error-page">',
    '  <div class="container-xxl error-page__inner">',
    '    <p class="eyebrow">404 — Page not found</p>',
    '    <h1 class="error-page__title">This page has <em>moved on.</em></h1>',
    '    <p class="error-page__text">The link may be outdated, or the page may have been renamed. Everything else is still where you left it.</p>',
    '    <div class="error-page__actions">',
    btn('Back to Home', 'index.html', { size: 'lg', icon: 'bi-arrow-left' }),
    btn('Browse Services', 'services.html', { variant: 'btn-ghost', size: 'lg' }),
    '    </div>',
    '    <ul class="error-page__links">',
    '      <li><a href="projects.html">Projects</a></li>',
    '      <li><a href="about.html">About</a></li>',
    '      <li><a href="faq.html">FAQ</a></li>',
    '      <li><a href="contact.html">Contact</a></li>',
    '    </ul>',
    '  </div>',
    '</section>',
  ].join('\n');

  return page(cfg, {
    active: '404',
    depth: 0,
    path: '404.html',
    title: 'Page Not Found | ZEE-R Innovations',
    description: 'The page you are looking for could not be found. Return to the ZEE-R Innovations homepage or browse our services and projects.',
    robots: 'noindex, follow',
    services,
    content,
  });
}

module.exports = { aboutPage, servicesPage, projectsPage, faqPage, contactPage, notFoundPage };
