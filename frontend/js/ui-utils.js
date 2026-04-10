/**
 * UI Utilities - Empty States, Loading, and Common UI Components
 */

/**
 * Create empty state HTML
 */
function createEmptyState(icon, title, message, actionText = null, actionCallback = null) {
  const emptyDiv = document.createElement('div');
  emptyDiv.className = 'empty-state';
  
  let html = `
    <div class="empty-icon">
      <i class="fas ${icon}"></i>
    </div>
    <h3 class="empty-title">${title}</h3>
    <p class="empty-message">${message}</p>
  `;
  
  if (actionText && actionCallback) {
    html += `
      <button class="empty-action" onclick="javascript:${actionCallback}">
        ${actionText}
      </button>
    `;
  }
  
  emptyDiv.innerHTML = html;
  return emptyDiv;
}

/**
 * Show empty state in a container
 */
function showEmptyState(container, icon, title, message, actionText = null, actionCallback = null) {
  if (!container) return;
  
  container.innerHTML = '';
  const emptyState = createEmptyState(icon, title, message, actionText, actionCallback);
  container.appendChild(emptyState);
}

/**
 * Empty state templates
 */
const EmptyStates = {
  noShops: {
    icon: 'fa-store',
    title: 'No Shops Found',
    message: 'You haven\'t listed any shops yet. Start selling by adding your first shop!',
    action: { text: 'Add Shop', callback: 'openAddShopModal()' }
  },

  noShopsNearby: {
    icon: 'fa-store',
    title: 'No Shops Found',
    message: 'No shops found for your selected area. Try adjusting your location selection or filters.',
    action: null
  },
  
  noProducts: {
    icon: 'fa-box',
    title: 'No Products Yet',
    message: 'Add your first product to start selling agricultural goods.',
    action: null
  },

  noProductsFound: {
    icon: 'fa-box',
    title: 'No Products Found',
    message: 'No products are available for this shop right now. Try another shop or check back later.',
    action: null
  },
  
  noFeedback: {
    icon: 'fa-comments',
    title: 'No Feedback Yet',
    message: 'There are no complaints or feedback at the moment.',
    action: null
  },
  
  noUsers: {
    icon: 'fa-users',
    title: 'No Users',
    message: 'No users match your search criteria.',
    action: null
  },
  
  noOrdersFound: {
    icon: 'fa-shopping-cart',
    title: 'No Orders',
    message: 'No orders have been placed yet.',
    action: null
  },
  
  offline: {
    icon: 'fa-wifi-slash',
    title: 'Connection Lost',
    message: 'Please check your internet connection and try again.',
    action: { text: 'Retry', callback: 'location.reload()' }
  }
};

/**
 * Show empty state by key
 */
function showEmptyStateByKey(container, key) {
  const state = EmptyStates[key];
  if (!state) {
    console.warn('Unknown empty state key:', key);
    return;
  }
  
  if (state.action) {
    showEmptyState(container, state.icon, state.title, state.message, state.action.text, state.action.callback);
  } else {
    showEmptyState(container, state.icon, state.title, state.message);
  }
}

/**
 * Clear and show loading state
 */
function showLoadingState(container, message = 'Loading...') {
  if (!container) return;
  
  container.innerHTML = `
    <div class="empty-state">
      <div class="spinner-large">
        <i class="fas fa-spinner fa-spin"></i>
      </div>
      <p>${message}</p>
    </div>
  `;
}

/**
 * Simple show/hide loading helpers used by api wrappers.
 * showLoading returns a token/flag that hideLoading accepts.
 */
function showLoading(element, message = 'Loading...') {
  if (!element) return null;
  // Preserve original content
  element._originalHTML = element.innerHTML;
  element.innerHTML = `
    <div class="empty-state">
      <div class="spinner-large">
        <i class="fas fa-spinner fa-spin"></i>
      </div>
      <p>${message}</p>
    </div>
  `;
  return true;
}

function hideLoading(element) {
  if (!element) return;
  if (element._originalHTML !== undefined) {
    element.innerHTML = element._originalHTML;
    delete element._originalHTML;
  }
}

/**
 * Paginate array data
 */
function paginateData(data, pageSize = 10) {
  const pages = [];
  for (let i = 0; i < data.length; i += pageSize) {
    pages.push(data.slice(i, i + pageSize));
  }
  return pages;
}

/**
 * Create pagination controls
 */
function createPaginationControls(currentPage, totalPages, onPageChange) {
  const div = document.createElement('div');
  div.className = 'pagination-controls';
  
  let html = '<div style="display: flex; gap: 0.5rem; align-items: center; justify-content: center; margin-top: 2rem;">';
  
  // Previous button
  if (currentPage > 1) {
    html += `<button onclick="javascript:${onPageChange}(${currentPage - 1})" class="btn-page">< Previous</button>`;
  }
  
  // Page info
  html += `<span style="margin: 0 1rem; font-weight: 500;">Page ${currentPage} of ${totalPages}</span>`;
  
  // Next button
  if (currentPage < totalPages) {
    html += `<button onclick="javascript:${onPageChange}(${currentPage + 1})" class="btn-page">Next ></button>`;
  }
  
  html += '</div>';
  div.innerHTML = html;
  
  return div;
}

/**
 * Format data size
 */
function formatDataSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Format date to readable format
 */
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { 
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Format time
 */
function formatTime(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('en-IN', { 
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Highlight search results
 */
function highlightText(text, highlight) {
  if (!highlight) return text;
  
  const regex = new RegExp(`(${highlight})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

/**
 * Add loading spinner to button
 */
function setButtonLoading(button, loading = true) {
  if (!button) return;
  
  if (loading) {
    button.disabled = true;
    button.dataset.originalText = button.innerHTML;
    button.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Loading...`;
  } else {
    button.disabled = false;
    button.innerHTML = button.dataset.originalText || 'Submit';
  }
}

/**
 * Create data table from array
 */
function createDataTable(data, columns, options = {}) {
  const table = document.createElement('table');
  table.className = 'data-table';
  
  // Create header
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  
  columns.forEach(col => {
    const th = document.createElement('th');
    th.textContent = col.label;
    headerRow.appendChild(th);
  });
  
  thead.appendChild(headerRow);
  table.appendChild(thead);
  
  // Create body
  const tbody = document.createElement('tbody');
  
  if (data.length === 0) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = columns.length;
    cell.textContent = 'No data available';
    cell.style.textAlign = 'center';
    cell.style.padding = '2rem';
    cell.style.color = '#666';
    row.appendChild(cell);
    tbody.appendChild(row);
  } else {
    data.forEach(item => {
      const row = document.createElement('tr');
      
      columns.forEach(col => {
        const cell = document.createElement('td');
        const value = col.getValue ? col.getValue(item) : item[col.field];
        cell.innerHTML = value || '-';
        row.appendChild(cell);
      });
      
      tbody.appendChild(row);
    });
  }
  
  table.appendChild(tbody);
  return table;
}

