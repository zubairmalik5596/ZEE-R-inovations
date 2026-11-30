'use strict';

const { esc, href, telHref, whatsappHref } = require('./util');
const { icon } = require('./components');

function field(opts) {
  const o = opts;
  const id = o.id;
  return [
    '<div class="' + (o.col || 'col-md-6') + ' form-field">',
    '  <label class="form-label" for="' + id + '">' + esc(o.label) + (o.required ? ' <span class="req" aria-hidden="true">*</span>' : '') + '</label>',
    o.type === 'textarea'
      ? '  <textarea class="form-control" id="' + id + '" name="' + esc(o.name) + '" rows="' + (o.rows || 5) + '"' + (o.required ? ' required' : '') + (o.minlength ? ' minlength="' + o.minlength + '"' : '') + ' placeholder="' + esc(o.placeholder || '') + '" aria-describedby="' + id + '-error"></textarea>'
      : o.type === 'select'
        ? '  <select class="form-select" id="' + id + '" name="' + esc(o.name) + '"' + (o.required ? ' required' : '') + ' aria-describedby="' + id + '-error">' + o.options.map((opt) => '<option value="' + esc(opt) + '">' + esc(opt) + '</option>').join('') + '</select>'
        : '  <input class="form-control" type="' + esc(o.type) + '" id="' + id + '" name="' + esc(o.name) + '"' +
          (o.autocomplete ? ' autocomplete="' + esc(o.autocomplete) + '"' : '') +
          (o.required ? ' required' : '') +
          (o.inputmode ? ' inputmode="' + esc(o.inputmode) + '"' : '') +
          (o.readonly ? ' readonly' : '') +
          (o.value !== undefined ? ' value="' + esc(o.value) + '"' : '') +
          ' placeholder="' + esc(o.placeholder || '') + '" aria-describedby="' + id + '-error">',
    '  <p class="form-error" id="' + id + '-error" data-error-for="' + esc(o.name) + '"></p>',
    '</div>',
  ].join('\n');
}

/**
 * Shared contact form.
 * opts: { prefix, serviceValue, serviceReadonly, source, submitLabel }
 */
function contactForm(cfg, services, opts) {
  const o = opts || {};
  const p = o.prefix || 'cf';
  const serviceOptions = services.map((s) => s.title).concat(['Other / not sure yet']);
  const rows = [];

  rows.push(field({ id: p + '-name', name: 'from_name', label: 'Full name', type: 'text', autocomplete: 'name', required: true, placeholder: 'Your full name' }));
  rows.push(field({ id: p + '-email', name: 'from_email', label: 'Email address', type: 'email', autocomplete: 'email', required: true, placeholder: 'you@company.com' }));
  rows.push(field({ id: p + '-phone', name: 'phone', label: 'Phone number', type: 'tel', autocomplete: 'tel', inputmode: 'tel', required: true, placeholder: '+92 300 000 0000' }));

  if (o.serviceReadonly) {
    rows.push(
      '<div class="col-md-6 form-field">' +
        '<label class="form-label" for="' + p + '-service">Service</label>' +
        '<input class="form-control" type="text" id="' + p + '-service" value="' + esc(o.serviceValue) + '" readonly>' +
        '<input type="hidden" name="service" value="' + esc(o.serviceValue) + '">' +
        '</div>'
    );
  } else {
    rows.push(field({ id: p + '-service', name: 'service', label: 'Service you need', type: 'select', options: serviceOptions }));
  }

  if (!o.hideSubject) {
    rows.push(
      field({
        id: p + '-subject',
        name: 'subject',
        label: 'Subject',
        type: 'select',
        options: cfg.contactSubjects,
      })
    );
  }

  rows.push(
    field({
      id: p + '-message',
      name: 'message',
      label: 'Tell us about the project',
      type: 'textarea',
      required: true,
      minlength: 10,
      rows: 4,
      placeholder: 'What are you building, what is the timeline, and what does success look like?',
      col: 'col-12',
    })
  );

  return [
    '<form class="contact-form" data-contact-form data-form-source="' + esc(o.source || 'website') + '" novalidate>',
    '  <div class="form-status" data-form-status role="alert" hidden></div>',
    '  <div class="row g-3 g-md-4">',
    rows.map((r) => '    ' + r).join('\n'),
    '    <div class="col-12 form-field form-field--hp" aria-hidden="true">',
    '      <label for="' + p + '-company">Company website</label>',
    '      <input type="text" id="' + p + '-company" name="company_website" tabindex="-1" autocomplete="off">',
    '    </div>',
    '  </div>',
    '  <div class="form-actions">',
    '    <button class="btn btn-solid btn-lg" type="submit" data-submit>' + esc(o.submitLabel || 'Send Message') + ' ' + icon('bi-arrow-up-right') + '<span class="btn__spinner" aria-hidden="true"></span></button>',
    '    <p class="form-hint">' + esc(cfg.contact.responseTime) + ' Your details are only used to reply to this enquiry.</p>',
    '  </div>',
    '</form>',
  ].join('\n');
}

function serviceModal(cfg, services, service) {
  return [
    '<div class="modal fade modal-service" id="serviceModal" tabindex="-1" aria-labelledby="serviceModalTitle" aria-hidden="true">',
    '  <div class="modal-dialog modal-dialog-centered modal-lg">',
    '    <div class="modal-content" data-lenis-prevent>',
    '      <div class="modal-header">',
    '        <div>',
    '          <p class="eyebrow">Get this service</p>',
    '          <h2 class="modal-title" id="serviceModalTitle">' + esc(service.title) + '</h2>',
    '        </div>',
    '        <button type="button" class="modal-close" data-bs-dismiss="modal" aria-label="Close form">' + icon('bi-x-lg') + '</button>',
    '      </div>',
    '      <div class="modal-body">',
    '        <p class="modal-intro">' + esc(service.cta.text) + '</p>',
    contactForm(cfg, services, {
      prefix: 'sf',
      serviceValue: service.title,
      serviceReadonly: true,
      hideSubject: true,
      source: 'service-detail',
      submitLabel: 'Send Enquiry',
    }),
    '      </div>',
    '    </div>',
    '  </div>',
    '</div>',
  ].join('\n');
}

function successModal(cfg, depth) {
  return [
    '<div class="modal fade modal-success" id="successModal" tabindex="-1" aria-labelledby="successTitle" aria-hidden="true">',
    '  <div class="modal-dialog modal-dialog-centered">',
    '    <div class="modal-content">',
    '      <div class="success-mark" aria-hidden="true">',
    '        <svg viewBox="0 0 52 52" width="52" height="52"><circle class="success-mark__circle" cx="26" cy="26" r="24" fill="none"/><path class="success-mark__check" fill="none" d="M15 27l7.5 7.5L37 20"/></svg>',
    '      </div>',
    '      <p class="eyebrow">Message sent</p>',
    '      <h2 class="modal-title" id="successTitle">Thank you. Your message is on its way.</h2>',
    '      <p class="modal-intro">We have received your enquiry and will reply within 24 hours. If it is urgent, WhatsApp is the fastest way to reach us.</p>',
    '      <div class="modal-actions">',
    '        <button type="button" class="btn btn-solid" data-bs-dismiss="modal">Close</button>',
    '        <a class="btn btn-ghost" href="' + esc(whatsappHref(cfg)) + '" target="_blank" rel="noopener noreferrer">' + icon('bi-whatsapp') + ' WhatsApp us</a>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</div>',
  ].join('\n');
}

function contactInfoCard(cfg, item) {
  const inner = [
    '<span class="info-card__icon">' + icon(item.icon) + '</span>',
    '<span class="info-card__label">' + esc(item.label) + '</span>',
    '<span class="info-card__value">' + esc(item.value) + '</span>',
    item.note ? '<span class="info-card__note">' + esc(item.note) + '</span>' : '',
  ].join('');
  return item.href
    ? '<a class="info-card" href="' + esc(item.href) + '"' + (item.external ? ' target="_blank" rel="noopener noreferrer"' : '') + '>' + inner + '</a>'
    : '<div class="info-card">' + inner + '</div>';
}

module.exports = { contactForm, serviceModal, successModal, contactInfoCard };
