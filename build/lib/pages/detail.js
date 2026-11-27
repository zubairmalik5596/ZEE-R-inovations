'use strict';

const { esc, href, telHref } = require('../util');
const { page } = require('../layout');
const { btn, icon, sectionHead, breadcrumbs, serviceCard, projectCard, accordion, tagList, contentNote } = require('../components');
const { serviceModal, successModal } = require('../forms');
const schema = require('../schema');

function modalButton(label, extraClass) {
  return (
    '<button class="btn btn-solid btn-lg ' + (extraClass || '') + '" type="button" data-bs-toggle="modal" data-bs-target="#serviceModal">' +
    esc(label) + ' ' + icon('bi-arrow-up-right') +
    '</button>'
  );
}

/* ------------------------------------------------------ Service detail */

function servicePage(site, service) {
  const { cfg, services } = site;
  const depth = 1;
  const crumbs = [
    { label: 'Home', href: 'index.html', path: 'index.html' },
    { label: 'Services', href: 'services.html', path: 'services.html' },
    { label: service.title, href: 'service/' + service.slug + '.html', path: 'service/' + service.slug + '.html' },
  ];
  const related = service.relatedSlugs
    .map((slug) => services.find((s) => s.slug === slug))
    .filter(Boolean)
    .slice(0, 3);

  const content = [
    '<article class="service-detail">',

    '<section class="detail-hero">',
    '  <div class="container-xxl">',
    '    ' + breadcrumbs(crumbs, depth),
    '    <div class="detail-hero__grid">',
    '      <div class="detail-hero__copy">',
    '        <p class="eyebrow">Service — ' + esc(service.category) + '</p>',
    '        <h1 class="detail-hero__title">' + esc(service.title) + '</h1>',
    '        <p class="detail-hero__text">' + esc(service.shortDescription) + '</p>',
    '        <div class="detail-hero__actions">',
    '          ' + modalButton('Get This Service'),
    btn('Ask a Question', 'contact.html', { depth, variant: 'btn-ghost', size: 'lg' }),
    '        </div>',
    '        <dl class="detail-hero__meta">',
    '          <div><dt>Category</dt><dd>' + esc(service.category) + '</dd></div>',
    '          <div><dt>Engagement</dt><dd>Fixed scope or retainer</dd></div>',
    '          <div><dt>Delivery</dt><dd>Remote, worldwide</dd></div>',
    '        </dl>',
    '      </div>',
    '      <figure class="detail-hero__media" data-reveal>',
    '        <img src="' + href(depth, service.heroImage) + '" alt="' + esc(service.heroAlt) + '" width="1184" height="880" fetchpriority="high" decoding="async">',
    '        <span class="detail-hero__badge">' + icon(service.icon) + '<span>' + esc(service.category) + '</span></span>',
    '      </figure>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section detail-intro">',
    '  <div class="container-xxl">',
    '    <div class="detail-intro__grid">',
    '      <div class="detail-intro__copy" data-reveal>',
    '        <p class="eyebrow">Overview</p>',
    '        <h2 class="section-title">' + esc(service.introHeading) + '</h2>',
    service.fullDescription.map((p) => '        <p>' + esc(p) + '</p>').join('\n'),
    '        <a class="link-arrow" href="' + href(depth, 'projects.html') + '">See related work ' + icon('bi-arrow-right') + '</a>',
    '      </div>',
    '      <aside class="feature-panel" data-reveal>',
    '        <h3 class="feature-panel__title">Key features</h3>',
    '        <ul class="check-list">',
    service.features.map((f) => '          <li>' + icon('bi-check2') + '<span>' + esc(f) + '</span></li>').join('\n'),
    '        </ul>',
    '      </aside>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section offerings" id="offerings">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'What we offer',
      titleHtml: 'Included in <em>' + esc(service.title.toLowerCase()) + '.</em>',
      text: 'Each engagement is scoped to what you actually need. These are the pieces we most often deliver.',
      split: true,
    }),
    '    <div class="grid grid--3">',
    service.offerings
      .map(
        (o, i) =>
          '      <article class="offer-card" data-reveal data-reveal-delay="' + i * 0.05 + '">' +
          '<span class="offer-card__num">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<h3 class="offer-card__title">' + esc(o.title) + '</h3>' +
          '<p>' + esc(o.text) + '</p>' +
          '</article>'
      )
      .join('\n'),
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section benefits">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'Why it matters',
      titleHtml: 'What this changes <em>for your business.</em>',
      text: 'Outcomes we design for, described in plain terms rather than promises.',
      split: true,
    }),
    '    <div class="grid grid--2">',
    service.benefits
      .map(
        (b, i) =>
          '      <article class="benefit" data-reveal data-reveal-delay="' + i * 0.05 + '">' +
          '<span class="benefit__icon">' + icon('bi-arrow-up-right') + '</span>' +
          '<h3 class="benefit__title">' + esc(b.title) + '</h3>' +
          '<p>' + esc(b.text) + '</p>' +
          '</article>'
      )
      .join('\n'),
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section detail-process">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'Our approach',
      titleHtml: 'How a ' + esc(service.title.toLowerCase()) + ' project <em>actually runs.</em>',
      text: 'Four stages, each with something real to review. You are never asked to approve work you have not seen.',
      split: true,
    }),
    '    <ol class="steps">',
    service.process
      .map(
        (step, i) =>
          '      <li class="steps__item" data-reveal data-reveal-delay="' + i * 0.06 + '">' +
          '<span class="steps__num">0' + (i + 1) + '</span>' +
          '<h3 class="steps__title">' + esc(step.title) + '</h3>' +
          '<p class="steps__text">' + esc(step.text) + '</p>' +
          '</li>'
      )
      .join('\n'),
    '    </ol>',
    '  </div>',
    '</section>',

    related.length
      ? '<section class="section related">\n  <div class="container-xxl">\n' +
        sectionHead({
          eyebrow: 'Related services',
          titleHtml: 'Often paired with <em>this work.</em>',
          text: 'Clients rarely need one service in isolation. These are the combinations that come up most.',
          split: true,
        }) +
        '\n    <div class="grid grid--3">\n' +
        related.map((s) => '      ' + serviceCard(s, depth, { group: 'related' })).join('\n') +
        '\n    </div>\n  </div>\n</section>'
      : '',

    '<section class="section service-faq">',
    '  <div class="container-xxl">',
    '    <div class="service-faq__grid">',
    '      <div class="service-faq__head" data-reveal>',
    '        <p class="eyebrow">Questions</p>',
    '        <h2 class="section-title">About ' + esc(service.title.toLowerCase()) + '.</h2>',
    '        <p class="section-text">The questions we are asked most often before a project starts.</p>',
    '        <a class="link-arrow" href="' + href(depth, 'faq.html') + '">All FAQs ' + icon('bi-arrow-right') + '</a>',
    '      </div>',
    '      <div class="service-faq__list" data-reveal>',
    accordion(service.faqs, { prefix: 'svc-' + service.slug }),
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="cta-band cta-band--service" aria-labelledby="serviceCtaTitle">',
    '  <div class="container-xxl cta-band__inner" data-reveal>',
    '    <div class="cta-band__copy">',
    '      <p class="eyebrow">Get started</p>',
    '      <h2 class="cta-band__title" id="serviceCtaTitle">' + esc(service.cta.heading) + '</h2>',
    '      <p class="cta-band__text">' + esc(service.cta.text) + '</p>',
    '    </div>',
    '    <div class="cta-band__actions">',
    '      ' + modalButton('Get This Service'),
    btn(cfg.contact.phone, telHref(cfg.contact.phoneHref), { depth, variant: 'btn-ghost', size: 'lg', icon: 'bi-telephone' }),
    '    </div>',
    '  </div>',
    '</section>',

    '</article>',

    serviceModal(cfg, services, service),
    successModal(cfg, depth),
  ].filter(Boolean).join('\n');

  return page(cfg, {
    active: 'services',
    depth,
    path: 'service/' + service.slug + '.html',
    title: service.seo.title,
    description: service.seo.description,
    keywords: service.seo.keywords,
    ogImage: service.seo.ogImage || service.heroImage,
    ogImageAlt: service.heroAlt,
    preloadImage: service.heroImage,
    services,
    jsonld: [
      schema.service(cfg, service),
      schema.breadcrumb(cfg, crumbs),
      schema.faqPage(service.faqs),
    ],
    scripts: ['js/contact.js', 'js/faq.js'],
    content,
  });
}

/* ------------------------------------------------------ Project detail */

function projectPage(site, project) {
  const { cfg, services, projects } = site;
  const depth = 1;
  const crumbs = [
    { label: 'Home', href: 'index.html', path: 'index.html' },
    { label: 'Projects', href: 'projects.html', path: 'projects.html' },
    { label: project.title, href: 'project/' + project.slug + '.html', path: 'project/' + project.slug + '.html' },
  ];
  const related = projects.filter((p) => p.slug !== project.slug && p.category === project.category)
    .concat(projects.filter((p) => p.slug !== project.slug && p.category !== project.category))
    .slice(0, 3);

  const preview = project.livePreviewUrl
    ? '<a class="btn btn-solid btn-lg" href="' + href(depth, project.livePreviewUrl) + '" target="_blank" rel="noopener noreferrer">Live Preview ' + icon('bi-box-arrow-up-right') + '</a>'
    : '';

  const content = [
    '<article class="project-detail">',

    '<section class="project-hero">',
    '  <div class="container-xxl">',
    '    ' + breadcrumbs(crumbs, depth),
    '    <div class="project-hero__head">',
    '      <div>',
    '        <p class="eyebrow">' + esc(project.category) + ' — ' + esc(project.year) + '</p>',
    '        <h1 class="project-hero__title">' + esc(project.title) + '</h1>',
    '      </div>',
    '      <p class="project-hero__text">' + esc(project.shortDescription) + '</p>',
    '    </div>',
    '    <div class="project-hero__actions">',
    '      ' + preview,
    btn('Discuss a Similar Project', 'contact.html', { depth, variant: 'btn-ghost', size: 'lg', icon: 'bi-arrow-up-right' }),
    '    </div>',
    '    <figure class="project-hero__media" data-reveal>',
    '      <img src="' + href(depth, project.heroImage) + '" alt="' + esc(project.heroAlt) + '" width="1184" height="880" fetchpriority="high" decoding="async">',
    '    </figure>',
    '  </div>',
    '</section>',

    '<section class="section project-overview">',
    '  <div class="container-xxl">',
    '    <div class="project-overview__grid">',
    '      <div class="project-overview__copy" data-reveal>',
    '        <p class="eyebrow">Project overview</p>',
    '        <h2 class="section-title">' + esc(project.title) + ', <em>in context.</em></h2>',
    '        <p class="project-overview__lead">' + esc(project.overview) + '</p>',
    '      </div>',
    '      <dl class="project-meta" data-reveal>',
    '        <div><dt>Category</dt><dd>' + esc(project.category) + '</dd></div>',
    '        <div><dt>Year</dt><dd>' + esc(project.year) + '</dd></div>',
    '        <div><dt>Stack</dt><dd>' + esc(project.technologies.slice(0, 3).join(', ')) + '</dd></div>',
    '        <div><dt>Preview</dt><dd>' + (project.livePreviewUrl ? '<a href="' + href(depth, project.livePreviewUrl) + '" target="_blank" rel="noopener noreferrer">Open live preview ' + icon('bi-box-arrow-up-right') + '</a>' : 'Not available') + '</dd></div>',
    '      </dl>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section challenge-solution">',
    '  <div class="container-xxl">',
    '    <div class="grid grid--2">',
    '      <article class="panel panel--plain" data-reveal>',
    '        <p class="eyebrow">The challenge</p>',
    '        <h2 class="panel__title">What was not working</h2>',
    '        <p>' + esc(project.challenge) + '</p>',
    '      </article>',
    '      <article class="panel panel--plain" data-reveal>',
    '        <p class="eyebrow">Our solution</p>',
    '        <h2 class="panel__title">What we changed</h2>',
    '        <p>' + esc(project.solution) + '</p>',
    '      </article>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section project-features">',
    '  <div class="container-xxl">',
    '    <div class="project-features__grid">',
    '      <div class="project-features__list" data-reveal>',
    '        <p class="eyebrow">Key features</p>',
    '        <h2 class="section-title">What was built.</h2>',
    '        <ul class="check-list check-list--two">',
    project.features.map((f) => '          <li>' + icon('bi-check2') + '<span>' + esc(f) + '</span></li>').join('\n'),
    '        </ul>',
    '      </div>',
    '      <aside class="tech-panel" data-reveal>',
    '        <p class="eyebrow">Technologies</p>',
    '        <h3 class="tech-panel__title">Tools and methods</h3>',
    tagList(project.technologies, 'tag-list tag-list--stacked'),
    '        <p class="tech-panel__note">Every project is handed over with source files and documentation.</p>',
    '      </aside>',
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section project-gallery">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'Gallery',
      titleHtml: 'The work, <em>up close.</em>',
      text: 'Selected views from the project. Replace these images in data/projects.json with your own.',
      split: true,
    }),
    '    <div class="gallery">',
    project.gallery
      .map(
        (shot, i) =>
          '      <figure class="gallery__item' + (i === 0 ? ' gallery__item--wide' : '') + '" data-reveal>' +
          '<img src="' + href(depth, shot.src) + '" alt="' + esc(shot.alt) + '" width="1184" height="880" loading="lazy" decoding="async">' +
          '</figure>'
      )
      .join('\n'),
    '    </div>',
    '  </div>',
    '</section>',

    related.length
      ? '<section class="section related">\n  <div class="container-xxl">\n' +
        sectionHead({
          eyebrow: 'Related projects',
          titleHtml: 'More work <em>in this vein.</em>',
          split: true,
          text: 'Different constraints, same approach: understand the problem, then build the smallest thing that solves it properly.',
        }) +
        '\n    <div class="projects-grid">\n' +
        related.map((p, i) => '      ' + projectCard(p, depth, { wide: i === 0 })).join('\n') +
        '\n    </div>\n  </div>\n</section>'
      : '',

    '<section class="cta-band" aria-labelledby="projectCtaTitle">',
    '  <div class="container-xxl cta-band__inner" data-reveal>',
    '    <div class="cta-band__copy">',
    '      <p class="eyebrow">Next step</p>',
    '      <h2 class="cta-band__title" id="projectCtaTitle">Working on something <em>similar?</em></h2>',
    '      <p class="cta-band__text">Tell us where you are starting from. We will tell you what we would do first.</p>',
    '    </div>',
    '    <div class="cta-band__actions">',
    btn('Discuss a Similar Project', 'contact.html', { depth, size: 'lg', icon: 'bi-arrow-up-right' }),
    btn('Back to Projects', 'projects.html', { depth, variant: 'btn-ghost', size: 'lg' }),
    '    </div>',
    '  </div>',
    '</section>',

    '</article>',
  ].filter(Boolean).join('\n');

  return page(cfg, {
    active: 'projects',
    depth,
    path: 'project/' + project.slug + '.html',
    title: project.seo.title,
    description: project.seo.description,
    keywords: project.seo.keywords,
    ogImage: project.seo.ogImage || project.heroImage,
    ogImageAlt: project.heroAlt,
    preloadImage: project.heroImage,
    services,
    jsonld: [schema.caseStudy(cfg, project), schema.breadcrumb(cfg, crumbs)],
    content,
  });
}

/* --------------------------------------------------------- Preview demo */

function previewPage(site, project) {
  const { cfg } = site;
  const accent = project.accent || '#2F5BFF';
  const nav = ['Overview', 'Features', 'Gallery'].map((label, i) => '<a href="#p' + (i + 1) + '">' + label + '</a>').join('');

  const style = `
    :root{--accent:${accent};--ink:#08080B;--paper:#F5F4F1;--line:rgba(0,0,0,.14);--muted:#5D5D66}
    *{box-sizing:border-box}
    body{margin:0;background:var(--paper);color:var(--ink);font-family:"DM Sans",system-ui,sans-serif;line-height:1.6}
    h1,h2,h3{font-family:"Bricolage Grotesque","DM Sans",sans-serif;line-height:1.02;letter-spacing:-.03em;margin:0}
    a{color:inherit}
    .bar{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:10px 24px;background:#08080B;color:#EDEDF2;font-size:12px;letter-spacing:.12em;text-transform:uppercase}
    .bar a{text-decoration:none;color:var(--accent);border-bottom:1px solid currentColor}
    header.site{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:22px 24px;border-bottom:1px solid var(--line)}
    .mark{font-family:"Bricolage Grotesque",sans-serif;font-weight:700;font-size:20px;letter-spacing:-.04em;text-decoration:none}
    .mark span{color:var(--accent)}
    nav a{margin-left:22px;text-decoration:none;font-size:14px;color:var(--muted)}
    nav a:hover{color:var(--ink)}
    .wrap{max-width:1120px;margin:0 auto;padding:0 24px}
    .hero{padding:88px 0 56px;display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}
    .kicker{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--accent);font-weight:600;margin:0 0 18px}
    .hero h1{font-size:clamp(2.4rem,5.4vw,4.4rem)}
    .hero p.lead{font-size:1.1rem;color:var(--muted);max-width:46ch;margin:22px 0 30px}
    .btn{display:inline-block;background:var(--accent);color:#fff;text-decoration:none;padding:14px 24px;border-radius:2px;font-size:14px;font-weight:600}
    .shot img{width:100%;height:100%;object-fit:cover;display:block;border-radius:2px}
    .shot{aspect-ratio:4/3;overflow:hidden;background:#111}
    section{padding:64px 0;border-top:1px solid var(--line)}
    .grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;margin-top:34px}
    .feature{border-top:2px solid var(--accent);padding-top:18px}
    .feature h3{font-size:1.15rem;margin-bottom:8px}
    .feature p{margin:0;color:var(--muted);font-size:.95rem}
    .gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:30px}
    .gallery img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block}
    footer{padding:44px 24px;background:#08080B;color:#B9B9C6;font-size:13px}
    footer .wrap{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
    footer a{color:#fff;text-decoration:none}
    @media(max-width:820px){.hero{grid-template-columns:1fr;padding-top:56px}.grid3,.gallery{grid-template-columns:1fr}nav{display:none}}
  `;

  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <title>' + esc(project.title) + ' — Concept Preview | ' + esc(cfg.brand.name) + '</title>',
    '  <meta name="description" content="Demonstration preview of the ' + esc(project.title) + ' project by ' + esc(cfg.brand.name) + '.">',
    '  <meta name="robots" content="noindex, follow">',
    '  <link rel="icon" type="image/svg+xml" href="../assets/images/brand/favicon.svg">',
    '  <link rel="preconnect" href="https://fonts.googleapis.com">',
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=DM+Sans:wght@300..700&display=swap">',
    '  <style>' + style + '</style>',
    '</head>',
    '<body>',
    '  <div class="bar"><span>Concept preview · ' + esc(project.category) + ' · ' + esc(project.year) + '</span><a href="../project/' + esc(project.slug) + '.html">&larr; Back to case study</a></div>',
    '  <header class="site"><a class="mark" href="../index.html">ZEE-R<span>.</span></a><nav>' + nav + '</nav></header>',
    '  <main>',
    '    <div class="wrap">',
    '      <section class="hero" style="border:0">',
    '        <div>',
    '          <p class="kicker">' + esc(project.category) + ' concept</p>',
    '          <h1>' + esc(project.title) + '</h1>',
    '          <p class="lead">' + esc(project.shortDescription) + '</p>',
    '          <a class="btn" href="#p2">Explore the build</a>',
    '        </div>',
    '        <figure class="shot" style="margin:0"><img src="../' + esc(project.heroImage) + '" alt="' + esc(project.heroAlt) + '" width="1184" height="880"></figure>',
    '      </section>',
    '    </div>',
    '    <section id="p1"><div class="wrap"><p class="kicker">Overview</p><h2 style="font-size:clamp(1.8rem,3vw,2.6rem);max-width:22ch">' + esc(project.overview.split('.')[0]) + '.</h2><p style="max-width:60ch;color:var(--muted)">' + esc(project.solution) + '</p></div></section>',
    '    <section id="p2"><div class="wrap"><p class="kicker">Key features</p><h2 style="font-size:clamp(1.8rem,3vw,2.6rem)">What the build includes.</h2><div class="grid3">',
    project.features
      .slice(0, 6)
      .map((f) => '      <div class="feature"><h3>' + esc(f) + '</h3><p>Included in this concept build.</p></div>')
      .join('\n'),
    '    </div></div></section>',
    '    <section id="p3"><div class="wrap"><p class="kicker">Gallery</p><h2 style="font-size:clamp(1.8rem,3vw,2.6rem)">Selected views.</h2><div class="gallery">',
    project.gallery
      .map((g) => '      <img src="../' + esc(g.src) + '" alt="' + esc(g.alt) + '" width="1184" height="880" loading="lazy">')
      .join('\n'),
    '    </div></div></section>',
    '  </main>',
    '  <footer><div class="wrap"><span>Concept preview by <a href="../index.html">ZEE-R Innovations</a>. Demonstration content only.</span><a href="../project/' + esc(project.slug) + '.html">Read the full case study &rarr;</a></div></footer>',
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

module.exports = { servicePage, projectPage, previewPage };
