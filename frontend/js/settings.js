// Settings Page Logic

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;
  initializeSettings();
});

function initializeSettings() {
  const passwordForm = document.getElementById('passwordForm');
  if (passwordForm) passwordForm.addEventListener('submit', handlePasswordChange);

  const refreshBtn = document.getElementById('refreshSettingsBtn');
  if (refreshBtn) refreshBtn.addEventListener('click', loadSystemSettings);

  const systemForm = document.getElementById('systemSettingsForm');
  if (systemForm) systemForm.addEventListener('submit', handleSystemSettingsSave);

  const isAdmin = hasRole('ADMIN');
  const systemCard = document.getElementById('systemSettingsCard');
  if (systemCard) {
    systemCard.classList.toggle('hidden-section', !isAdmin);
    if (isAdmin) {
      loadSystemSettings();
    }
  }
}

async function handlePasswordChange(event) {
  event.preventDefault();

  const currentPassword = document.getElementById('currentPassword').value;
  const newPassword = document.getElementById('newPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  if (newPassword !== confirmPassword) {
    showToast('New password and confirmation do not match.', 'error');
    return;
  }

  if (newPassword.length < 8) {
    showToast('New password must be at least 8 characters.', 'error');
    return;
  }

  const saveBtn = document.getElementById('passwordSaveBtn');
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.classList.add('btn-loading');
  }

  const response = await apiRequest('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword, confirmPassword })
  }, { timeoutMs: 8000 });

  if (!response || !response.success) {
    showToast(response?.message || 'Unable to update password.', 'error');
  } else {
    showToast('Password updated successfully.', 'success');
    document.getElementById('passwordForm').reset();
  }

  if (saveBtn) {
    saveBtn.disabled = false;
    saveBtn.classList.remove('btn-loading');
  }
}

async function loadSystemSettings() {
  const refreshBtn = document.getElementById('refreshSettingsBtn');
  if (refreshBtn) setButtonLoading(refreshBtn, true);

  const response = await apiRequest('/settings', { method: 'GET' }, { timeoutMs: 8000 });
  if (!response || !response.success) {
    showToast(response?.message || 'Could not load system settings.', 'error');
    if (refreshBtn) setButtonLoading(refreshBtn, false);
    return;
  }

  const settings = new Map();
  (response.data || []).forEach((setting) => {
    if (setting.settingKey) settings.set(setting.settingKey, setting.settingValue);
  });

  document.getElementById('supportEmail').value = settings.get('supportEmail') || '';
  document.getElementById('platformNotice').value = settings.get('platformNotice') || '';
  document.getElementById('maintenanceMode').checked = settings.get('maintenanceMode') === 'true';
  document.getElementById('autoVerifyShops').checked = settings.get('autoVerifyShops') === 'true';
  document.getElementById('allowRegistrations').checked = settings.get('allowRegistrations') !== 'false';

  if (refreshBtn) setButtonLoading(refreshBtn, false);
}

async function handleSystemSettingsSave(event) {
  event.preventDefault();

  const saveBtn = document.getElementById('systemSaveBtn');
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.classList.add('btn-loading');
  }

  const payload = [
    { key: 'supportEmail', value: document.getElementById('supportEmail').value.trim() },
    { key: 'platformNotice', value: document.getElementById('platformNotice').value.trim() || '' },
    { key: 'maintenanceMode', value: document.getElementById('maintenanceMode').checked ? 'true' : 'false' },
    { key: 'autoVerifyShops', value: document.getElementById('autoVerifyShops').checked ? 'true' : 'false' },
    { key: 'allowRegistrations', value: document.getElementById('allowRegistrations').checked ? 'true' : 'false' }
  ];

  const response = await apiRequest('/settings', {
    method: 'PUT',
    body: JSON.stringify(payload)
  }, { timeoutMs: 8000 });

  if (!response || !response.success) {
    showToast(response?.message || 'Unable to save settings.', 'error');
  } else {
    showToast('System settings saved.', 'success');
  }

  if (saveBtn) {
    saveBtn.disabled = false;
    saveBtn.classList.remove('btn-loading');
  }
}
