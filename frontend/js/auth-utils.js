// Authentication Utility Functions

const APP_PROTOCOL = window.location.protocol === 'file:' ? 'http:' : window.location.protocol;
const APP_HOST = window.location.hostname || 'localhost';
const API_BASE_URL = `${APP_PROTOCOL}//${APP_HOST}:8080/api`;

// Prefer sessionStorage for auth/session data. Keep localStorage for "remember me" features only.
const AUTH_KEYS = {
  token: 'authToken',
  role: 'userType',
  name: 'userName',
  id: 'userId',
  email: 'userEmail'
};
let logoutInProgress = false;
const PROTECTED_PAGE_PATTERN = /\/pages\/(admin-dashboard|shopkeeper-dashboard|my-shops|shop-listing|products|feedback|area-selection|profile|settings)\.html$/;
const AUTH_ONLY_PAGES = new Set(['profile.html', 'settings.html']);

function resolvePagePath(pageFile) {
  const path = window.location.pathname || '';
  const inPagesDir = path.includes('/pages/') || path.includes('\\pages\\');
  return inPagesDir ? pageFile : `pages/${pageFile}`;
}

function getLoginPagePath() {
  return resolvePagePath('login.html');
}

function getRegisterPagePath() {
  return resolvePagePath('register.html');
}

function isProtectedRoute(pathname = window.location.pathname || '') {
  const path = String(pathname).replace(/\\/g, '/');
  return PROTECTED_PAGE_PATTERN.test(path);
}

function clearAuthSession() {
  // Remove all auth-related keys from sessionStorage and localStorage
  try {
    sessionStorage.removeItem(AUTH_KEYS.token);
    sessionStorage.removeItem(AUTH_KEYS.role);
    sessionStorage.removeItem(AUTH_KEYS.name);
    sessionStorage.removeItem(AUTH_KEYS.id);
    sessionStorage.removeItem(AUTH_KEYS.email);
    sessionStorage.removeItem('sessionActive');
    sessionStorage.removeItem('sessionEstablishedAt');
  } catch (e) {}

  // Also remove from localStorage if present (backwards compatibility)
  try {
    localStorage.removeItem(AUTH_KEYS.token);
    localStorage.removeItem(AUTH_KEYS.role);
    localStorage.removeItem(AUTH_KEYS.name);
    localStorage.removeItem(AUTH_KEYS.id);
    localStorage.removeItem(AUTH_KEYS.email);
    localStorage.removeItem('postLoginRedirect');
  } catch (e) {}
}

function isAuthenticated() {
  // Check if user has an active session
  // We rely on the backend's HTTP session (JSESSIONID cookie) for actual auth
  // We only check for a local session marker
  return !!(sessionStorage.getItem('sessionActive') === 'true');
}

function getUserInfo() {
  return {
    // No token needed - we use session-based auth
    role: sessionStorage.getItem(AUTH_KEYS.role) || localStorage.getItem(AUTH_KEYS.role),
    name: sessionStorage.getItem(AUTH_KEYS.name) || localStorage.getItem(AUTH_KEYS.name),
    id: sessionStorage.getItem(AUTH_KEYS.id),
    email: sessionStorage.getItem(AUTH_KEYS.email) || localStorage.getItem(AUTH_KEYS.email)
  };
}

function storeUserSession(token, role, name, id, email) {
  // NOTE: We use session-based auth (HTTP cookies), NOT token-based auth
  // The browser automatically sends JSESSIONID cookie with each request
  // We only store user display info in sessionStorage, not authentication tokens
  try {
    // Store user display info only (NOT authentication tokens)
    sessionStorage.setItem(AUTH_KEYS.role, role);
    sessionStorage.setItem(AUTH_KEYS.name, name);
    sessionStorage.setItem(AUTH_KEYS.id, id);
    sessionStorage.setItem(AUTH_KEYS.email, email);
    // Mark local session immediately after successful login response.
    sessionStorage.setItem('sessionActive', 'true');
    sessionStorage.setItem('sessionEstablishedAt', String(Date.now()));
  } catch (e) {}

  // Keep non-sensitive info in localStorage for persistence across sessions
  try {
    localStorage.setItem(AUTH_KEYS.role, role);
    localStorage.setItem(AUTH_KEYS.name, name);
    localStorage.setItem(AUTH_KEYS.email, email);
  } catch (e) {}
}

function isRecentSession(thresholdMs = 8000) {
  const establishedAt = Number(sessionStorage.getItem('sessionEstablishedAt') || '0');
  return establishedAt > 0 && (Date.now() - establishedAt) < thresholdMs;
}

// Finalize session marker once server-side session is confirmed
function finalizeSession(role, name, id, email) {
  try {
    sessionStorage.setItem(AUTH_KEYS.role, role);
    sessionStorage.setItem(AUTH_KEYS.name, name);
    sessionStorage.setItem(AUTH_KEYS.id, id);
    sessionStorage.setItem(AUTH_KEYS.email, email);
    sessionStorage.setItem('sessionActive', 'true');
    sessionStorage.setItem('sessionEstablishedAt', String(Date.now()));
  } catch (e) {}

  try {
    localStorage.setItem(AUTH_KEYS.role, role);
    localStorage.setItem(AUTH_KEYS.name, name);
    localStorage.setItem(AUTH_KEYS.email, email);
  } catch (e) {}
}

// Verify server-side session by calling /auth/me and finalize locally
async function verifyAndFinalize(maxAttempts = 5, delayMs = 450) {
  // Give the browser a brief moment to persist Set-Cookie before first /auth/me check.
  await wait(120);
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const resp = await apiRequest('/auth/me', { method: 'GET' }, { timeoutMs: 7000 });
      if (resp && resp.success && resp.data) {
        const user = resp.data;
        finalizeSession(user.role, user.name, user.id, user.email);
        return true;
      }
    } catch (e) {
      // ignore and retry
    }
    // wait before retrying
    await new Promise((r) => setTimeout(r, delayMs));
  }
  return false;
}

function normalizeRole(role) {
  if (!role) return null;
  const r = String(role).toUpperCase();
  if (r === 'USER') return 'FARMER';
  return r;
}

function redirectAfterLogin(role) {
  const normalized = normalizeRole(role);
  switch (normalized) {
    case 'ADMIN':
      window.location.href = resolvePagePath('admin-dashboard.html');
      break;
    case 'SHOPKEEPER':
      window.location.href = resolvePagePath('shopkeeper-dashboard.html');
      break;
    case 'FARMER':
      window.location.href = resolvePagePath('area-selection.html');
      break;
    default:
      window.location.href = resolvePagePath('area-selection.html');
      break;
  }
}

function hasRole(requiredRole) {
  const userRole = sessionStorage.getItem(AUTH_KEYS.role) || localStorage.getItem(AUTH_KEYS.role);
  if (!userRole) return false;
  const normalizedUser = normalizeRole(userRole);
  const normalizedRequired = normalizeRole(requiredRole);
  return normalizedUser === normalizedRequired;
}

function hasAnyRole(roles = []) {
  const userRole = sessionStorage.getItem(AUTH_KEYS.role) || localStorage.getItem(AUTH_KEYS.role);
  if (!userRole) return false;
  const normalizedUser = normalizeRole(userRole);
  return roles.map(normalizeRole).includes(normalizedUser);
}

function requireAuth() {
  if (!isAuthenticated()) {
    window.location.href = getLoginPagePath();
    return false;
  }
  return true;
}

function requireRole(requiredRole) {
  if (!requireAuth()) return false;

  if (!hasRole(requiredRole)) {
    showToast('You do not have access to this page.', 'error');
    setTimeout(() => {
      const info = getUserInfo();
      redirectAfterLogin(info.role);
    }, 800);
    return false;
  }
  return true;
}

function requireAnyRole(roles = []) {
  if (!requireAuth()) return false;

  if (!hasAnyRole(roles)) {
    showToast('You do not have access to this page.', 'error');
    setTimeout(() => {
      const info = getUserInfo();
      redirectAfterLogin(info.role);
    }, 800);
    return false;
  }
  return true;
}

async function apiRequest(endpoint, options = {}, ui = {}) {
  const { loadingElement = null, loadingText = 'Loading...' } = ui;
  const spinner = loadingElement ? showLoading(loadingElement, loadingText) : null;
  let timeoutId = null;

  try {
    const normalizedEndpoint = String(endpoint || '').split('?')[0];
    const isAuthEndpoint = [
      '/auth/login',
      '/auth/register',
      '/auth/me',
      '/auth/logout',
      '/auth/forgot-password',
      '/auth/reset-password'
    ].includes(normalizedEndpoint);

    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    // NOTE: We use session-based auth (HTTP cookies), NOT Bearer tokens
    // The browser automatically sends JSESSIONID cookie with credentials: include
    // Do NOT manually add Authorization header

    const controller = new AbortController();
    const timeoutMs = ui.timeoutMs || 15000;
    timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',  // CRITICAL: Send cookies for session-based auth
      cache: 'no-store',
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json()
      : { success: false, message: 'Unexpected response format' };

    if (!response.ok) {
      if (response.status === 401) {
        if (!isAuthEndpoint && isAuthenticated()) {
          let sessionValid = false;

          if (isRecentSession()) {
            await wait(300);
            sessionValid = await syncSessionWithServer(true);
          }

          if (!sessionValid) {
            clearAuthSession();
            showToast('Session expired. Please login again.', 'error');
            setTimeout(() => {
              window.location.href = getLoginPagePath();
            }, 900);
          }
        }
      } else if (response.status === 403) {
        showToast('Access denied for this action.', 'error');
      } else if (response.status >= 500) {
        showToast('Server error. Please try again shortly.', 'error');
      } else {
        showToast(payload.message || 'Request failed.', 'error');
      }
      return { success: false, message: payload.message || 'Request failed', data: null };
    }

    return payload;
  } catch (error) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    if (error && error.name === 'AbortError') {
      showToast('Request timed out. Please try again.', 'error');
      return { success: false, message: 'Request timed out', data: null };
    }
    showToast('Network error. Check connection and retry.', 'error');
    return { success: false, message: error.message || 'Network error', data: null };
  } finally {
    if (spinner && loadingElement) {
      hideLoading(loadingElement);
    }
  }
}

async function logoutUser() {
  if (logoutInProgress) {
    return { success: false, message: 'Logout already in progress' };
  }

  const wantsLogout = window.confirm('Are you sure you want to logout?');
  if (!wantsLogout) {
    return { success: false, message: 'Logout cancelled' };
  }

  logoutInProgress = true;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      cache: 'no-store'
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch (e) {}

    if (!response.ok) {
      if (response.status === 401) {
        // Session is already invalid server-side. Treat as successful local logout.
        clearAuthSession();
        showToast('Logged out successfully', 'success');
        smoothLogoutRedirect();
        return { success: true, message: 'Logged out successfully' };
      }

      const errMsg = (payload && payload.message) || 'Could not logout. Please try again.';
      showToast(errMsg, 'error');
      return { success: false, message: errMsg };
    }

    clearAuthSession();
    logoutInProgress = false;
    try {
      history.replaceState(null, '', resolvePagePath('login.html'));
    } catch (e) {}
    showToast('Logged out successfully', 'success');
    smoothLogoutRedirect();
    return { success: true, message: 'Logged out successfully' };
  } catch (error) {
    const errMsg = 'Network issue while logging out. Please retry.';
    showToast(errMsg, 'error');
    return { success: false, message: errMsg };
  } finally {
    logoutInProgress = false;
  }
}

function addLogoutRippleEffect(target) {
  if (!target) return;
  const ripple = document.createElement('span');
  ripple.className = 'logout-ripple';
  const rect = target.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = `${size}px`;
  ripple.style.height = `${size}px`;
  ripple.style.left = '50%';
  ripple.style.top = '50%';
  target.style.position = 'relative';
  target.style.overflow = 'hidden';
  target.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
}

function bindLogoutTrigger(element, options = {}) {
  if (!element) return;
  const {
    pendingText = '',
    idleText = '',
    onStart = null,
    onFailure = null
  } = options;

  const initialMarkup = idleText || element.innerHTML;

  element.addEventListener('click', async (event) => {
    event.preventDefault();
    if (element.dataset.pending === 'true') return;

    element.dataset.pending = 'true';
    element.classList.add('is-logging-out');
    element.setAttribute('aria-disabled', 'true');
    element.setAttribute('aria-busy', 'true');
    addLogoutRippleEffect(element);
    if (typeof onStart === 'function') {
      onStart();
    }

    if (pendingText) {
      element.innerHTML = pendingText;
    }

    const result = await logoutUser();

    if (!result || !result.success) {
      element.dataset.pending = 'false';
      element.classList.remove('is-logging-out');
      element.removeAttribute('aria-disabled');
      element.removeAttribute('aria-busy');
      element.innerHTML = initialMarkup;
      if (typeof onFailure === 'function') {
        onFailure();
      }
      return;
    }

    element.dataset.pending = 'false';
  });
}

function smoothLogoutRedirect() {
  ensureLogoutTransitionStyles();
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fadeDelay = reduceMotion ? 0 : 650;
  const fadeDuration = reduceMotion ? 0 : 420;

  if (!reduceMotion) {
    setTimeout(() => {
      document.body.classList.add('logout-transitioning');
    }, fadeDelay);
  }

  setTimeout(() => {
    window.location.replace(getLoginPagePath());
  }, fadeDelay + fadeDuration + 60);
}

function ensureLogoutTransitionStyles() {
  if (document.getElementById('logoutTransitionStyles')) {
    return;
  }
  const style = document.createElement('style');
  style.id = 'logoutTransitionStyles';
  style.textContent = `
    body {
      transition: opacity 420ms ease, transform 420ms cubic-bezier(0.2, 0.8, 0.2, 1), filter 420ms ease;
    }
    body.logout-transitioning {
      opacity: 0;
      transform: translateY(6px) scale(0.98);
      filter: blur(2px) brightness(0.98);
    }
    @media (prefers-reduced-motion: reduce) {
      body {
        transition: none;
      }
    }
  `;
  document.head.appendChild(style);
}

function protectBrowserBackForAuth() {
  const enforce = () => {
    if (isProtectedRoute() && !isAuthenticated()) {
      window.location.replace(getLoginPagePath());
    }
  };

  const onShow = () => {
    enforce();
  };

  const onPopState = () => {
    enforce();
  };

  window.addEventListener('pageshow', onShow);
  window.addEventListener('popstate', onPopState);
}

function addNoCacheControlsForProtectedPages() {
  if (!isProtectedRoute()) {
    return;
  }

  const metaDefinitions = [
    { httpEquiv: 'Cache-Control', content: 'no-store, no-cache, must-revalidate, max-age=0' },
    { httpEquiv: 'Pragma', content: 'no-cache' },
    { httpEquiv: 'Expires', content: '0' }
  ];

  metaDefinitions.forEach((definition) => {
    const selector = `meta[http-equiv="${definition.httpEquiv}"]`;
    if (document.head.querySelector(selector)) {
      return;
    }
    const meta = document.createElement('meta');
    meta.setAttribute('http-equiv', definition.httpEquiv);
    meta.setAttribute('content', definition.content);
    document.head.appendChild(meta);
  });
}

async function syncSessionWithServer(force = false) {
  if (!force && !sessionStorage.getItem('sessionActive')) {
    return false;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store'
    });

    if (!response.ok) {
      return false;
    }

    const payload = await response.json();
    if (!payload || !payload.success || !payload.data) {
      return false;
    }

    const user = payload.data;
    finalizeSession(user.role, user.name, user.id, user.email);
    return true;
  } catch (e) {
    return false;
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function enforceRouteGuards() {
  const path = (window.location.pathname || '').replace(/\\/g, '/');
  const page = path.split('/').pop();

  const roleByPage = {
    'admin-dashboard.html': 'ADMIN',
    'shopkeeper-dashboard.html': 'SHOPKEEPER',
    'area-selection.html': 'USER',
    'shop-listing.html': 'USER',
    'products.html': 'USER'
  };

  const requiredRole = roleByPage[page];
  const requiresAuth = !!requiredRole || AUTH_ONLY_PAGES.has(page);
  if (!requiresAuth) return;

  if (!isAuthenticated()) {
    const recovered = await syncSessionWithServer(true);
    if (recovered) {
      if (requiredRole && !hasRole(requiredRole)) {
        showToast('You do not have access to this page.', 'error');
        setTimeout(() => {
          const info = getUserInfo();
          redirectAfterLogin(info.role);
        }, 800);
      }
      return;
    }
    localStorage.setItem('postLoginRedirect', window.location.href);
    window.location.replace(getLoginPagePath());
    return;
  }

  let sessionValid = await syncSessionWithServer();
  if (!sessionValid) {
    const establishedAt = Number(sessionStorage.getItem('sessionEstablishedAt') || '0');
    const justLoggedIn = establishedAt > 0 && (Date.now() - establishedAt) < 5000;
    if (justLoggedIn) {
      await wait(300);
      sessionValid = await syncSessionWithServer();
    }
  }
  if (!sessionValid) {
    clearAuthSession();
    localStorage.setItem('postLoginRedirect', window.location.href);
    window.location.replace(getLoginPagePath());
    return;
  }

  if (requiredRole && !hasRole(requiredRole)) {
    showToast('You do not have access to this page.', 'error');
    setTimeout(() => {
      const info = getUserInfo();
      redirectAfterLogin(info.role);
    }, 800);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  addNoCacheControlsForProtectedPages();
  enforceRouteGuards();
  protectBrowserBackForAuth();
});

// Expose core helpers to global scope for legacy scripts
window.isAuthenticated = isAuthenticated;
window.getUserInfo = getUserInfo;
window.storeUserSession = storeUserSession;
window.verifyAndFinalize = verifyAndFinalize;
window.clearAuthSession = clearAuthSession;
window.redirectAfterLogin = redirectAfterLogin;
window.requireAuth = requireAuth;
window.requireRole = requireRole;
window.hasRole = hasRole;
window.hasAnyRole = hasAnyRole;
window.apiRequest = apiRequest;
window.logoutUser = logoutUser;
window.bindLogoutTrigger = bindLogoutTrigger;
