let selectedRole = 'FARMER';

document.addEventListener('DOMContentLoaded', () => {
  if (isAuthenticated()) {
    const info = getUserInfo();
    if (info?.role) {
      redirectAfterLogin(info.role);
      return;
    }
  }

  bindRoleCards();
  bindLoginForm();
  loadRememberedEmail();
  updateRoleUI();
});

function bindRoleCards() {
  document.querySelectorAll('.role-card').forEach((card) => {
    card.addEventListener('click', () => {
      selectedRole = card.dataset.role;
      updateRoleUI();
    });
  });
}

function updateRoleUI() {
  document.querySelectorAll('.role-card').forEach((card) => {
    card.classList.toggle('active', card.dataset.role === selectedRole);
  });

  const adminNote = document.getElementById('adminNote');
  if (adminNote) {
    adminNote.classList.toggle('show', selectedRole === 'ADMIN');
  }
}

function loadRememberedEmail() {
  const remembered = localStorage.getItem('rememberEmail');
  if (!remembered) return;
  const emailInput = document.getElementById('email');
  const rememberInput = document.getElementById('remember');
  if (emailInput) emailInput.value = remembered;
  if (rememberInput) rememberInput.checked = true;
}

function bindLoginForm() {
  const form = document.getElementById('loginForm');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;
    const loginBtn = document.getElementById('loginBtn');

    if (!email || !password) {
      showToast('Please enter both email and password.', 'error');
      return;
    }

    setButtonLoading(loginBtn, true);
    try {
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          userType: selectedRole
        })
      }, { loadingElement: form, loadingText: 'Signing in...' });

      if (!response?.success || !response.data) {
        showToast(response?.message || 'Login failed.', 'error');
        return;
      }

      const user = response.data;
      storeUserSession('', user.role, user.name, user.id, user.email);

      if (remember) {
        localStorage.setItem('rememberEmail', email);
      } else {
        localStorage.removeItem('rememberEmail');
      }

      const sessionReady = await verifyAndFinalize(4, 250);
      if (!sessionReady) {
        clearAuthSession();
        showToast('Login session could not be established. Please try again.', 'error');
        return;
      }

      showToast('Login successful.', 'success');
      setTimeout(() => redirectAfterLogin(user.role), 600);
    } finally {
      setButtonLoading(loginBtn, false);
    }
  });
}
