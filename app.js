const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('mainNav');
menuToggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Open navigation');
}));

const form = document.getElementById('inquiryForm');
const statusEl = document.getElementById('formStatus');
form?.addEventListener('submit', async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  if (!data.consent) {
    statusEl.textContent = 'Please confirm the consent statement before submitting.';
    return;
  }

  const cfg = window.NUEL_CONFIG || {};
  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) { submitButton.disabled = true; submitButton.setAttribute('aria-busy', 'true'); }
  statusEl.textContent = 'Sending your enquiry securely…';

  try {
    if (window.supabase && cfg.supabaseUrl && cfg.supabaseAnonKey) {
      const client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      const { error } = await client.from('enquiries').insert([{
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        organisation: data.organisation?.trim() || null,
        client_type: data.client_type,
        engagement_type: data.engagement_type || null,
        message: data.message.trim(),
        consent_at: new Date().toISOString()
      }]);
      if (error) throw error;
      form.reset();
      statusEl.textContent = 'Thank you. Your initial enquiry has been received. It will be reviewed before any further engagement is proposed.';
    } else if (cfg.contactEmail) {
      const subject = encodeURIComponent('Initial engagement enquiry — ' + data.name.trim());
      const body = encodeURIComponent(
        'Name: ' + data.name.trim() + '\nEmail: ' + data.email.trim() +
        '\nOrganisation: ' + (data.organisation || 'Not provided') +
        '\nClient type: ' + data.client_type +
        '\nEngagement: ' + (data.engagement_type || 'Not sure') +
        '\nConsent: given at ' + new Date().toISOString() +
        '\n\nEnquiry:\n' + data.message.trim()
      );
      statusEl.textContent = 'Your email application will open. The enquiry is not submitted until you send that email.';
      window.location.href = 'mailto:' + encodeURIComponent(cfg.contactEmail) + '?subject=' + subject + '&body=' + body;
    } else {
      statusEl.textContent = 'The enquiry form is not active yet. Secure online submission must be configured before this site is published. Your details have not been sent.';
    }
  } catch (error) {
    statusEl.textContent = 'We could not submit the enquiry. Please try again later. Your details have not been confirmed as received.';
  } finally {
    if (submitButton) { submitButton.disabled = false; submitButton.removeAttribute('aria-busy'); }
  }
});
