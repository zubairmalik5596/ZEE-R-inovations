'use strict';

const { absoluteUrl } = require('./util');

function orgId(cfg) {
  return absoluteUrl(cfg.site.siteUrl, '') + '#organization';
}

/** One Person entity for the founder, referenced by every Organization block. */
function personId(cfg) {
  return absoluteUrl(cfg.site.siteUrl, '') + '#zubair-malik';
}

function authorPath() {
  return 'author/zubair-malik.html';
}

function organization(cfg) {
  const contactPoint = {
    '@type': 'ContactPoint',
    contactType: 'sales',
    email: cfg.contact.email,
    telephone: cfg.contact.phoneHref,
    areaServed: cfg.site.areaServed || 'PK',
    availableLanguage: ['en', 'ur'],
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': orgId(cfg),
    name: cfg.brand.name,
    alternateName: 'ZEE-R',
    url: absoluteUrl(cfg.site.siteUrl, ''),
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl(cfg.site.siteUrl, 'assets/images/brand/icon-512.png'),
    },
    image: absoluteUrl(cfg.site.siteUrl, cfg.site.defaultOgImage),
    description: cfg.brand.description,
    slogan: cfg.brand.tagline,
    email: cfg.contact.email,
    telephone: cfg.contact.phoneHref,
    areaServed: { '@type': 'Country', name: 'Pakistan' },
    contactPoint: [contactPoint],
    sameAs: cfg.social.map((s) => s.url).filter(Boolean),
    founder: {
      '@type': 'Person',
      '@id': personId(cfg),
      name: cfg.founder.name,
      alternateName: cfg.founder.nickname,
      jobTitle: cfg.founder.role,
      url: absoluteUrl(cfg.site.siteUrl, authorPath()),
      image: absoluteUrl(cfg.site.siteUrl, cfg.founder.image),
    },
  };
}

function website(cfg) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl(cfg.site.siteUrl, '') + '#website',
    url: absoluteUrl(cfg.site.siteUrl, ''),
    name: cfg.brand.name,
    description: cfg.site.defaultDescription,
    inLanguage: cfg.site.language || 'en',
    publisher: { '@id': orgId(cfg) },
  };
}

/**
 * Founder photographs as schema.org ImageObjects, so image search can associate
 * each portrait with Zubair Malik and his role at ZEE-R Innovations.
 */
function founderImages(cfg) {
  const gallery = ((cfg.founder.profile && cfg.founder.profile.gallery) || []).filter((shot) => shot && shot.src);
  const seen = new Set();
  return gallery
    .concat([{ src: cfg.founder.image, alt: cfg.founder.imageAlt, width: 1254, height: 1254 }])
    .filter((shot) => (seen.has(shot.src) ? false : (seen.add(shot.src), true)))
    .map((shot) => {
    const node = { '@type': 'ImageObject', url: absoluteUrl(cfg.site.siteUrl, shot.src) };
    if (shot.width) node.width = Number(shot.width);
    if (shot.height) node.height = Number(shot.height);
    if (shot.alt) node.caption = shot.alt;
    return node;
  });
}

function person(cfg) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId(cfg),
    name: cfg.founder.name,
    alternateName: [cfg.founder.nickname, cfg.founder.nickname + ' ' + cfg.founder.name],
    givenName: 'Zubair',
    familyName: 'Malik',
    jobTitle: cfg.founder.role,
    description: cfg.founder.shortBio,
    image: founderImages(cfg),
    url: absoluteUrl(cfg.site.siteUrl, authorPath()),
    mainEntityOfPage: absoluteUrl(cfg.site.siteUrl, authorPath()),
    worksFor: { '@id': orgId(cfg) },
    founderOf: { '@id': orgId(cfg) },
    email: cfg.contact.email,
    address: { '@type': 'PostalAddress', addressCountry: 'PK' },
    knowsAbout: ['Web development', 'Custom software development', 'Digital marketing', 'Search engine optimization', 'Brand identity'],
    sameAs: [cfg.founder.linkedin].filter((u) => u && !/linkedin\.com\/?$/.test(u)),
  };
}

/** ProfilePage wrapper so search engines see this as the canonical founder page. */
function profilePage(cfg) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': absoluteUrl(cfg.site.siteUrl, authorPath()) + '#profile',
    url: absoluteUrl(cfg.site.siteUrl, authorPath()),
    name: cfg.founder.name + ' — ' + cfg.founder.role + ', ' + cfg.brand.name,
    description: cfg.founder.shortBio,
    inLanguage: cfg.site.language || 'en',
    isPartOf: { '@id': absoluteUrl(cfg.site.siteUrl, '') + '#website' },
    mainEntity: { '@id': personId(cfg) },
  };
}

function breadcrumb(cfg, items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: absoluteUrl(cfg.site.siteUrl, item.path || ''),
    })),
  };
}

function service(cfg, item) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: item.title,
    serviceType: item.title,
    description: item.seo.description,
    url: absoluteUrl(cfg.site.siteUrl, 'service/' + item.slug + '.html'),
    provider: { '@id': orgId(cfg) },
    areaServed: { '@type': 'Country', name: 'Pakistan' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: item.title,
      itemListElement: item.offerings.map((o) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: o.title, description: o.text },
      })),
    },
  };
}

function caseStudy(cfg, project) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    headline: project.title,
    description: project.seo.description,
    url: absoluteUrl(cfg.site.siteUrl, 'project/' + project.slug + '.html'),
    image: absoluteUrl(cfg.site.siteUrl, project.heroImage),
    creator: { '@id': orgId(cfg) },
    about: project.category,
    keywords: project.technologies.join(', '),
    inLanguage: cfg.site.language || 'en',
  };
}

function faqPage(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

function collection(cfg, name, description, path, items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: absoluteUrl(cfg.site.siteUrl, path),
    isPartOf: { '@id': absoluteUrl(cfg.site.siteUrl, '') + '#website' },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.title,
        url: absoluteUrl(cfg.site.siteUrl, item.path),
      })),
    },
  };
}

module.exports = { organization, website, person, profilePage, personId, breadcrumb, service, caseStudy, faqPage, collection };
