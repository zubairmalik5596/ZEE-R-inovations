'use strict';

const { esc, href, absoluteUrl, jsonld, telHref, whatsappHref } = require('./util');
const preloader = require('./preloader');

const FONT_URL =
  'https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=Inter:wght@300..600&family=Instrument+Serif:ital@0;1&display=swap';

function analyticsHead(cfg) {
  const id = (cfg.seo && cfg.seo.googleAnalyticsId) || '';
  if (!/^G-[A-Z0-9]{6,}$/.test(id)) return '';
  return [
    '<script async src="https://www.googletagmanager.com/gtag/js?id=' + esc(id) + '"></script>',
    '<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","' +
      esc(id) +
      '",{anonymize_ip:true});</script>',
  ].join('\n  ');
}

function verificationMeta(cfg) {
  const code = (cfg.seo && cfg.seo.googleSiteVerification) || '';
  if (!code || /^YOUR/i.test(code)) return '';
  return '<meta name="google-site-verification" content="' + esc(code) + '">';
}

/**
 * Builds <head> for a page.
 * page: { path, title, description, keywords, ogImage, ogType, robots, jsonld: [] }
 */
function head(cfg, page, depth) {
  const site = cfg.site;
  /* The homepage canonicalises to the root URL, not /index.html. */
  const canonical = absoluteUrl(site.siteUrl, page.path === 'index.html' ? '' : page.path);
  const ogImage = absoluteUrl(site.siteUrl, page.ogImage || site.defaultOgImage);
  const title = page.title || site.defaultTitle;
  const description = page.description || site.defaultDescription;
  const robots = page.robots || 'index, follow, max-image-preview:large';
  const ogType = page.ogType || 'website';

  const lines = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<script>document.documentElement.classList.add("anim-ready");(function(d){var seen=false;try{seen=sessionStorage.getItem("zr-intro")==="1"}catch(e){}var force=/[?&]intro=1/.test(location.search);d.classList.add(!seen||force?"is-intro":"intro-seen")})(document.documentElement);</script>',
    '<title>' + esc(title) + '</title>',
    '<meta name="description" content="' + esc(description) + '">',
  ];

  if (page.keywords && page.keywords.length) {
    lines.push('<meta name="keywords" content="' + esc(page.keywords.join(', ')) + '">');
  }

  lines.push(
    '<meta name="robots" content="' + esc(robots) + '">',
    '<link rel="canonical" href="' + esc(canonical) + '">',
    '<meta name="theme-color" content="' + esc(site.themeColor) + '">',
    verificationMeta(cfg),
    '',
    '<!-- Open Graph -->',
    '<meta property="og:type" content="' + esc(ogType) + '">',
    '<meta property="og:site_name" content="' + esc(cfg.brand.name) + '">',
    '<meta property="og:locale" content="' + esc(site.locale || 'en_US') + '">',
    '<meta property="og:title" content="' + esc(page.ogTitle || title) + '">',
    '<meta property="og:description" content="' + esc(description) + '">',
    '<meta property="og:url" content="' + esc(canonical) + '">',
    '<meta property="og:image" content="' + esc(ogImage) + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="' + esc(page.ogImageAlt || cfg.brand.name + ' — ' + cfg.brand.tagline) + '">',
    '',
    '<!-- Twitter -->',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + esc(page.ogTitle || title) + '">',
    '<meta name="twitter:description" content="' + esc(description) + '">',
    '<meta name="twitter:image" content="' + esc(ogImage) + '">',
    (site.twitterHandle ? '<meta name="twitter:site" content="' + esc(site.twitterHandle) + '">' : ''),
    '',
    '<!-- Icons -->',
    '<link rel="icon" href="' + href(depth, cfg.brand.faviconPath) + '" sizes="any">',
    '<link rel="icon" type="image/svg+xml" href="' + href(depth, 'assets/images/brand/favicon.svg') + '">',
    '<link rel="icon" type="image/png" sizes="16x16" href="' + href(depth, 'assets/images/brand/icon-16.png') + '">',
    '<link rel="icon" type="image/png" sizes="32x32" href="' + href(depth, 'assets/images/brand/icon-32.png') + '">',
    '<link rel="icon" type="image/png" sizes="48x48" href="' + href(depth, 'assets/images/brand/icon-48.png') + '">',
    '<link rel="icon" type="image/png" sizes="96x96" href="' + href(depth, 'assets/images/brand/icon-96.png') + '">',
    '<link rel="icon" type="image/png" sizes="192x192" href="' + href(depth, 'assets/images/brand/icon-192.png') + '">',
    '<link rel="apple-touch-icon" sizes="180x180" href="' + href(depth, 'assets/images/og/apple-touch-icon.png') + '">',
    '<link rel="manifest" href="' + href(depth, 'site.webmanifest') + '">',
    '<link rel="preload" as="image" href="' + href(depth, cfg.brand.logoPath) + '">',
    page.preloadImage ? '<link rel="preload" as="image" href="' + href(depth, page.preloadImage) + '" fetchpriority="high">' : '',
    '',
    '<!-- Fonts -->',
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '<link rel="stylesheet" href="' + FONT_URL + '">',
    '',
    '<!-- Styles -->',
    '<link rel="stylesheet" href="' + href(depth, 'assets/vendor/bootstrap/bootstrap.min.css') + '">',
    '<link rel="stylesheet" href="' + href(depth, 'assets/vendor/bootstrap-icons/bootstrap-icons.min.css') + '">',
    '<link rel="stylesheet" href="' + href(depth, 'assets/vendor/lenis/lenis.css') + '">',
    '<link rel="stylesheet" href="' + href(depth, 'css/app.css') + '">',
    analyticsHead(cfg)
  );

  const blocks = (page.jsonld || []).map(jsonld);
  if (blocks.length) lines.push('', ...blocks);

  return lines.filter((line) => line !== '').join('\n  ');
}

function brandMarkup(cfg, depth, extraClass) {
  return (
    '<a class="brand ' + (extraClass || '') + '" href="' + href(depth, 'index.html') + '" aria-label="' + esc(cfg.brand.name) + ' home">' +
    '<img class="brand-mark" src="' + href(depth, cfg.brand.logoPath) + '" alt="" width="42" height="42" decoding="async">' +
    '<span class="brand-wordmark"><span class="brand-wordmark__main">ZEE-R</span><span class="brand-wordmark__sub">Innovations</span></span>' +
    '</a>'
  );
}

function header(cfg, page, depth) {
  const navItems = cfg.nav
    .map((item) => {
      const active = item.key === page.active;
      return (
        '<li class="nav-item">' +
        '<a class="nav-link' + (active ? ' is-active' : '') + '" href="' + href(depth, item.href) + '"' +
        (active ? ' aria-current="page"' : '') + '>' + esc(item.label) + '</a>' +
        '</li>'
      );
    })
    .join('');

  const mobileItems = cfg.nav
    .map((item, index) => {
      const active = item.key === page.active;
      return (
        '<li><a class="mobile-nav__link' + (active ? ' is-active' : '') + '" href="' + href(depth, item.href) + '"' +
        (active ? ' aria-current="page"' : '') + '><span class="mobile-nav__index">0' + (index + 1) + '</span>' +
        esc(item.label) + '<i class="bi bi-arrow-up-right" aria-hidden="true"></i></a></li>'
      );
    })
    .join('');

  const mobileContact = [
    '<div class="mobile-nav__foot">',
    '<a class="mobile-nav__contact" href="mailto:' + esc(cfg.contact.email) + '">' + esc(cfg.contact.email) + '</a>',
    '<a class="mobile-nav__contact" href="' + telHref(cfg.contact.phoneHref) + '">' + esc(cfg.contact.phone) + '</a>',
    '<div class="mobile-nav__social">' +
      cfg.social
        .map(
          (s) =>
            '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(cfg.brand.name + ' on ' + s.name) + '"><i class="bi ' + esc(s.icon) + '" aria-hidden="true"></i></a>'
        )
        .join('') +
      '</div>',
    '</div>',
  ].join('');

  return [
    '<a class="skip-link" href="#main">Skip to content</a>',
    '<header class="site-header" data-header>',
    '  <div class="container-xxl site-header__inner">',
    '    ' + brandMarkup(cfg, depth),
    '    <nav class="primary-nav" aria-label="Primary">',
    '      <ul class="primary-nav__list">' + navItems + '</ul>',
    '    </nav>',
    '    <div class="site-header__actions">',
    '      <a class="btn btn-solid btn-sm header-cta" href="' + href(depth, 'contact.html') + '">Let\'s Talk <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>',
    '      <button class="nav-toggle" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileNav" aria-controls="mobileNav" aria-label="Open menu">',
    '        <span></span><span></span>',
    '      </button>',
    '    </div>',
    '  </div>',
    '</header>',
    '<div class="offcanvas offcanvas-end mobile-nav" tabindex="-1" id="mobileNav" aria-labelledby="mobileNavLabel">',
    '  <div class="offcanvas-header mobile-nav__head">',
    '    <span class="eyebrow" id="mobileNavLabel">Menu</span>',
    '    <button type="button" class="mobile-nav__close" data-bs-dismiss="offcanvas" aria-label="Close menu"><i class="bi bi-x-lg" aria-hidden="true"></i></button>',
    '  </div>',
    '  <div class="offcanvas-body mobile-nav__body">',
    '    <nav aria-label="Mobile"><ul class="mobile-nav__list">' + mobileItems + '</ul></nav>',
    mobileContact,
    '  </div>',
    '</div>',
  ].join('\n');
}

function footer(cfg, services, depth) {
  const quickLinks = cfg.nav
    .map((item) => '<li><a href="' + href(depth, item.href) + '">' + esc(item.label) + '</a></li>')
    .join('');

  const serviceLinks = services
    .slice(0, 5)
    .map(
      (service) =>
        '<li><a href="' + href(depth, 'service/' + service.slug + '.html') + '">' + esc(service.title) + '</a></li>'
    )
    .join('');

  const social = cfg.social
    .map(
      (s) =>
        '<a class="social-link" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' +
        esc(cfg.brand.name + ' on ' + s.name) + '"><i class="bi ' + esc(s.icon) + '" aria-hidden="true"></i></a>'
    )
    .join('');

  return [
    '<footer class="site-footer" id="footer">',
    '  <div class="container-xxl">',
    '    <div class="site-footer__lead">',
    '      <p class="eyebrow">Start something</p>',
    '      <h2 class="site-footer__headline">Let\'s build something<br><em>worth remembering.</em></h2>',
    '      <a class="site-footer__mail" href="mailto:' + esc(cfg.contact.email) + '">' + esc(cfg.contact.email) + ' <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>',
    '    </div>',
    '    <div class="site-footer__grid">',
    '      <div class="site-footer__col site-footer__col--brand">',
    '        ' + brandMarkup(cfg, depth, 'brand--footer'),
    '        <p class="site-footer__desc">' + esc(cfg.footer.description) + '</p>',
    '        <div class="site-footer__social">' + social + '</div>',
    '      </div>',
    '      <div class="site-footer__col">',
    '        <h3 class="site-footer__title">Quick Links</h3>',
    '        <ul class="site-footer__links">' + quickLinks + '</ul>',
    '      </div>',
    '      <div class="site-footer__col">',
    '        <h3 class="site-footer__title">Our Services</h3>',
    '        <ul class="site-footer__links">' + serviceLinks + '</ul>',
    '      </div>',
    '      <div class="site-footer__col">',
    '        <h3 class="site-footer__title">Contact</h3>',
    '        <ul class="site-footer__links site-footer__links--contact">',
    '          <li><a href="mailto:' + esc(cfg.contact.email) + '">' + esc(cfg.contact.email) + '</a></li>',
    '          <li><a href="' + telHref(cfg.contact.phoneHref) + '">' + esc(cfg.contact.phone) + '</a></li>',
    '          <li><span>' + esc(cfg.contact.location) + '</span></li>',
    '          <li><span>' + esc(cfg.contact.hours) + '</span></li>',
    '        </ul>',
    '        <a class="btn btn-whatsapp btn-sm" href="' + esc(whatsappHref(cfg)) + '" target="_blank" rel="noopener noreferrer">',
    '          <i class="bi bi-whatsapp" aria-hidden="true"></i> Chat on WhatsApp',
    '        </a>',
    '      </div>',
    '    </div>',
    '    <div class="site-footer__bottom">',
    '      <p class="site-footer__copy">&copy; ' + new Date().getFullYear() + ' ' + esc(cfg.footer.copyright) + '</p>',
    '      <p class="site-footer__note">' + esc(cfg.footer.legalNote) + '</p>',
    '      <a class="back-to-top" href="#top" data-back-to-top>Back to top <i class="bi bi-arrow-up" aria-hidden="true"></i></a>',
    '    </div>',
    '  </div>',
    '</footer>',
  ].join('\n');
}

function scripts(depth, extra) {
  const list = [
    'assets/vendor/bootstrap/bootstrap.bundle.min.js',
    'assets/vendor/lenis/lenis.min.js',
    'assets/vendor/gsap/gsap.min.js',
    'assets/vendor/gsap/ScrollTrigger.min.js',
    'js/app.js',
  ].concat(extra || []);

  return list
    .map((src) => '<script src="' + href(depth, src) + '"></script>')
    .join('\n');
}

function page(cfg, options) {
  const depth = options.depth || 0;
  const bodyClass = ['page', 'page--' + (options.active || 'home')].concat(options.bodyClass || []).join(' ');
  return [
    '<!doctype html>',
    '<html lang="' + esc(cfg.site.language || 'en') + '">',
    '<head>',
    '  ' + head(cfg, options, depth),
    '</head>',
    '<body class="' + bodyClass + '" id="top" data-page="' + esc(options.active || 'home') + '" data-email="' + esc(cfg.contact.email) + '" data-phone="' + esc(cfg.contact.phone) + '">',
    preloader.markup(cfg, depth),
    header(cfg, options, depth),
    '<main id="main">',
    options.content,
    '</main>',
    footer(cfg, options.services, depth),
    scripts(depth, options.scripts),
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

module.exports = { page, head, header, footer, scripts };
