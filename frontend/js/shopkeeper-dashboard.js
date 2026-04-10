let shopkeeperShops = [];
let shopkeeperProducts = [];
let editingShopId = null;
let editingProductId = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!requireRole('SHOPKEEPER')) return;

  bindLogoutTrigger(document.getElementById('logoutBtn'));
  bindDashboardEvents();
  await loadDashboard();
});

function bindDashboardEvents() {
  document.getElementById('addShopBtn').addEventListener('click', () => openShopModal());
  document.getElementById('addProductBtn').addEventListener('click', () => openProductModal());
  document.getElementById('shopForm').addEventListener('submit', submitShopForm);
  document.getElementById('productForm').addEventListener('submit', submitProductForm);

  document.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => closeModal(button.dataset.close));
  });

  document.getElementById('shopDistrict').addEventListener('change', handleShopDistrictChange);
  document.getElementById('shopTaluka').addEventListener('change', handleShopTalukaChange);
}

async function loadDashboard() {
  const user = getUserInfo();
  document.getElementById('dashboardTitle').textContent = `Welcome, ${user.name || 'Shopkeeper'}`;
  document.getElementById('dashboardSubtitle').textContent = user.email || 'Manage your shops and products from one place.';

  const userId = Number(user.id);
  const [shopsResponse, productsResponse] = await Promise.all([
    apiRequest(`/shops?ownerId=${encodeURIComponent(userId)}`, { method: 'GET' }),
    apiRequest(`/products?shopkeeperId=${encodeURIComponent(userId)}`, { method: 'GET' })
  ]);

  shopkeeperShops = shopsResponse?.success && Array.isArray(shopsResponse.data) ? shopsResponse.data : [];
  shopkeeperProducts = productsResponse?.success && Array.isArray(productsResponse.data) ? productsResponse.data : [];

  renderStats();
  renderShopsTable();
  renderProductsTable();
}

function renderStats() {
  const activeShops = shopkeeperShops.filter((shop) => shop.active !== false).length;
  const inStock = shopkeeperProducts.filter((product) => Number(product.quantity || 0) > 0).length;
  const inventoryValue = shopkeeperProducts.reduce((sum, product) => {
    return sum + (Number(product.price || 0) * Number(product.quantity || 0));
  }, 0);
  const avgRating = shopkeeperShops.length
    ? shopkeeperShops.reduce((sum, shop) => sum + Number(shop.rating || 0), 0) / shopkeeperShops.length
    : 0;

  document.getElementById('shopsCount').textContent = String(shopkeeperShops.length);
  document.getElementById('activeShopsMeta').textContent = `${activeShops} active`;
  document.getElementById('productsCount').textContent = String(shopkeeperProducts.length);
  document.getElementById('stockMeta').textContent = `${inStock} in stock`;
  document.getElementById('inventoryValue').textContent = `Rs ${Math.round(inventoryValue).toLocaleString('en-IN')}`;
  document.getElementById('averageRating').textContent = avgRating.toFixed(1);
}

function renderShopsTable() {
  const wrap = document.getElementById('shopsTableWrap');
  if (!shopkeeperShops.length) {
    showEmptyState(wrap, 'fa-store', 'No shops yet', 'Add your first shop to start listing products.');
    return;
  }

  wrap.innerHTML = `
    <table class="data-table">
      <thead>
        <tr>
          <th>Shop</th>
          <th>Area</th>
          <th>Contact</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${shopkeeperShops.map((shop) => `
          <tr>
            <td>
              <strong>${escapeHtml(shop.name || '-')}</strong>
              <div>${escapeHtml(shop.category || 'General')}</div>
            </td>
            <td>${escapeHtml([shop.village, shop.taluka, shop.district].filter(Boolean).join(', '))}</td>
            <td>
              <div>${escapeHtml(shop.phone || '-')}</div>
              <div>${escapeHtml(shop.email || '-')}</div>
            </td>
            <td>
              <span class="badge ${shop.active === false ? 'inactive' : ''}">
                ${shop.active === false ? 'Inactive' : 'Active'}
              </span>
            </td>
            <td>
              <div class="table-actions">
                <button class="mini-btn edit" onclick="editShop(${shop.id})">Edit</button>
                <button class="mini-btn delete" onclick="removeShop(${shop.id})">Delete</button>
              </div>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function renderProductsTable() {
  const wrap = document.getElementById('productsTableWrap');
  if (!shopkeeperProducts.length) {
    showEmptyState(wrap, 'fa-box', 'No products yet', 'Add products to your shops and they will appear here.');
    return;
  }

  wrap.innerHTML = `
    <table class="data-table">
      <thead>
        <tr>
          <th>Product</th>
          <th>Shop</th>
          <th>Price</th>
          <th>Quantity</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${shopkeeperProducts.map((product) => `
          <tr>
            <td>
              <strong>${escapeHtml(product.name || '-')}</strong>
              <div>${escapeHtml(product.category || '-')}</div>
            </td>
            <td>${escapeHtml(product.shop?.name || '-')}</td>
            <td>Rs ${Number(product.price || 0).toLocaleString('en-IN')} / ${escapeHtml(product.unit || '')}</td>
            <td>${Number(product.quantity || 0)}</td>
            <td>
              <div class="table-actions">
                <button class="mini-btn edit" onclick="editProduct(${product.id})">Edit</button>
                <button class="mini-btn delete" onclick="removeProduct(${product.id})">Delete</button>
              </div>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

async function openShopModal(shopId = null) {
  editingShopId = shopId;
  document.getElementById('shopForm').reset();
  document.getElementById('shopModalTitle').textContent = shopId ? 'Edit Shop' : 'Add Shop';

  await populateDistricts('shopDistrict');
  resetSelect('shopTaluka', 'Select taluka');
  resetSelect('shopVillage', 'Select village');

  if (shopId) {
    const shop = shopkeeperShops.find((item) => item.id === shopId);
    if (!shop) return;

    document.getElementById('shopName').value = shop.name || '';
    document.getElementById('shopCategory').value = shop.category || '';
    document.getElementById('shopPhone').value = shop.phone || '';
    document.getElementById('shopEmail').value = shop.email || '';
    document.getElementById('shopLocation').value = shop.location || '';
    document.getElementById('shopAddress').value = shop.address || '';
    document.getElementById('shopDescription').value = shop.description || '';
    document.getElementById('shopDistrict').value = shop.district || '';
    await populateTalukas(shop.district, 'shopTaluka');
    document.getElementById('shopTaluka').value = shop.taluka || '';
    await populateVillages(shop.district, shop.taluka, 'shopVillage');
    document.getElementById('shopVillage').value = shop.village || '';
  }

  openModal('shopModal');
}

async function submitShopForm(event) {
  event.preventDefault();
  const submitBtn = document.getElementById('shopSubmitBtn');
  const payload = {
    name: document.getElementById('shopName').value.trim(),
    category: document.getElementById('shopCategory').value.trim(),
    phone: document.getElementById('shopPhone').value.trim(),
    email: document.getElementById('shopEmail').value.trim(),
    location: document.getElementById('shopLocation').value.trim(),
    address: document.getElementById('shopAddress').value.trim(),
    district: document.getElementById('shopDistrict').value.trim(),
    taluka: document.getElementById('shopTaluka').value.trim(),
    village: document.getElementById('shopVillage').value.trim(),
    description: document.getElementById('shopDescription').value.trim(),
    active: true
  };

  if (!payload.name || !payload.phone || !payload.location || !payload.district) {
    showToast('Please fill the required shop fields.', 'error');
    return;
  }

  setButtonLoading(submitBtn, true);
  try {
    const response = await apiRequest(editingShopId ? `/shops/${editingShopId}` : '/shops', {
      method: editingShopId ? 'PUT' : 'POST',
      body: JSON.stringify(payload)
    });

    if (!response?.success) {
      showToast(response?.message || 'Unable to save shop.', 'error');
      return;
    }

    closeModal('shopModal');
    showToast(editingShopId ? 'Shop updated.' : 'Shop created.', 'success');
    await loadDashboard();
  } finally {
    setButtonLoading(submitBtn, false);
  }
}

async function removeShop(shopId) {
  if (!window.confirm('Delete this shop? This action cannot be undone.')) return;
  const response = await apiRequest(`/shops/${shopId}`, { method: 'DELETE' });
  if (!response?.success) {
    showToast(response?.message || 'Unable to delete shop.', 'error');
    return;
  }
  showToast('Shop deleted.', 'success');
  await loadDashboard();
}

async function openProductModal(productId = null) {
  editingProductId = productId;
  document.getElementById('productForm').reset();
  document.getElementById('productModalTitle').textContent = productId ? 'Edit Product' : 'Add Product';
  populateShopOptions();

  if (productId) {
    const product = shopkeeperProducts.find((item) => item.id === productId);
    if (!product) return;
    document.getElementById('productShop').value = product.shop?.id || '';
    document.getElementById('productName').value = product.name || '';
    document.getElementById('productCategory').value = product.category || '';
    document.getElementById('productUnit').value = product.unit || '';
    document.getElementById('productPrice').value = Number(product.price || 0);
    document.getElementById('productQuantity').value = Number(product.quantity || 0);
    document.getElementById('productDescription').value = product.description || '';
  }

  openModal('productModal');
}

async function submitProductForm(event) {
  event.preventDefault();
  const submitBtn = document.getElementById('productSubmitBtn');
  const payload = {
    shop: { id: Number(document.getElementById('productShop').value) },
    name: document.getElementById('productName').value.trim(),
    category: document.getElementById('productCategory').value.trim(),
    unit: document.getElementById('productUnit').value.trim(),
    price: Number(document.getElementById('productPrice').value),
    quantity: Number(document.getElementById('productQuantity').value),
    description: document.getElementById('productDescription').value.trim(),
    active: true
  };

  if (!payload.shop.id || !payload.name || !payload.category || !payload.unit) {
    showToast('Please fill the required product fields.', 'error');
    return;
  }

  setButtonLoading(submitBtn, true);
  try {
    const response = await apiRequest(editingProductId ? `/products/${editingProductId}` : '/products', {
      method: editingProductId ? 'PUT' : 'POST',
      body: JSON.stringify(payload)
    });

    if (!response?.success) {
      showToast(response?.message || 'Unable to save product.', 'error');
      return;
    }

    closeModal('productModal');
    showToast(editingProductId ? 'Product updated.' : 'Product created.', 'success');
    await loadDashboard();
  } finally {
    setButtonLoading(submitBtn, false);
  }
}

async function removeProduct(productId) {
  if (!window.confirm('Delete this product?')) return;
  const response = await apiRequest(`/products/${productId}`, { method: 'DELETE' });
  if (!response?.success) {
    showToast(response?.message || 'Unable to delete product.', 'error');
    return;
  }
  showToast('Product deleted.', 'success');
  await loadDashboard();
}

function populateShopOptions() {
  const select = document.getElementById('productShop');
  select.innerHTML = shopkeeperShops.length
    ? shopkeeperShops.map((shop) => `<option value="${shop.id}">${escapeHtml(shop.name)}</option>`).join('')
    : '<option value="">No shops available</option>';
}

async function populateDistricts(selectId) {
  const select = document.getElementById(selectId);
  const response = await apiRequest('/locations/districts', { method: 'GET' });
  if (!response?.success || !Array.isArray(response.data)) {
    select.innerHTML = '<option value="">Unable to load districts</option>';
    return;
  }

  select.innerHTML = '<option value="">Select district</option>';
  response.data.forEach((district) => {
    const option = document.createElement('option');
    option.value = district;
    option.textContent = district;
    select.appendChild(option);
  });
}

async function populateTalukas(district, selectId) {
  const select = document.getElementById(selectId);
  if (!district) {
    resetSelect(selectId, 'Select taluka');
    return;
  }

  const response = await apiRequest(`/locations/talukas?district=${encodeURIComponent(district)}`, { method: 'GET' });
  if (!response?.success || !Array.isArray(response.data)) {
    resetSelect(selectId, 'Select taluka');
    return;
  }

  select.innerHTML = '<option value="">Select taluka</option>';
  response.data.forEach((taluka) => {
    const option = document.createElement('option');
    option.value = taluka;
    option.textContent = taluka;
    select.appendChild(option);
  });
}

async function populateVillages(district, taluka, selectId) {
  const select = document.getElementById(selectId);
  if (!district || !taluka) {
    resetSelect(selectId, 'Select village');
    return;
  }

  const response = await apiRequest(
    `/locations/villages?district=${encodeURIComponent(district)}&taluka=${encodeURIComponent(taluka)}`,
    { method: 'GET' }
  );
  if (!response?.success || !Array.isArray(response.data)) {
    resetSelect(selectId, 'Select village');
    return;
  }

  select.innerHTML = '<option value="">Select village</option>';
  response.data.forEach((village) => {
    const option = document.createElement('option');
    option.value = village;
    option.textContent = village;
    select.appendChild(option);
  });
}

async function handleShopDistrictChange() {
  const district = document.getElementById('shopDistrict').value;
  await populateTalukas(district, 'shopTaluka');
  resetSelect('shopVillage', 'Select village');
}

async function handleShopTalukaChange() {
  const district = document.getElementById('shopDistrict').value;
  const taluka = document.getElementById('shopTaluka').value;
  await populateVillages(district, taluka, 'shopVillage');
}

function resetSelect(selectId, placeholder) {
  const select = document.getElementById(selectId);
  select.innerHTML = `<option value="">${placeholder}</option>`;
}

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function editShop(shopId) {
  openShopModal(shopId);
}

function editProduct(productId) {
  openProductModal(productId);
}

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}
