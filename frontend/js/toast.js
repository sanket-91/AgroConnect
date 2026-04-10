/**
 * Toast Notification System
 * Elegant, animated notifications
 */

function showToast(message, type = 'info', duration = 3000) {
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.style.cssText = `
      position: fixed;
      top: 2rem;
      right: 2rem;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      pointer-events: none;
    `;
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const colors = {
    success: {
      bg: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
      icon: '\u2713',
      color: '#ffffff'
    },
    error: {
      bg: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
      icon: '\u2715',
      color: '#ffffff'
    },
    warning: {
      bg: 'linear-gradient(135deg, #f97316 0%, #fb923c 100%)',
      icon: '!',
      color: '#ffffff'
    },
    info: {
      bg: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
      icon: 'i',
      color: '#ffffff'
    }
  };

  const style = colors[type] || colors.info;

  toast.style.cssText = `
    background: ${style.bg};
    color: ${style.color};
    padding: 1rem 1.5rem;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
    display: flex;
    align-items: center;
    gap: 1rem;
    font-weight: 500;
    font-size: 0.95rem;
    animation: slideInRight 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    pointer-events: auto;
    cursor: pointer;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    min-width: 300px;
    max-width: 400px;
  `;

  toast.innerHTML = `
    <span style="font-size: 1.3rem; font-weight: bold; min-width: 24px; text-align: center;">${style.icon}</span>
    <span style="flex: 1;">${message}</span>
  `;

  toastContainer.appendChild(toast);

  toast.addEventListener('click', () => {
    removeToast(toast);
  });

  setTimeout(() => {
    removeToast(toast);
  }, duration);
}

function removeToast(toast) {
  toast.style.animation = 'slideOutRight 0.3s ease-in';
  setTimeout(() => {
    toast.remove();
  }, 300);
}

window.showToast = showToast;
