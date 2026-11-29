'use strict';

/**
 * Cinematic intro markup — a night-sky launch screen.
 *
 * The hero is the studio's own logo file (brand-mark.png), preloaded in <head>,
 * so the intro and the header show exactly the same mark. Everything else is
 * CSS/SVG/canvas: no image is needed for the scene, nothing blocks first paint.
 */

const { esc, href } = require('./util');

/* Fir silhouettes along the bottom ridge: [centre x, base y, height]. */
const PINES = [
  [16, 502, 96],
  [62, 502, 138],
  [116, 502, 82],
  [166, 502, 112],
  [212, 502, 70],
  [412, 502, 78],
  [466, 502, 122],
  [522, 502, 94],
  [566, 502, 66],
  [664, 502, 152],
  [704, 502, 108],
  [744, 502, 88],
  [788, 502, 130],
  [828, 502, 74],
  [1168, 502, 96],
  [1222, 502, 140],
  [1280, 502, 84],
  [1332, 502, 116],
  [1392, 502, 96],
];

function pines() {
  return PINES.map(([x, base, h]) => {
    const w = h * 0.3;
    const tier = base - h * 0.38;
    return (
      '<path d="M' + x + ' ' + (base - h) +
      'L' + (x + w) + ' ' + tier +
      'L' + (x + w * 0.42) + ' ' + tier +
      'L' + (x + w * 1.3) + ' ' + base +
      'L' + (x - w * 1.3) + ' ' + base +
      'L' + (x - w * 0.42) + ' ' + tier +
      'L' + (x - w) + ' ' + tier + 'Z"/>'
    );
  }).join('');
}

function landscape() {
  return [
    '<svg class="preloader__peaks" viewBox="0 0 1440 480" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">',
    '  <path class="preloader__range preloader__range--far" d="M0 376 L86 330 L150 352 L214 286 L268 332 L330 314',
    '    L408 358 L486 318 L556 262 L626 318 L700 344 L772 306 L844 252 L912 300 L986 330 L1058 286',
    '    L1136 318 L1206 268 L1276 312 L1348 336 L1440 300 L1440 480 L0 480 Z"/>',
    '  <path class="preloader__snow" d="M214 286 L194 322 L216 309 L238 325 Z',
    '    M556 262 L534 302 L558 287 L581 305 Z M844 252 L822 294 L846 279 L869 297 Z',
    '    M1206 268 L1184 308 L1208 293 L1231 311 Z"/>',
    '  <path class="preloader__range preloader__range--mid" d="M0 428 L70 398 L140 418 L214 372 L286 408 L360 384',
    '    L436 424 L512 392 L586 348 L664 398 L742 376 L818 424 L896 386 L972 410 L1050 368 L1128 402',
    '    L1206 378 L1284 408 L1364 388 L1440 404 L1440 480 L0 480 Z"/>',
    '  <path class="preloader__ridge" d="M0 480 L0 456 C180 438 300 462 460 452 C640 441 760 460 920 448',
    '    C1080 436 1240 458 1440 442 L1440 480 Z"/>',
    '  <g class="preloader__pines">' + pines() + '</g>',
    '</svg>',
  ].join('\n');
}

function social(cfg) {
  return (cfg.social || [])
    .map(
      (s) =>
        '<a href="' +
        esc(s.url) +
        '" target="_blank" rel="noopener noreferrer" aria-label="' +
        esc(cfg.brand.name + ' on ' + s.name) +
        '"><i class="bi ' +
        esc(s.icon) +
        '" aria-hidden="true"></i></a>'
    )
    .join('');
}

function markup(cfg, depth) {
  const brand = cfg.brand;
  const year = new Date().getFullYear();

  return [
    '<div class="preloader" data-preloader role="progressbar" aria-label="Loading ' +
      esc(brand.name) +
      '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-busy="true">',
    '  <div class="preloader__scene" aria-hidden="true">',
    '    <div class="preloader__galaxy"></div>',
    '    <canvas class="preloader__stars" data-preloader-stars></canvas>',
    '    <div class="preloader__horizon"></div>',
    landscape(),
    '    <img class="preloader__photo" data-src="' + href(depth, 'assets/images/brand/intro-night.webp') +
      '" alt="" width="1392" height="752" decoding="async">',
    '    <span class="preloader__scrim"></span>',
    '    <div class="preloader__digits" data-preloader-digits></div>',
    '    <div class="preloader__vignette"></div>',
    '  </div>',
    '  <div class="preloader__content">',
    '    <p class="preloader__kicker">Preparing Your Experience&hellip;</p>',
    '    <div class="preloader__row">',
    '      <div class="preloader__brand">',
    '        <img class="preloader__logo" src="' + href(depth, brand.logoPath) +
      '" alt="" width="64" height="64" decoding="async">',
    '        <span class="preloader__wordmark"><b>' + esc(brand.shortName) + '</b><i>Innovations</i></span>',
    '      </div>',
    '      <div class="preloader__counter">',
    '        <span class="preloader__stat"><b data-preloader-value>00</b><i>Percent</i></span>',
    '        <span class="preloader__stat"><b data-preloader-assets>00</b><i>Images</i></span>',
    '        <span class="preloader__stat"><b data-preloader-fonts>00</b><i>Fonts</i></span>',
    '      </div>',
    '    </div>',
    '    <p class="preloader__status" data-preloader-status>Initializing Experience</p>',
    '    <div class="preloader__welcome">',
    '      <h2>Welcome!</h2>',
    '      <p>We are happy to see you. Our site is almost ready &mdash; ' + esc(brand.name) +
      ' is putting the final details in place. You will be on your way in a moment.</p>',
    '    </div>',
    '  </div>',
    '  <div class="preloader__foot">',
    '    <div class="preloader__social">' + social(cfg) + '</div>',
    '    <p class="preloader__copy">&copy; ' + year + ' ' + esc(brand.name) + ' &middot; ' + esc(brand.tagline) + '</p>',
    '  </div>',
    '</div>',
  ].join('\n');
}

module.exports = { markup };
