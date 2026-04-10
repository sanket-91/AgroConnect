document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('resetForm');
  const btn = document.getElementById('resetBtn');

  // Parse token from URL
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');

  if (!token) {
    showToast('Reset token missing. Use the link sent to your email.', 'error');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (btn.disabled) return;

    const password = document.getElementById('password').value;
    const confirm = document.getElementById('confirmPassword').value;

    if (!password || password.length < 8) { showToast('Password must be at least 8 characters', 'error'); return; }
    if (password !== confirm) { showToast('Passwords do not match', 'error'); return; }

    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = 'Resetting...';

    try {
      const resp = await apiRequest('/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password })
      }, { loadingElement: form, loadingText: 'Resetting password...' });

      if (resp && resp.success) {
        showToast('Password reset successful. Please login.', 'success');
        setTimeout(() => { window.location.href = resolvePagePath('login.html'); }, 1200);
      } else {
        showToast(resp.message || 'Reset failed', 'error');
      }
    } catch (err) {
      showToast('Network error. Please try again.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = original;
    }
  });
});
