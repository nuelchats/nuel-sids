const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('mainNav');
menuToggle?.addEventListener('click', () => {
  if (!nav) return;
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
if (form && statusEl) {
  form.addEventListener('invalid', () => {
    statusEl.textContent = 'Please complete all required fields, including consent, and check your email address.';
  }, true);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const button = form.querySelector('button[type="submit"]');
    const cfg = window.NUEL_CONFIG || {};
    if (button) { button.disabled = true; button.setAttribute('aria-busy', 'true'); }
    statusEl.textContent = 'Sending your enquiry…';
    try {
      if (!data.consent) throw new Error('Please confirm consent.');
      if (window.supabase && cfg.supabaseUrl && cfg.supabaseAnonKey) {
        const client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
        const { error } = await client.from('enquiries').insert([{
          name: data.name.trim(), email: data.email.trim().toLowerCase(),
          organisation: data.organisation?.trim() || null, client_type: data.client_type,
          engagement_type: data.engagement_type || null, message: data.message.trim(),
          consent_at: new Date().toISOString()
        }]);
        if (error) throw error;
        form.reset();
        statusEl.textContent = 'Thank you. Your initial enquiry has been received.';
      } else if (cfg.contactEmail) {
        const subject = encodeURIComponent('Initial engagement enquiry — ' + data.name.trim());
        const body = encodeURIComponent('Name: ' + data.name + '\nEmail: ' + data.email + '\nOrganisation: ' + (data.organisation || '') + '\nClient type: ' + data.client_type + '\nEngagement: ' + (data.engagement_type || '') + '\nConsent: given\n\n' + data.message);
        statusEl.textContent = 'Your email application will open. Please send the email to complete your enquiry.';
        window.location.href = 'mailto:' + encodeURIComponent(cfg.contactEmail) + '?subject=' + subject + '&body=' + body;
      } else {
        statusEl.textContent = 'The enquiry service is not configured. Your details have not been sent.';
      }
    } catch (error) {
      console.error('Enquiry submission failed:', error);
      statusEl.textContent = 'We could not confirm receipt. Please try again or email nuelsids@gmail.com.';
    } finally {
      if (button) { button.disabled = false; button.removeAttribute('aria-busy'); }
    }
  });
}
