document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('forgotForm');
  const btn = document.getElementById('sendBtn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.disabled) return;
    const email = document.getElementById('email').value.trim();
    if (!email) { showToast('Please enter your email', 'error'); return; }
    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Sending...';

    try {
      const resp = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      }, { loadingElement: form, loadingText: 'Sending reset link...' });

      if (resp && resp.success) {
        showToast('If the email exists, a reset link was sent (check logs).', 'success');
        setTimeout(() => { window.location.href = resolvePagePath('login.html'); }, 1400);
      } else {
        showToast(resp.message || 'Unable to process request', 'error');
      }
    } catch (err) {
      showToast('Network error sending reset link', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = original;
    }
  });
});
