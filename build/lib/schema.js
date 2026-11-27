'use strict';

const { absoluteUrl } = require('./util');

function orgId(cfg) {
  return absoluteUrl(cfg.site.siteUrl, '') + '#organization';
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
      url: absoluteUrl(cfg.site.siteUrl, cfg.brand.logoPath),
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
      name: cfg.founder.name,
      jobTitle: cfg.founder.role,
      url: absoluteUrl(cfg.site.siteUrl, 'about.html'),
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

function person(cfg) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: cfg.founder.name,
    jobTitle: cfg.founder.role,
    description: cfg.founder.shortBio,
    image: absoluteUrl(cfg.site.siteUrl, cfg.founder.image),
    url: absoluteUrl(cfg.site.siteUrl, 'about.html'),
    worksFor: { '@id': orgId(cfg) },
    sameAs: [cfg.founder.linkedin].filter((u) => u && !/linkedin\.com\/?$/.test(u)),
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

module.exports = { organization, website, person, breadcrumb, service, caseStudy, faqPage, collection };
