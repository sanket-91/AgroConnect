let allProducts = [];
let filteredProducts = [];
let isTableView = false;
let productPageState = {
  page: 0,
  size: 20,
  totalItems: 0,
  totalPages: 0,
  hasNext: false,
  hasPrevious: false,
  query: ''
};

document.addEventListener('DOMContentLoaded', () => {
  if (!requireRole('FARMER')) return;

  const shopName = localStorage.getItem('currentShop') || 'Shop';
  setDynamicMeta({
    title: `${shopName} Products - AgroSeva Connect`,
    description: `Browse paginated agricultural products from ${shopName} on AgroSeva Connect.`,
    canonicalPath: window.location.pathname + window.location.search
  });
  optimizeMediaLoading(document);

  document.getElementById('searchInput')?.addEventListener('input', debounce(() => {
    productPageState.query = (document.getElementById('searchInput')?.value || '').trim();
    loadProductsFromApi({ page: 0 });
  }, 250));

  setupShopDisplay();
  showProductSkeletons();
  loadProductsFromApi({ page: 0 });
});

async function loadProductsFromApi({ page = productPageState.page } = {}) {
  const params = new URLSearchParams(window.location.search);
  const shopId = params.get('shopId');
  const endpoint = `/products${buildQueryString({
    page,
    size: productPageState.size,
    shopId: shopId || '',
    query: productPageState.query,
    sortBy: 'createdAt',
    direction: 'desc'
  })}`;

  const response = await apiRequest(endpoint, { method: 'GET' }, { loadingText: 'Loading products...' });
  if (response?.success && response.data && Array.isArray(response.data.items)) {
    hydrateProductPageState(response.data);
    allProducts = response.data.items.map((product) => ({
      id: product.id,
      name: product.name,
      category: product.category,
      unit: product.unit,
      price: Number(product.price || 0),
      originalPrice: Number(product.originalPrice || product.price || 0),
      status: String(product.priceStatus || 'FAIR').toLowerCase(),
      shopName: product.shop?.name || 'Unknown shop'
    }));
    filteredProducts = [...allProducts];
    renderProducts(filteredProducts);
    return;
  }

  if (!response || !response.success) {
    showToast(response?.message || 'Unable to load products. Please try again.', 'error');
  }
  allProducts = [];
  filteredProducts = [];
  hydrateProductPageState({ items: [], page, size: productPageState.size, totalItems: 0, totalPages: 0, hasNext: false, hasPrevious: false });
  renderProducts(filteredProducts);
}

function hydrateProductPageState(pageData) {
  productPageState = {
    ...productPageState,
    page: Number(pageData.page || 0),
    size: Number(pageData.size || 20),
    totalItems: Number(pageData.totalItems || 0),
    totalPages: Number(pageData.totalPages || 0),
    hasNext: !!pageData.hasNext,
    hasPrevious: !!pageData.hasPrevious
  };
}

function setupShopDisplay() {
  const shopName = localStorage.getItem('currentShop') || 'Shop';
  const el = document.getElementById('shopNameDisplay');
  if (el) el.textContent = `${shopName} - Products`;
}

function renderProducts(products) {
  const productsGrid = document.getElementById('productsGrid');
  if (!productsGrid) return;

  productsGrid.innerHTML = '';
  if (!products.length) {
    showEmptyStateByKey(productsGrid, 'noProductsFound');
    updateTableView([]);
    renderProductsPagination();
    return;
  }

  const fragment = document.createDocumentFragment();
  products.forEach((product, index) => {
    const card = document.createElement('div');
    card.className = 'product-card stagger-item';
    card.style.setProperty('--card-index', index);

    const statusBadge = product.status === 'fair'
      ? `<span class="price-badge badge-fair pulse"><i class="fas fa-check-circle"></i> Fair Price</span>`
      : `<span class="price-badge badge-overpriced pulse"><i class="fas fa-exclamation-circle"></i> Overpriced</span>`;

    card.innerHTML = `
      <div class="product-image" aria-hidden="true">${getProductIcon(product.category)}</div>
      <div class="product-body">
        <div class="product-category">${product.category}</div>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-unit">Unit: ${product.unit}</div>
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.75rem;">
          <div class="product-price">
            <span class="price-current">\u20B9${product.price}</span>
            ${product.originalPrice > product.price ? `<span class="price-original">\u20B9${product.originalPrice}</span>` : ''}
          </div>
          ${statusBadge}
        </div>
        <div class="product-footer">
          <button class="btn-product btn-add-cart" onclick="addToCart(${product.id}, '${escapeSingleQuotes(product.name)}')">
            <i class="fas fa-shopping-cart"></i> Add
          </button>
          <button class="btn-product btn-info" onclick="viewProductDetails(${product.id})">
            <i class="fas fa-info-circle"></i> Details
          </button>
        </div>
      </div>
    `;
    fragment.appendChild(card);
  });

  scheduleRenderWork(() => {
    productsGrid.appendChild(fragment);
    updateTableView(products);
    renderProductsPagination();
  });
}

function renderProductsPagination() {
  const pagination = document.getElementById('productsPagination');
  if (!pagination) return;

  if (!productPageState.totalItems || productPageState.totalPages <= 1) {
    pagination.innerHTML = '';
    return;
  }

  const start = productPageState.page * productPageState.size + 1;
  const end = Math.min(productPageState.totalItems, start + filteredProducts.length - 1);

  pagination.innerHTML = `
    <div class="products-pagination">
      <p>Showing ${start}-${end} of ${productPageState.totalItems} products</p>
      <div class="products-pagination-actions">
        <button class="products-pagination-btn" type="button" ${productPageState.hasPrevious ? '' : 'disabled'} onclick="changeProductsPage(${Math.max(0, productPageState.page - 1)})">
          Previous
        </button>
        <p>Page ${productPageState.page + 1} of ${productPageState.totalPages}</p>
        <button class="products-pagination-btn" type="button" ${productPageState.hasNext ? '' : 'disabled'} onclick="changeProductsPage(${productPageState.page + 1})">
          Next
        </button>
      </div>
    </div>
  `;
}

async function changeProductsPage(page) {
  showProductSkeletons();
  await loadProductsFromApi({ page });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showProductSkeletons() {
  const productsGrid = document.getElementById('productsGrid');
  const pagination = document.getElementById('productsPagination');
  if (!productsGrid) return;

  productsGrid.innerHTML = Array.from({ length: 6 }, () => `
    <article class="product-card skeleton-card" aria-hidden="true">
      <div class="product-image"></div>
      <div class="product-body">
        <div class="skeleton-line short"></div>
        <div class="skeleton-line medium"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line medium"></div>
        <div class="skeleton-button"></div>
      </div>
    </article>
  `).join('');

  updateTableView([]);
  if (pagination) pagination.innerHTML = '';
}

function getProductIcon(category) {
  const icons = {
    Seeds: '<i class="fas fa-leaf"></i>',
    Fertilizers: '<i class="fas fa-flask"></i>',
    Pesticides: '<i class="fas fa-spray-can"></i>',
    Tools: '<i class="fas fa-tools"></i>'
  };
  return icons[category] || '<i class="fas fa-box"></i>';
}

function updateTableView(products) {
  const tableBody = document.getElementById('tableBody');
  if (!tableBody) return;

  tableBody.innerHTML = '';
  products.forEach((product) => {
    const statusBadge = product.status === 'fair'
      ? '<span class="badge badge-success"><i class="fas fa-check"></i> Fair</span>'
      : '<span class="badge badge-warning"><i class="fas fa-exclamation"></i> High</span>';

    tableBody.innerHTML += `
      <tr>
        <td><strong>${product.name}</strong><br><small>${product.shopName}</small></td>
        <td>${product.category}</td>
        <td>${product.unit}</td>
        <td><strong>\u20B9${product.price}</strong></td>
        <td>${statusBadge}</td>
        <td>
          <button class="btn btn-sm" style="background: #10b981; color: white;" onclick="addToCart(${product.id}, '${escapeSingleQuotes(product.name)}')">
            <i class="fas fa-shopping-cart"></i> Buy
          </button>
        </td>
      </tr>
    `;
  });
}

function searchProducts() {
  productPageState.query = (document.getElementById('searchInput')?.value || '').trim();
  showProductSkeletons();
  loadProductsFromApi({ page: 0 });
}

function toggleTableView() {
  isTableView = !isTableView;
  document.getElementById('productsGrid')?.classList.toggle('hidden', isTableView);
  document.getElementById('productsTable')?.classList.toggle('active', isTableView);
}

function addToCart(productId, productName) {
  if (!isAuthenticated()) {
    showToast('Please login to add products.', 'error');
    setTimeout(() => {
      window.location.href = getLoginPagePath();
    }, 900);
    return;
  }

  const product = allProducts.find((p) => p.id === productId);
  if (!product) return;

  const payload = {
    productId,
    quantity: 1,
    unitPrice: product.price
  };

  const button = event.target.closest('.btn-add-cart, .btn');
  if (button) button.disabled = true;

  apiRequest('/cart/items', {
    method: 'POST',
    body: JSON.stringify(payload)
  }).then((response) => {
    if (response.success) {
      showToast(`${productName} added to cart!`, 'success');
    } else {
      showToast(response.message || 'Failed to add item to cart.', 'error');
    }
  }).catch(() => {
    showToast('Error adding item to cart.', 'error');
  }).finally(() => {
    if (button) button.disabled = false;
  });
}

function viewProductDetails(productId) {
  const product = allProducts.find((p) => p.id === productId);
  if (!product) return;

  alert(
    `Product: ${product.name}\n` +
    `Price: \u20B9${product.price}/${product.unit}\n` +
    `Category: ${product.category}\n` +
    `Status: ${product.status}`
  );
}

function escapeSingleQuotes(value) {
  return String(value || '').replace(/'/g, "\\'");
}
