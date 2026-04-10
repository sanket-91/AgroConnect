// Main JavaScript - Global Functions

// Scroll animation on load
document.addEventListener('DOMContentLoaded', function() {
  // Animate elements on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  const scrollElements = document.querySelectorAll('.scroll-animate');
  scrollElements.forEach(el => observer.observe(el));
});

// Smooth page transitions
function navigateToPage(url) {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.3s ease-out';
  setTimeout(() => {
    window.location.href = url;
  }, 300);
}

// Format currency
function formatCurrency(amount) {
  return '\u20B9' + amount.toLocaleString('en-IN');
}

// Format number with commas
function formatNumber(num) {
  return num.toLocaleString('en-IN');
}

// Get stored location data
function getLocationData() {
  return {
    district: localStorage.getItem('selectedDistrict') || '',
    taluka: localStorage.getItem('selectedTaluka') || '',
    village: localStorage.getItem('selectedVillage') || ''
  };
}

// Store location data
function setLocationData(district, taluka, village) {
  localStorage.setItem('selectedDistrict', district);
  localStorage.setItem('selectedTaluka', taluka);
  localStorage.setItem('selectedVillage', village);
}

// Show toast notification
function showToast(message, type = 'success', duration = 3000) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    background: ${type === 'success' ? '#10b981' : '#ef4444'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 10000;
    animation: slideInRight 0.3s ease-out;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease-out';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// Throttle function for performance
function throttle(func, delay) {
  let lastCall = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      return func(...args);
    }
  };
}

// Debounce function
function debounce(func, delay) {
  let timeoutId;
  return function(...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

// Animate counter
function animateCounter(element, target, duration = 1000) {
  let current = 0;
  const increment = target / (duration / 16);
  
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      element.textContent = target.toLocaleString();
      clearInterval(timer);
    } else {
      element.textContent = Math.floor(current).toLocaleString();
    }
  }, 16);
}

// Add page load animation
window.addEventListener('load', () => {
  document.body.style.opacity = '1';
});

// ============================================
// AUTHENTICATION MANAGEMENT
// ============================================

/**
 * Check if user is currently logged in
 * Returns: { isLoggedIn, token, userType, userId, userEmail }
 */
function checkAuth() {
  const sessionActive = sessionStorage.getItem('sessionActive') === 'true';
  const userType = sessionStorage.getItem('userType') || localStorage.getItem('userType');
  const userId = sessionStorage.getItem('userId') || localStorage.getItem('userId');
  const userEmail = sessionStorage.getItem('userEmail') || localStorage.getItem('userEmail');
  
  return {
    isLoggedIn: !!sessionActive,
    token: null,
    userType,
    userId,
    userEmail
  };
}

/**
 * Store post-login redirect URL
 */
function setPostLoginRedirect(url) {
  if (!url) return;
  localStorage.setItem('postLoginRedirect', url);
}

/**
 * Check if user is logged in
 * Returns: true/false
 */
function isLoggedIn() {
  return sessionStorage.getItem('sessionActive') === 'true';
}

/**
 * Check if user has a specific role
 * Returns: true/false
 */
function hasRole(requiredRole) {
  const userType = sessionStorage.getItem('userType') || localStorage.getItem('userType');
  if (!userType) return false;
  const local = String(userType).toUpperCase();
  const req = String(requiredRole).toUpperCase();
  if (local === 'FARMER' && req === 'USER') return true;
  if (local === 'USER' && req === 'FARMER') return true;
  return local === req;
}

/**
 * Require login before action - shows login if not authenticated
 * Usage: if (!requireLogin('action')) return;
 * Returns: true if logged in, false if redirects to login
 */
function requireLogin(actionName = 'access this feature') {
  const auth = checkAuth();
  const inPages = (window.location.pathname || '').includes('/pages/');
  const loginPath = inPages ? 'login.html' : 'pages/login.html';
  
  if (!auth.isLoggedIn) {
    showToast(`Please login to ${actionName}`, 'error');
    setPostLoginRedirect(window.location.href);
    // Redirect after a short delay
    setTimeout(() => {
      navigateToPage(loginPath);
    }, 1500);
    return false;
  }
  
  return true;
}

/**
 * Require specific role - checks if user has required role
 * Usage: if (!requireRole('FARMER', 'submit feedback')) return;
 * Returns: true if has role, false if doesn't have access
 */
function requireRole(requiredRole, actionName = 'access this feature') {
  const auth = checkAuth();
  const inPages = (window.location.pathname || '').includes('/pages/');
  const loginPath = inPages ? 'login.html' : 'pages/login.html';
  
  if (!auth.isLoggedIn) {
    showToast(`Please login to ${actionName}`, 'error');
    setTimeout(() => {
      navigateToPage(loginPath);
    }, 1500);
    return false;
  }
  
  if (auth.userType !== requiredRole) {
    const roleText = requiredRole === 'FARMER' ? 'Farmer' : 'Shopkeeper';
    showToast(`This feature is only for ${roleText}s`, 'error');
    return false;
  }
  
  return true;
}

/**
 * Get user authentication info
 * Returns: { token, userType, userId, userEmail }
 */
function getAuthInfo() {
  const auth = checkAuth();
  if (!auth.isLoggedIn) {
    return null;
  }
  
  return {
    token: auth.token,
    userType: auth.userType,
    userId: auth.userId,
    userEmail: auth.userEmail
  };
}

/**
 * Check authentication and redirect if not logged in
 * Used on pages that require login
 * Usage: onPageLoad(() => { checkPageAuth('FARMER'); });
 * If not logged in, automatically redirects to login page
 */
function checkPageAuth(requiredRole = null) {
  const auth = checkAuth();
  const inPages = (window.location.pathname || '').includes('/pages/');
  const loginPath = inPages ? 'login.html' : 'pages/login.html';
  
  // Not logged in - redirect to login
  if (!auth.isLoggedIn) {
    showToast('Please login to access this page', 'error');
    setPostLoginRedirect(window.location.href);
    setTimeout(() => {
      window.location.href = loginPath;
    }, 1000);
    return false;
  }
  
  // Has role requirement but doesn't match
  if (requiredRole && auth.userType !== requiredRole) {
    const roleText = requiredRole === 'FARMER' ? 'Farmer' : 'Shopkeeper';
    showToast(`This page is only for ${roleText}s`, 'error');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1000);
    return false;
  }
  
  return true;
}

/**
 * Clear user session and logout
 */
function clearAuthSession() {
  try { sessionStorage.removeItem('authToken'); } catch (e) {}
  try { sessionStorage.removeItem('userType'); } catch (e) {}
  try { sessionStorage.removeItem('userId'); } catch (e) {}
  try { sessionStorage.removeItem('userEmail'); } catch (e) {}
  try { sessionStorage.removeItem('sessionActive'); } catch (e) {}
  try { sessionStorage.removeItem('sessionEstablishedAt'); } catch (e) {}
  try { localStorage.removeItem('authToken'); } catch (e) {}
  try { localStorage.removeItem('userType'); } catch (e) {}
  try { localStorage.removeItem('userId'); } catch (e) {}
  try { localStorage.removeItem('userEmail'); } catch (e) {}
}

/**
 * Enforce login on pages that opt-in using data-require-auth="true"
 */
function enforcePageAuth() {
  const requiresAuth = document.body && document.body.dataset.requireAuth === 'true';
  if (!requiresAuth) return true;
  const inPages = (window.location.pathname || '').includes('/pages/');
  const loginPath = inPages ? 'login.html' : 'pages/login.html';

  const auth = checkAuth();
  if (!auth.isLoggedIn) {
    setPostLoginRedirect(window.location.href);
    window.location.href = loginPath;
    return false;
  }

  return true;
}

document.addEventListener('DOMContentLoaded', () => {
  enforcePageAuth();
});

/* ========================================
   ENHANCED API UTILITIES
   ======================================== */

/**
 * Make API call with enhanced error handling
 */
async function apiCall(url, options = {}) {
  const {
    method = 'GET',
    body = null,
    headers = {},
    showLoader = true,
    timeout = 10000
  } = options;

  try {
    // Create request with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const requestOptions = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      },
      credentials: 'include',
      cache: 'no-store',
      signal: controller.signal
    };

    if (body) {
      requestOptions.body = JSON.stringify(body);
    }

    const response = await fetch(url, requestOptions);
    clearTimeout(timeoutId);

    // Handle different status codes
    if (response.status === 401) {
      // Unauthorized - redirect to login
      clearAuthSession();
      showToast('Session expired. Please log in again.', 'error');
      setTimeout(() => {
        const inPages = (window.location.pathname || '').includes('/pages/');
        window.location.href = inPages ? 'login.html' : 'pages/login.html';
      }, 1500);
      throw new Error('Unauthorized');
    }

    if (response.status === 403) {
      showToast('Access denied. You do not have permission to perform this action.', 'error');
      throw new Error('Forbidden');
    }

    if (response.status === 404) {
      showToast('The requested resource was not found.', 'error');
      throw new Error('Not Found');
    }

    if (response.status === 500) {
      showToast('Server error. Please try again later.', 'error');
      throw new Error('Server Error');
    }

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    if (error.name === 'AbortError') {
      showToast('Request timeout. Please check your connection and try again.', 'error');
    } else if (error instanceof TypeError) {
      showToast('Network error. Please check your internet connection.', 'error');
    }
    throw error;
  }
}

/**
 * Get API response with error details
 */
function getErrorMessage(error) {
  if (error.response) {
    // Backend returned an error response
    return error.response.data?.message || error.response.data?.error || 'An error occurred';
  } else if (error.request) {
    // Request made but no response received
    return 'No response from server. Please check your connection.';
  } else {
    // Error in request setup
    return error.message || 'An unexpected error occurred';
  }
}

/**
 * Show error notification with details
 */
function showErrorNotification(title, message, error = null) {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-message';
  errorDiv.innerHTML = `
    <i class="fas fa-exclamation-circle"></i>
    <div>
      <strong>${title}</strong>
      <p>${message}</p>
      ${error ? `<small>${error}</small>` : ''}
    </div>
    <button class="error-close" onclick="this.parentElement.remove();">
      <i class="fas fa-times"></i>
    </button>
  `;
  
  const container = document.querySelector('[role="alert"], body');
  if (container) {
    container.insertBefore(errorDiv, container.firstChild);
    
    // Auto-remove after 5 seconds if not closed
    setTimeout(() => {
      if (errorDiv.parentElement) {
        errorDiv.remove();
      }
    }, 5000);
  }
}

/**
 * Create request body with common fields
 */
function createRequestBody(data = {}) {
  return {
    ...data,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent
  };
}

function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') return;
    searchParams.set(key, String(value));
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

function runWhenBrowserIsIdle(callback) {
  if (typeof callback !== 'function') return;

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => callback(), { timeout: 700 });
    return;
  }

  window.setTimeout(callback, 0);
}

function scheduleRenderWork(callback) {
  if (typeof callback !== 'function') return;

  runWhenBrowserIsIdle(() => {
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => callback());
      return;
    }
    callback();
  });
}

function readLocalCache(cacheKey, maxAgeMs = 0) {
  if (!cacheKey) return null;

  try {
    const raw = localStorage.getItem(cacheKey);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    if (maxAgeMs > 0) {
      const ageMs = Date.now() - Number(parsed.savedAt || 0);
      if (!Number.isFinite(ageMs) || ageMs > maxAgeMs) {
        localStorage.removeItem(cacheKey);
        return null;
      }
    }

    return parsed.data ?? null;
  } catch (error) {
    localStorage.removeItem(cacheKey);
    return null;
  }
}

function writeLocalCache(cacheKey, data) {
  if (!cacheKey) return;

  try {
    localStorage.setItem(cacheKey, JSON.stringify({
      savedAt: Date.now(),
      data
    }));
  } catch (error) {
    // Ignore storage quota issues and continue without cache.
  }
}

async function fetchWithLocalCache(cacheKey, ttlMs, fetcher, options = {}) {
  const { forceRefresh = false } = options;
  if (!forceRefresh) {
    const cachedValue = readLocalCache(cacheKey, ttlMs);
    if (cachedValue !== null) {
      return { fromCache: true, data: cachedValue };
    }
  }

  const freshData = await fetcher();
  if (freshData !== null && freshData !== undefined) {
    writeLocalCache(cacheKey, freshData);
  }
  return { fromCache: false, data: freshData };
}

function upsertMetaTag(attribute, key, content) {
  if (!attribute || !key || !content) return;

  let meta = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, key);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

function setDynamicMeta({
  title,
  description,
  keywords,
  robots,
  canonicalPath,
  ogType = 'website'
} = {}) {
  if (title) {
    document.title = title;
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('name', 'twitter:title', title);
  }

  if (description) {
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('name', 'twitter:description', description);
  }

  if (keywords) {
    upsertMetaTag('name', 'keywords', keywords);
  }

  if (robots) {
    upsertMetaTag('name', 'robots', robots);
  }

  upsertMetaTag('property', 'og:type', ogType);
  upsertMetaTag('name', 'twitter:card', 'summary_large_image');

  if (canonicalPath) {
    const canonicalHref = new URL(canonicalPath, window.location.origin).toString();
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);
    upsertMetaTag('property', 'og:url', canonicalHref);
  }
}

function optimizeMediaLoading(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;

  runWhenBrowserIsIdle(() => {
    root.querySelectorAll('img').forEach((img, index) => {
      if (!img.hasAttribute('loading')) {
        img.setAttribute('loading', index === 0 ? 'eager' : 'lazy');
      }
      if (!img.hasAttribute('decoding')) {
        img.setAttribute('decoding', 'async');
      }
    });
  });
}


