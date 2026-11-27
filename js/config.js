/* ==========================================================================
   ZEE-R Innovations — integration configuration
   --------------------------------------------------------------------------
   This is the ONLY file that should contain EmailJS credentials.
   The account below is live (https://dashboard.emailjs.com/admin) and both
   forms have been tested against it.

   If any value is blanked or set back to a YOUR_… placeholder, both forms
   show a clear "email delivery is not configured" message instead of
   pretending to send.

   See README.md → "Configure EmailJS" for the full setup, including the
   template variables the forms send.
   ========================================================================== */

window.ZR_CONFIG = {
  emailjs: {
    publicKey: "m9Ta2jWA5R90BnmCF",
    serviceId: "service_7wrsc1e",

    /* Where enquiries are delivered. Sent as {{to_email}}, so the template's
       "To Email" field can simply be {{to_email}}. */
    toEmail: "zubairmalik5596@gmail.com",

    /* Template used by the Contact page form. */
    contactTemplateId: "template_zajtmdi",

    /* Template used by "Get This Service" on service detail pages.
       You can point this at the same template if you prefer. */
    serviceTemplateId: "template_zajtmdi",
  },

  /* Shown only if a submission fails, so the visitor still has a way to reach you. */
  fallback: {
    showDirectEmail: true,
  },
};
