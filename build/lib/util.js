'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function esc(value) {
  return String(value === undefined || value === null ? '' : value).replace(/[&<>"']/g, (c) => ENTITIES[c]);
}

function stripTags(html) {
  return String(html || '').replace(/<[^>]*>/g, '');
}

/** Wraps the first occurrence of `accent` in <em>, escaping everything else. */
function emphasize(text, accent) {
  const full = String(text || '');
  if (!accent) return esc(full);
  const at = full.indexOf(accent);
  if (at === -1) return esc(full);
  return esc(full.slice(0, at)) + '<em>' + esc(accent) + '</em>' + esc(full.slice(at + accent.length));
}

function readJSON(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

function exists(relPath) {
  return fs.existsSync(path.join(ROOT, relPath));
}

function href(depth, target) {
  if (/^(https?:|mailto:|tel:|#)/.test(target)) return target;
  return (depth ? '../'.repeat(depth) : '') + target.replace(/^\//, '');
}

function absoluteUrl(siteUrl, target) {
  if (/^https?:/.test(target)) return target;
  return siteUrl.replace(/\/+$/, '') + '/' + String(target).replace(/^\/+/, '');
}

function jsonld(data) {
  const body = JSON.stringify(data).replace(/</g, '\\u003c');
  return '<script type="application/ld+json">' + body + '</script>';
}

function telHref(phone) {
  return 'tel:' + String(phone || '').replace(/[^+\d]/g, '');
}

function whatsappHref(config) {
  const number = String(config.contact.whatsappNumber || '').replace(/[^\d]/g, '');
  const text = encodeURIComponent(config.contact.whatsappMessage || 'Hello');
  return 'https://wa.me/' + number + '?text=' + text;
}

function truncate(text, max) {
  const clean = stripTags(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).replace(/[\s,.;:-]+$/, '') + '…';
}

function initials(name) {
  return String(name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

module.exports = {
  ROOT,
  esc,
  stripTags,
  emphasize,
  readJSON,
  exists,
  href,
  absoluteUrl,
  jsonld,
  telHref,
  whatsappHref,
  truncate,
  initials,
};
