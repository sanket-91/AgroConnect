const ADMIN_PAGE_SIZE = 20;
const ADMIN_SUMMARY_CACHE_KEY = 'agroseva.admin.summary';
const ADMIN_SUMMARY_CACHE_TTL_MS = 60 * 1000;
const ADMIN_SHOPKEEPER_CACHE_KEY = 'agroseva.admin.shopkeepers';
const ADMIN_SHOPKEEPER_CACHE_TTL_MS = 10 * 60 * 1000;

let adminUsers = [];
let adminShops = [];
let adminProducts = [];
let shopOwnerOptions = [];
let confirmActionHandler = null;

const adminState = {
  summary: null,
  users: createPageState(),
  shops: createPageState(),
  products: createPageState()
};

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireRole('ADMIN')) return;

  setDynamicMeta({
    title: 'Admin Dashboard - AgroSeva Connect',
    description: 'Paginated admin workspace for moderating AgroSeva Connect users, shops, and products with faster dashboard performance.',
    robots: 'noindex, nofollow',
    canonicalPath: window.location.pathname
  });
  optimizeMediaLoading(document);

  bindLogoutTrigger(document.getElementById('logoutBtn'));
  bindDashboardEvents();
  showDashboardSkeletons();
  await loadAdminDashboard();
  refreshLucideIcons();
});

function createPageState() {
  return {
    items: [],
    page: 0,
    size: ADMIN_PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
    query: '',
    loading: false,
    requestId: 0
  };
}

function bindDashboardEvents() {
  document.getElementById('refreshDashboardBtn')?.addEventListener('click', () => {
    loadAdminDashboard(true);
  });

  document.getElementById('openAddShopBtn')?.addEventListener('click', () => {
    openAddShopModal();
  });

  document.getElementById('sectionAddShopBtn')?.addEventListener('click', () => {
    openAddShopModal();
  });

  const handleUserSearch = debounce(() => {
    adminState.users.query = (document.getElementById('userSearchInput')?.value || '').trim();
    loadUsersPage({ page: 0 });
  }, 250);

  const handleShopSearch = debounce(() => {
    adminState.shops.query = (document.getElementById('shopSearchInput')?.value || '').trim();
    loadShopsPage({ page: 0 });
  }, 250);

  const handleProductSearch = debounce(() => {
    adminState.products.query = (document.getElementById('productSearchInput')?.value || '').trim();
    loadProductsPage({ page: 0 });
  }, 250);

  document.getElementById('userSearchInput')?.addEventListener('input', handleUserSearch);
  document.getElementById('shopSearchInput')?.addEventListener('input', handleShopSearch);
  document.getElementById('productSearchInput')?.addEventListener('input', handleProductSearch);

  document.getElementById('shopForm')?.addEventListener('submit', handleShopSubmit);
  document.getElementById('shopOwnerId')?.addEventListener('change', syncOwnerDefaults);
  document.getElementById('confirmActionBtn')?.addEventListener('click', async () => {
    if (typeof confirmActionHandler !== 'function') return;
    const handler = confirmActionHandler;
    confirmActionHandler = null;
    closeModal('confirmModal');
    await handler();
  });

  document.querySelectorAll('[data-close-modal]').forEach((button) => {
    button.addEventListener('click', () => closeModal(button.getAttribute('data-close-modal')));
  });

  document.querySelectorAll('.modal-shell').forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        closeModal(modal.id);
      }
    });
  });
}

async function loadAdminDashboard(forceRefresh = false) {
  await Promise.all([
    loadSummary(forceRefresh),
    loadUsersPage({ page: forceRefresh ? 0 : adminState.users.page }),
    loadShopsPage({ page: forceRefresh ? 0 : adminState.shops.page }),
    loadProductsPage({ page: forceRefresh ? 0 : adminState.products.page })
  ]);

  if (forceRefresh) {
    showToast('Dashboard refreshed successfully.', 'success');
  }
}

async function loadSummary(forceRefresh = false) {
  try {
    const result = await fetchWithLocalCache(
      ADMIN_SUMMARY_CACHE_KEY,
      ADMIN_SUMMARY_CACHE_TTL_MS,
      async () => {
        const response = await apiRequest('/reports/summary', { method: 'GET' });
        return response?.success ? response.data : null;
      },
      { forceRefresh }
    );

    adminState.summary = result.data || null;
    renderStats(adminState.summary);
  } catch (error) {
    renderStats(null);
  }
}

async function loadUsersPage({ page = adminState.users.page } = {}) {
  const state = adminState.users;
  const wrap = document.getElementById('usersWrap');
  if (!wrap) return;

  state.page = Math.max(0, Number(page) || 0);
  state.loading = true;
  renderUsersSkeleton();

  const requestId = ++state.requestId;
  const endpoint = `/auth${buildQueryString({
    page: state.page,
    size: state.size,
    query: state.query,
    sortBy: 'createdAt',
    direction: 'desc'
  })}`;

  const response = await apiRequest(endpoint, { method: 'GET' });
  if (requestId !== state.requestId) return;

  state.loading = false;
  if (!response?.success || !response.data) {
    state.items = [];
    state.totalItems = 0;
    state.totalPages = 0;
    adminUsers = [];
    wrap.innerHTML = buildEmptyStateMarkup('users', 'Unable to load users', response?.message || 'Please retry the user list request.');
    refreshLucideIcons();
    return;
  }

  hydratePageState(state, response.data);
  adminUsers = state.items;
  renderUsers();
}

async function loadShopsPage({ page = adminState.shops.page } = {}) {
  const state = adminState.shops;
  const wrap = document.getElementById('shopsWrap');
  if (!wrap) return;

  state.page = Math.max(0, Number(page) || 0);
  state.loading = true;
  renderShopsSkeleton();

  const requestId = ++state.requestId;
  const endpoint = `/shops${buildQueryString({
    page: state.page,
    size: state.size,
    query: state.query,
    sortBy: 'createdAt',
    direction: 'desc'
  })}`;

  const response = await apiRequest(endpoint, { method: 'GET' });
  if (requestId !== state.requestId) return;

  state.loading = false;
  if (!response?.success || !response.data) {
    state.items = [];
    state.totalItems = 0;
    state.totalPages = 0;
    adminShops = [];
    wrap.innerHTML = buildEmptyStateMarkup('store', 'Unable to load shops', response?.message || 'Please retry the shop list request.');
    refreshLucideIcons();
    return;
  }

  hydratePageState(state, response.data);
  adminShops = state.items;
  renderShops();
}

async function loadProductsPage({ page = adminState.products.page } = {}) {
  const state = adminState.products;
  const wrap = document.getElementById('productsWrap');
  if (!wrap) return;

  state.page = Math.max(0, Number(page) || 0);
  state.loading = true;
  renderProductsSkeleton();

  const requestId = ++state.requestId;
  const endpoint = `/products${buildQueryString({
    page: state.page,
    size: state.size,
    query: state.query,
    sortBy: 'createdAt',
    direction: 'desc'
  })}`;

  const response = await apiRequest(endpoint, { method: 'GET' });
  if (requestId !== state.requestId) return;

  state.loading = false;
  if (!response?.success || !response.data) {
    state.items = [];
    state.totalItems = 0;
    state.totalPages = 0;
    adminProducts = [];
    wrap.innerHTML = buildEmptyStateMarkup('boxes', 'Unable to load products', response?.message || 'Please retry the product list request.');
    refreshLucideIcons();
    return;
  }

  hydratePageState(state, response.data);
  adminProducts = state.items;
  renderProducts();
}

function hydratePageState(state, pageData) {
  state.items = Array.isArray(pageData.items) ? pageData.items : [];
  state.page = Number(pageData.page || 0);
  state.size = Number(pageData.size || ADMIN_PAGE_SIZE);
  state.totalItems = Number(pageData.totalItems || 0);
  state.totalPages = Number(pageData.totalPages || 0);
  state.hasNext = !!pageData.hasNext;
  state.hasPrevious = !!pageData.hasPrevious;
}

function renderStats(summary) {
  setText('totalUsers', String(summary?.totalUsers ?? 0));
  setText('farmerCountMeta', `${Number(summary?.farmerUsers ?? 0).toLocaleString('en-IN')} farmers registered`);
  setText('totalShops', String(summary?.totalShops ?? 0));
  setText('verifiedShopsMeta', `${Number(summary?.verifiedShops ?? 0).toLocaleString('en-IN')} verified shops`);
  setText('totalProducts', String(summary?.totalProducts ?? 0));
  setText('productsMeta', `${Number(summary?.totalFeedbacks ?? 0).toLocaleString('en-IN')} feedback reports tracked`);
  setText('activeUsers', String(summary?.activeUsers ?? 0));
  setText('pendingShopsMeta', `${Number(summary?.pendingShops ?? 0).toLocaleString('en-IN')} pending shop approvals`);
}

function renderUsers() {
  const wrap = document.getElementById('usersWrap');
  if (!wrap) return;

  if (!adminUsers.length) {
    wrap.innerHTML = buildEmptyStateMarkup(
      'users',
      'No users found',
      adminState.users.query
        ? 'Try a broader search for users.'
        : 'Registered users will appear here once accounts are created.'
    );
    refreshLucideIcons();
    return;
  }

  const html = `
    <div class="section-status">Showing ${formatRangeLabel(adminState.users)} of ${adminState.users.totalItems.toLocaleString('en-IN')} users</div>
    <div class="table-wrap">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Location</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${adminUsers.map((user) => `
            <tr>
              <td>
                <div class="stacked-cell">
                  <strong>${escapeHtml(user.name || '-')}</strong>
                  <span>${escapeHtml(user.phone || 'No phone')}</span>
                </div>
              </td>
              <td>${escapeHtml(user.email || '-')}</td>
              <td>${roleBadge(user.role)}</td>
              <td>${escapeHtml(formatLocation([user.village, user.taluka, user.district]))}</td>
              <td>${user.active ? badgeMarkup('Active', 'success') : badgeMarkup('Inactive', 'secondary')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    ${buildPaginationMarkup('users', adminState.users, 'users')}
  `;

  scheduleRenderWork(() => {
    wrap.innerHTML = html;
    refreshLucideIcons();
  });
}

function renderShops() {
  const wrap = document.getElementById('shopsWrap');
  if (!wrap) return;

  if (!adminShops.length) {
    wrap.innerHTML = buildEmptyStateMarkup(
      'store',
      'No shops found',
      adminState.shops.query
        ? 'Try a broader shop search or clear the filters.'
        : 'Shops will appear here once they are created.'
    );
    refreshLucideIcons();
    return;
  }

  const html = `
    <div class="section-status">Showing ${formatRangeLabel(adminState.shops)} of ${adminState.shops.totalItems.toLocaleString('en-IN')} shops</div>
    <div class="table-wrap">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Shop Name</th>
            <th>Owner</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${adminShops.map((shop) => `
            <tr>
              <td>
                <div class="stacked-cell">
                  <strong>${escapeHtml(shop.name || '-')}</strong>
                  <span>${escapeHtml(shop.category || formatLocation([shop.village, shop.taluka, shop.district]))}</span>
                </div>
              </td>
              <td>
                <div class="stacked-cell">
                  <strong>${escapeHtml(shop.owner?.name || 'Unknown owner')}</strong>
                  <span>${escapeHtml(shop.owner?.email || formatLocation([shop.district]))}</span>
                </div>
              </td>
              <td>${shop.verified ? badgeMarkup('Verified', 'success') : badgeMarkup('Pending', 'warning')}</td>
              <td>
                <div class="row-actions">
                  <button class="btn ${shop.verified ? 'btn-secondary' : 'btn-primary'}" type="button" onclick="verifyShop(${shop.id}, ${shop.verified ? 'false' : 'true'})">
                    <i data-lucide="${shop.verified ? 'shield-check' : 'badge-check'}"></i>${shop.verified ? 'Mark Pending' : 'Approve'}
                  </button>
                  <button class="btn btn-danger" type="button" onclick="deleteShop(${shop.id})">
                    <i data-lucide="trash-2"></i>Delete
                  </button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    ${buildPaginationMarkup('shops', adminState.shops, 'shops')}
  `;

  scheduleRenderWork(() => {
    wrap.innerHTML = html;
    refreshLucideIcons();
  });
}

function renderProducts() {
  const wrap = document.getElementById('productsWrap');
  if (!wrap) return;

  if (!adminProducts.length) {
    wrap.innerHTML = buildEmptyStateMarkup(
      'boxes',
      'No products found',
      adminState.products.query
        ? 'Try a broader search for products or shops.'
        : 'Products will appear here once shopkeepers add listings.'
    );
    refreshLucideIcons();
    return;
  }

  const html = `
    <div class="section-status">Showing ${formatRangeLabel(adminState.products)} of ${adminState.products.totalItems.toLocaleString('en-IN')} products</div>
    <div class="product-grid">
      ${adminProducts.map((product) => {
        const shopName = product.shop?.name || 'Unknown shop';
        const quantity = Number(product.quantity || 0);
        const stockBadge = quantity > 15
          ? badgeMarkup(`Stock ${quantity}`, 'success')
          : quantity > 0
            ? badgeMarkup(`Low Stock ${quantity}`, 'warning')
            : badgeMarkup('Out of Stock', 'danger');

        return `
          <article class="product-card">
            <div class="product-thumb" aria-hidden="true">${escapeHtml(getProductInitials(product.name))}</div>
            <div>
              <h4>${escapeHtml(product.name || '-')}</h4>
              <p>${escapeHtml(shopName)}</p>
              <div class="product-meta">
                ${badgeMarkup(`Rs ${formatCurrencyValue(product.price)}`, 'success')}
                ${stockBadge}
                ${badgeMarkup(product.category || 'General', 'secondary')}
              </div>
              <div class="button-row">
                <button class="btn btn-danger" type="button" onclick="removeProduct(${product.id})">
                  <i data-lucide="trash-2"></i>Remove Product
                </button>
              </div>
            </div>
          </article>
        `;
      }).join('')}
    </div>
    ${buildPaginationMarkup('products', adminState.products, 'products')}
  `;

  scheduleRenderWork(() => {
    wrap.innerHTML = html;
    refreshLucideIcons();
  });
}

function showDashboardSkeletons() {
  renderUsersSkeleton();
  renderShopsSkeleton();
  renderProductsSkeleton();
}

function renderUsersSkeleton() {
  const wrap = document.getElementById('usersWrap');
  if (!wrap) return;

  wrap.innerHTML = buildTableSkeleton(5, 5);
}

function renderShopsSkeleton() {
  const wrap = document.getElementById('shopsWrap');
  if (!wrap) return;

  wrap.innerHTML = buildTableSkeleton(5, 4);
}

function renderProductsSkeleton() {
  const wrap = document.getElementById('productsWrap');
  if (!wrap) return;

  wrap.innerHTML = `
    <div class="product-grid">
      ${Array.from({ length: 4 }, () => `
        <article class="product-card skeleton-card" aria-hidden="true">
          <div class="product-thumb skeleton-block"></div>
          <div class="skeleton-stack">
            <div class="skeleton-line w-60"></div>
            <div class="skeleton-line w-40"></div>
            <div class="skeleton-line w-80"></div>
            <div class="button-row">
              <div class="skeleton-button"></div>
            </div>
          </div>
        </article>
      `).join('')}
    </div>
  `;
}

function buildTableSkeleton(rowCount, columnCount) {
  const headerCells = Array.from({ length: columnCount }, () => '<th><div class="skeleton-line w-50"></div></th>').join('');
  const rows = Array.from({ length: rowCount }, () => `
    <tr>
      ${Array.from({ length: columnCount }, () => '<td><div class="skeleton-line"></div></td>').join('')}
    </tr>
  `).join('');

  return `
    <div class="table-wrap">
      <table class="admin-table admin-table-skeleton" aria-hidden="true">
        <thead><tr>${headerCells}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function buildPaginationMarkup(section, state, label) {
  if (!state.totalItems || state.totalPages <= 1) return '';

  return `
    <div class="pagination-bar" aria-label="${escapeHtml(label)} pagination">
      <p class="pagination-copy">Page ${state.page + 1} of ${state.totalPages}</p>
      <div class="pagination-actions">
        <button class="btn btn-secondary" type="button" ${state.hasPrevious ? '' : 'disabled'} onclick="changeAdminPage('${section}', ${Math.max(0, state.page - 1)})">
          Previous
        </button>
        <button class="btn btn-secondary" type="button" ${state.hasNext ? '' : 'disabled'} onclick="changeAdminPage('${section}', ${state.page + 1})">
          Next
        </button>
      </div>
    </div>
  `;
}

function formatRangeLabel(state) {
  if (!state.totalItems) return '0-0';
  const start = state.page * state.size + 1;
  const end = Math.min(state.totalItems, start + state.items.length - 1);
  return `${start}-${end}`;
}

async function changeAdminPage(section, nextPage) {
  if (section === 'users') {
    await loadUsersPage({ page: nextPage });
    return;
  }
  if (section === 'shops') {
    await loadShopsPage({ page: nextPage });
    return;
  }
  if (section === 'products') {
    await loadProductsPage({ page: nextPage });
  }
}

async function ensureShopOwnerOptions(forceRefresh = false) {
  const result = await fetchWithLocalCache(
    ADMIN_SHOPKEEPER_CACHE_KEY,
    ADMIN_SHOPKEEPER_CACHE_TTL_MS,
    async () => {
      const response = await apiRequest('/auth?role=SHOPKEEPER', { method: 'GET' });
      return response?.success && Array.isArray(response.data) ? response.data : [];
    },
    { forceRefresh }
  );

  shopOwnerOptions = Array.isArray(result.data) ? result.data : [];
  populateShopOwnerOptions();
}

function populateShopOwnerOptions() {
  const ownerSelect = document.getElementById('shopOwnerId');
  if (!ownerSelect) return;

  ownerSelect.innerHTML = shopOwnerOptions.length
    ? shopOwnerOptions.map((user) => `
        <option value="${user.id}">
          ${escapeHtml(user.name || user.email)}${user.district ? ` - ${escapeHtml(user.district)}` : ''}
        </option>
      `).join('')
    : '<option value="">No shopkeepers available</option>';
}

async function openAddShopModal() {
  await ensureShopOwnerOptions();
  const form = document.getElementById('shopForm');
  if (form) form.reset();

  const firstShopkeeper = shopOwnerOptions[0];
  if (firstShopkeeper) {
    setFieldValue('shopOwnerId', String(firstShopkeeper.id));
    syncOwnerDefaults();
  }

  openModal('shopModal');
}

function syncOwnerDefaults() {
  const ownerId = Number(getFieldValue('shopOwnerId'));
  const owner = shopOwnerOptions.find((user) => user.id === ownerId);
  if (!owner) return;

  setFieldValue('shopDistrict', owner.district || '');
  setFieldValue('shopTaluka', owner.taluka || '');
  setFieldValue('shopVillage', owner.village || '');
  setFieldValue('shopPhone', owner.phone || '');
}

async function handleShopSubmit(event) {
  event.preventDefault();

  const saveButton = document.getElementById('saveShopBtn');
  if (saveButton?.disabled) return;

  const payload = {
    owner: {
      id: Number(getFieldValue('shopOwnerId'))
    },
    name: getFieldValue('shopName').trim(),
    category: getFieldValue('shopCategory').trim(),
    phone: getFieldValue('shopPhone').trim(),
    district: getFieldValue('shopDistrict').trim(),
    taluka: getFieldValue('shopTaluka').trim() || null,
    village: getFieldValue('shopVillage').trim() || null,
    location: getFieldValue('shopLocation').trim(),
    address: getFieldValue('shopAddress').trim(),
    description: getFieldValue('shopDescription').trim()
  };

  if (!payload.owner.id || !payload.name || !payload.phone || !payload.district || !payload.location) {
    showToast('Please complete the required shop fields.', 'error');
    return;
  }

  if (!payload.taluka) {
    payload.village = null;
  }

  if (saveButton) setButtonLoading(saveButton, true);
  try {
    const response = await apiRequest('/shops/manual', {
      method: 'POST',
      body: JSON.stringify(payload)
    }, {
      loadingText: 'Creating shop...'
    });

    if (!response?.success) {
      showToast(response?.message || 'Could not create shop.', 'error');
      return;
    }

    writeLocalCache(ADMIN_SHOPKEEPER_CACHE_KEY, shopOwnerOptions);
    closeModal('shopModal');
    showToast('Shop added successfully.', 'success');
    await Promise.all([
      loadSummary(true),
      loadShopsPage({ page: 0 })
    ]);
  } finally {
    if (saveButton) setButtonLoading(saveButton, false);
  }
}

async function verifyShop(shopId, nextVerifiedState) {
  const shop = adminShops.find((item) => item.id === shopId);
  if (!shop) return;

  openConfirmModal({
    title: nextVerifiedState ? 'Approve Shop' : 'Move Shop To Pending',
    message: nextVerifiedState
      ? `Approve ${shop.name || 'this shop'} and mark it as verified?`
      : `Move ${shop.name || 'this shop'} back to pending review?`,
    confirmLabel: nextVerifiedState ? 'Approve Shop' : 'Mark Pending',
    confirmClass: nextVerifiedState ? 'btn btn-primary' : 'btn btn-warning',
    onConfirm: async () => {
      const response = await apiRequest(`/shops/manual/${shopId}/verify`, {
        method: 'PUT',
        body: JSON.stringify({ verified: !!nextVerifiedState })
      });

      if (!response?.success) {
        showToast(response?.message || 'Unable to update shop status.', 'error');
        return;
      }

      showToast(nextVerifiedState ? 'Shop verified successfully.' : 'Shop moved back to pending.', 'success');
      await Promise.all([
        loadSummary(true),
        loadShopsPage({ page: adminState.shops.page })
      ]);
    }
  });
}

async function deleteShop(shopId) {
  const shop = adminShops.find((item) => item.id === shopId);
  if (!shop) return;

  openConfirmModal({
    title: 'Delete Shop',
    message: `Delete ${shop.name || 'this shop'} permanently? This action cannot be undone.`,
    confirmLabel: 'Delete Shop',
    confirmClass: 'btn btn-danger',
    onConfirm: async () => {
      const response = await apiRequest(`/shops/manual/${shopId}`, { method: 'DELETE' });
      if (!response?.success) {
        showToast(response?.message || 'Unable to delete shop.', 'error');
        return;
      }

      showToast('Shop deleted successfully.', 'success');
      await Promise.all([
        loadSummary(true),
        loadShopsPage({ page: adminState.shops.page }),
        loadProductsPage({ page: adminState.products.page })
      ]);
    }
  });
}

async function removeProduct(productId) {
  const product = adminProducts.find((item) => item.id === productId);
  if (!product) return;

  openConfirmModal({
    title: 'Remove Product',
    message: `Remove ${product.name || 'this product'} from the marketplace?`,
    confirmLabel: 'Remove Product',
    confirmClass: 'btn btn-danger',
    onConfirm: async () => {
      const response = await apiRequest(`/products/${productId}`, { method: 'DELETE' });
      if (!response?.success) {
        showToast(response?.message || 'Unable to remove product.', 'error');
        return;
      }

      showToast('Product removed successfully.', 'success');
      await Promise.all([
        loadSummary(true),
        loadProductsPage({ page: adminState.products.page })
      ]);
    }
  });
}

function openConfirmModal({ title, message, confirmLabel, confirmClass, onConfirm }) {
  setText('confirmTitle', title || 'Confirm Action');
  setText('confirmMessage', message || 'Please confirm this action.');

  const confirmButton = document.getElementById('confirmActionBtn');
  if (confirmButton) {
    confirmButton.textContent = confirmLabel || 'Confirm';
    confirmButton.className = confirmClass || 'btn btn-danger';
  }

  confirmActionHandler = onConfirm;
  openModal('confirmModal');
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  refreshLucideIcons();
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  if (modalId === 'confirmModal') {
    confirmActionHandler = null;
  }
}

function buildEmptyStateMarkup(icon, title, message) {
  return `
    <div class="empty-state">
      <div class="empty-state-icon"><i data-lucide="${escapeHtml(icon)}"></i></div>
      <h4>${escapeHtml(title)}</h4>
      <p>${escapeHtml(message)}</p>
    </div>
  `;
}

function badgeMarkup(label, tone) {
  return `<span class="badge ${escapeHtml(tone || 'secondary')}">${escapeHtml(label)}</span>`;
}

function roleBadge(role) {
  const normalized = normalizeRole(role);
  if (normalized === 'ADMIN') return badgeMarkup('Admin', 'warning');
  if (normalized === 'SHOPKEEPER') return badgeMarkup('Shopkeeper', 'secondary');
  return badgeMarkup('Farmer', 'success');
}

function normalizeRole(role) {
  const normalized = String(role || '').toUpperCase();
  return normalized === 'USER' ? 'FARMER' : normalized;
}

function formatLocation(parts) {
  return parts.filter(Boolean).join(', ') || 'Location unavailable';
}

function formatCurrencyValue(value) {
  return Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

function getProductInitials(name) {
  const words = String(name || 'PR').trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join('') || 'PR';
}

function getFieldValue(fieldId) {
  return document.getElementById(fieldId)?.value || '';
}

function setFieldValue(fieldId, value) {
  const field = document.getElementById(fieldId);
  if (field) field.value = value;
}

function setText(elementId, value) {
  const element = document.getElementById(elementId);
  if (element) element.textContent = value;
}

function refreshLucideIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}
