let selectedRole = 'FARMER';

document.addEventListener('DOMContentLoaded', async () => {
  if (isAuthenticated()) {
    const info = getUserInfo();
    if (info?.role) {
      redirectAfterLogin(info.role);
      return;
    }
  }

  bindRoleCards();
  bindRegisterForm();
  await loadDistricts();
});

function bindRoleCards() {
  document.querySelectorAll('.role-card').forEach((card) => {
    card.addEventListener('click', () => {
      selectedRole = card.dataset.role;
      document.querySelectorAll('.role-card').forEach((item) => {
        item.classList.toggle('active', item.dataset.role === selectedRole);
      });
    });
  });
}

async function loadDistricts() {
  const districtSelect = document.getElementById('district');
  const response = await apiRequest('/locations/districts', { method: 'GET' });

  if (!response?.success || !Array.isArray(response.data)) {
    districtSelect.innerHTML = '<option value="">Unable to load districts</option>';
    showToast(response?.message || 'Unable to load districts.', 'error');
    return;
  }

  districtSelect.innerHTML = '<option value="">Select district</option>';
  response.data.forEach((district) => {
    const option = document.createElement('option');
    option.value = district;
    option.textContent = district;
    districtSelect.appendChild(option);
  });
}

function bindRegisterForm() {
  const form = document.getElementById('registerForm');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      name: document.getElementById('name').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      district: document.getElementById('district').value.trim(),
      password: document.getElementById('password').value,
      role: selectedRole
    };
    const confirmPassword = document.getElementById('confirmPassword').value;
    const submitBtn = document.getElementById('registerBtn');

    if (!payload.name || !payload.email || !payload.phone || !payload.district || !payload.password) {
      showToast('Please fill all required fields.', 'error');
      return;
    }

    if (!/^\d{10}$/.test(payload.phone)) {
      showToast('Phone must be a valid 10-digit number.', 'error');
      return;
    }

    if (payload.password.length < 8) {
      showToast('Password must be at least 8 characters.', 'error');
      return;
    }

    if (payload.password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }

    setButtonLoading(submitBtn, true);
    try {
      const registerResponse = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload)
      }, { loadingElement: form, loadingText: 'Creating account...' });

      if (!registerResponse?.success) {
        showToast(registerResponse?.message || 'Registration failed.', 'error');
        return;
      }

      const loginResponse = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: payload.email,
          password: payload.password,
          userType: payload.role
        })
      });

      if (!loginResponse?.success || !loginResponse.data) {
        showToast('Account created. Please sign in.', 'success');
        setTimeout(() => {
          window.location.href = resolvePagePath('login.html');
        }, 700);
        return;
      }

      const user = loginResponse.data;
      storeUserSession('', user.role, user.name, user.id, user.email);
      const sessionReady = await verifyAndFinalize(4, 250);
      if (!sessionReady) {
        clearAuthSession();
        showToast('Account created, but login session could not be established.', 'error');
        return;
      }

      showToast('Registration successful.', 'success');
      setTimeout(() => redirectAfterLogin(user.role), 600);
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });
}
