/* ==========================================================================
   ZEE-R Innovations — contact and "Get This Service" forms
   Validation, loading state, EmailJS delivery and honest error handling.
   A success modal is only shown after EmailJS confirms the send.
   ========================================================================== */

(function (ZR) {
  "use strict";

  var ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";

  function emailjsConfig() {
    return (window.ZR_CONFIG && window.ZR_CONFIG.emailjs) || {};
  }

  function isPlaceholder(value) {
    return !value || /^YOUR_/i.test(String(value).trim());
  }

  function field(form, name) {
    return form.elements ? form.elements.namedItem(name) : null;
  }

  function errorTarget(form, name) {
    return form.querySelector('[data-error-for="' + name + '"]');
  }

  function setError(form, name, message) {
    var input = field(form, name);
    var target = errorTarget(form, name);
    if (input && input.classList) {
      input.classList.toggle("is-invalid", Boolean(message));
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
    if (target) target.textContent = message || "";
  }

  function clearErrors(form) {
    ZR.qsa("[data-error-for]", form).forEach(function (el) {
      el.textContent = "";
    });
    ZR.qsa(".is-invalid", form).forEach(function (el) {
      el.classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    });
  }

  function value(form, name) {
    var input = field(form, name);
    return input && typeof input.value === "string" ? input.value.trim() : "";
  }

  function validate(form) {
    clearErrors(form);
    var firstInvalid = null;
    var errors = 0;

    function fail(name, message) {
      setError(form, name, message);
      errors += 1;
      if (!firstInvalid) firstInvalid = field(form, name);
    }

    var name = value(form, "from_name");
    if (name.length < 2) fail("from_name", "Please enter your full name.");

    var email = value(form, "from_email");
    if (!email) fail("from_email", "Please enter your email address.");
    else if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email)) fail("from_email", "Enter a valid email address, for example name@company.com.");

    var phone = value(form, "phone");
    var digits = phone.replace(/\D/g, "");
    if (!phone) fail("phone", "Please enter a phone number.");
    else if (digits.length < 7 || digits.length > 15) fail("phone", "Enter a valid phone number with 7 to 15 digits.");

    var message = value(form, "message");
    if (message.length < 10) fail("message", "Please add a little more detail — at least 10 characters.");

    if (errors > 0 && firstInvalid) {
      firstInvalid.focus({ preventScroll: false });
    }

    return errors === 0;
  }

  function showStatus(form, message, kind) {
    var status = form.querySelector("[data-form-status]");
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("form-status--info", kind === "info");
    status.hidden = false;
  }

  function hideStatus(form) {
    var status = form.querySelector("[data-form-status]");
    if (!status) return;
    status.hidden = true;
    status.textContent = "";
  }

  function setLoading(form, loading) {
    form.dataset.sending = loading ? "true" : "false";
    var button = form.querySelector("[data-submit]");
    if (!button) return;
    button.disabled = loading;
    button.classList.toggle("is-loading", loading);
    button.setAttribute("aria-busy", loading ? "true" : "false");
  }

  function directEmail() {
    return document.body.getAttribute("data-email") || "our email address";
  }

  function showSuccessModal() {
    var modalEl = document.getElementById("successModal");
    if (!modalEl || !window.bootstrap) return;

    var successModal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
    var openModal = document.querySelector(".modal.show");

    if (openModal && openModal !== modalEl) {
      var openInstance = window.bootstrap.Modal.getInstance(openModal);
      if (openInstance) {
        openModal.addEventListener(
          "hidden.bs.modal",
          function handler() {
            openModal.removeEventListener("hidden.bs.modal", handler);
            window.setTimeout(function () {
              successModal.show();
            }, 60);
          },
          { once: true }
        );
        openInstance.hide();
        return;
      }
    }

    successModal.show();
  }

  function resetForm(form) {
    form.reset();
    clearErrors(form);
    hideStatus(form);
  }

  function templateFor(form) {
    var cfg = emailjsConfig();
    var source = form.getAttribute("data-form-source");
    return source === "service-detail" ? cfg.serviceTemplateId : cfg.contactTemplateId;
  }

  function payload(form) {
    var cfg = emailjsConfig();
    var service = value(form, "service");
    var subject = value(form, "subject");
    if (!subject) subject = service ? "Service enquiry: " + service : "Website enquiry";

    return {
      to_email: cfg.toEmail || document.body.getAttribute("data-email") || "",
      reply_to: value(form, "from_email"),
      from_name: value(form, "from_name"),
      from_email: value(form, "from_email"),
      phone: value(form, "phone"),
      service: service || "General enquiry",
      subject: subject,
      message: value(form, "message"),
      page: window.location.href,
      source: form.getAttribute("data-form-source") || "website",
      submitted_at: new Date().toLocaleString("en-GB"),

      /* Aliases for templates created from EmailJS's default sample, which
         uses {{name}}, {{email}}, {{title}} and {{time}}. Harmless extras. */
      name: value(form, "from_name"),
      email: value(form, "from_email"),
      title: subject,
      time: new Date().toLocaleString("en-GB"),
    };
  }

  function send(templateId, params) {
    var cfg = emailjsConfig();
    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: cfg.serviceId,
        template_id: templateId,
        user_id: cfg.publicKey,
        template_params: params,
      }),
    }).then(function (response) {
      if (response.ok) return response.text();
      return response.text().then(function (text) {
        throw new Error(text || "EmailJS responded with HTTP " + response.status);
      });
    });
  }

  ZR.ready(function () {
    ZR.qsa("[data-contact-form]").forEach(function (form) {
      form.addEventListener("input", function (event) {
        var target = event.target;
        if (target && target.name) setError(form, target.name, "");
      });

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (form.dataset.sending === "true") return;

        hideStatus(form);

        if (!validate(form)) return;

        /* Honeypot: real visitors never fill this hidden field. */
        var trap = field(form, "company_website");
        if (trap && trap.value.trim() !== "") return;

        var cfg = emailjsConfig();
        var templateId = templateFor(form);

        if (isPlaceholder(cfg.publicKey) || isPlaceholder(cfg.serviceId) || isPlaceholder(templateId)) {
          showStatus(
            form,
            "Email delivery is not configured yet, so this message was not sent. Please email us directly at " +
              directEmail() +
              ".",
            "error"
          );
          return;
        }

        setLoading(form, true);

        send(templateId, payload(form))
          .then(function () {
            resetForm(form);
            showSuccessModal();
          })
          .catch(function (error) {
            console.error("[ZEE-R] EmailJS error:", error.message);
            showStatus(
              form,
              "We could not send your message just now. Your details are still here — please try again, or email us directly at " +
                directEmail() +
                ".",
              "error"
            );
          })
          .then(function () {
            setLoading(form, false);
          });
      });
    });
  });
})(window.ZR);
