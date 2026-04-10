// Profile Page Logic

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAuth()) return;
  bindProfileEvents();
  loadProfile();
});

function bindProfileEvents() {
  const form = document.getElementById('profileForm');
  const refreshBtn = document.getElementById('refreshProfile');

  if (form) {
    form.addEventListener('submit', handleProfileSave);
  }

  if (refreshBtn) {
    refreshBtn.addEventListener('click', loadProfile);
  }
}

async function loadProfile() {
  const refreshBtn = document.getElementById('refreshProfile');
  if (refreshBtn) setButtonLoading(refreshBtn, true);

  const response = await apiRequest('/auth/me', { method: 'GET' }, { timeoutMs: 8000 });
  if (!response || !response.success || !response.data) {
    if (refreshBtn) setButtonLoading(refreshBtn, false);
    showToast('Unable to load profile. Please try again.', 'error');
    return;
  }

  const user = response.data;
  document.getElementById('profileName').value = user.name || '';
  document.getElementById('profileEmail').value = user.email || '';
  document.getElementById('profilePhone').value = user.phone || '';
  document.getElementById('profileRole').value = user.role || '';
  document.getElementById('profileDistrict').value = user.district || '';
  document.getElementById('profileTaluka').value = user.taluka || '';
  document.getElementById('profileVillage').value = user.village || '';

  if (refreshBtn) setButtonLoading(refreshBtn, false);
}

async function handleProfileSave(event) {
  event.preventDefault();

  const saveBtn = document.getElementById('saveProfileBtn');
  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.classList.add('btn-loading');
  }

  const payload = {
    name: document.getElementById('profileName').value.trim(),
    phone: document.getElementById('profilePhone').value.trim(),
    district: document.getElementById('profileDistrict').value.trim(),
    taluka: document.getElementById('profileTaluka').value.trim(),
    village: document.getElementById('profileVillage').value.trim()
  };

  if (!payload.name || !payload.phone) {
    showToast('Name and phone are required.', 'error');
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.classList.remove('btn-loading');
    }
    return;
  }

  if (!/^\d{10}$/.test(payload.phone)) {
    showToast('Phone must be a 10-digit number.', 'error');
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.classList.remove('btn-loading');
    }
    return;
  }

  const response = await apiRequest('/auth/me', {
    method: 'PUT',
    body: JSON.stringify(payload)
  }, { timeoutMs: 8000 });

  if (!response || !response.success || !response.data) {
    showToast(response?.message || 'Profile update failed.', 'error');
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.classList.remove('btn-loading');
    }
    return;
  }

  const user = response.data;
  storeUserSession('', user.role, user.name, user.id, user.email);
  showToast('Profile updated successfully.', 'success');
  if (saveBtn) {
    saveBtn.disabled = false;
    saveBtn.classList.remove('btn-loading');
  }
}
