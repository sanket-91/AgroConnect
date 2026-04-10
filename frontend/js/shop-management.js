// Shop Management Logic

let shops = [];
let currentShopId = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!requireRole('SHOPKEEPER')) return;
  setupShopManagement();
});

function setupShopManagement() {
  setupEventListeners();
  loadUserShops();
}

function setupEventListeners() {
  const addShopBtn = document.getElementById('addShopBtn');
  if (addShopBtn) addShopBtn.addEventListener('click', openAddShopModal);
}

async function loadUserShops() {
  const shopsContainer = document.getElementById('shopsContainer');
  if (shopsContainer) showLoadingState(shopsContainer, 'Loading your shops...');

  const userId = String(sessionStorage.getItem('userId') || localStorage.getItem('userId') || '');
  if (!userId) {
    showToast('Session expired. Please login again.', 'error');
    shops = [];
    displayShops();
    return;
  }

  const response = await apiRequest(`/shops?ownerId=${encodeURIComponent(userId)}`, { method: 'GET' });
  if (!response || !response.success) {
    showToast(response?.message || 'Unable to load shops.', 'error');
    shops = [];
    displayShops();
    return;
  }

  shops = response.data || [];
  displayShops();
}

function displayShops() {
  const shopsContainer = document.getElementById('shopsContainer');
  if (!shopsContainer) return;

  if (!shops.length) {
    showEmptyStateByKey(shopsContainer, 'noShops');
    return;
  }

  shopsContainer.innerHTML = shops.map((shop) => `
    <div class="shop-card">
      <h3>${shop.name || 'Unnamed Shop'}</h3>
      <div class="shop-info">
        <div><i class="fas fa-map-marker-alt"></i> ${shop.location || '-'}</div>
        <div><i class="fas fa-phone"></i> ${shop.phone || '-'}</div>
      </div>
      <p class="shop-description">${shop.description || 'No description provided'}</p>
      <div class="shop-actions">
        <button onclick="editShop(${shop.id})" class="btn-icon btn-edit"><i class="fas fa-edit"></i> Edit</button>
        <button onclick="deleteShop(${shop.id})" class="btn-icon btn-delete"><i class="fas fa-trash"></i> Delete</button>
      </div>
    </div>
  `).join('');
}

function openAddShopModal() {
  const modal = document.getElementById('shopModal');
  if (!modal) {
    createShopModal();
    return;
  }

  currentShopId = null;
  document.getElementById('shopForm')?.reset();
  document.getElementById('modalTitle').textContent = 'Add New Shop';
  modal.style.display = 'block';
}

function closeModal() {
  const modal = document.getElementById('shopModal');
  if (modal) modal.style.display = 'none';
}

function createShopModal() {
  const modal = document.createElement('div');
  modal.id = 'shopModal';
  modal.style.cssText = `
    display: none;
    position: fixed;
    z-index: 1000;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.4);
  `;

  modal.innerHTML = `
    <div style="background: white; margin: 5% auto; padding: 2rem; border-radius: 12px; width: 90%; max-width: 500px; box-shadow: 0 4px 20px rgba(0,0,0,0.2);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
        <h2 id="modalTitle" style="color: #1f2937; margin: 0;">Add New Shop</h2>
        <button class="close" onclick="closeModal()" style="font-size: 1.5rem; border: none; background: none; cursor: pointer; color: #6b7280;">x</button>
      </div>
      <form id="shopForm">
        <div style="margin-bottom: 1rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: #1f2937;">Shop Name *</label>
          <input type="text" id="shopName" required style="width: 100%; padding: 0.75rem; border: 2px solid #e5e7eb; border-radius: 8px;">
        </div>
        <div style="margin-bottom: 1rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: #1f2937;">Location *</label>
          <input type="text" id="shopLocation" required style="width: 100%; padding: 0.75rem; border: 2px solid #e5e7eb; border-radius: 8px;">
        </div>
        <div style="margin-bottom: 1rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: #1f2937;">Phone *</label>
          <input type="tel" id="shopPhone" required style="width: 100%; padding: 0.75rem; border: 2px solid #e5e7eb; border-radius: 8px;">
        </div>
        <div style="margin-bottom: 1.5rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: #1f2937;">Description</label>
          <textarea id="shopDescription" rows="3" style="width: 100%; padding: 0.75rem; border: 2px solid #e5e7eb; border-radius: 8px; font-family: inherit;"></textarea>
        </div>
        <div style="display: flex; gap: 1rem; justify-content: flex-end;">
          <button type="button" onclick="closeModal()" style="padding: 0.75rem 1.5rem; border: 2px solid #e5e7eb; background: white; color: #6b7280; border-radius: 8px; cursor: pointer;">Cancel</button>
          <button type="submit" style="padding: 0.75rem 1.5rem; background: #10b981; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">Save</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.getElementById('shopForm').addEventListener('submit', handleAddShop);
  modal.style.display = 'block';
}

async function handleAddShop(event) {
  event.preventDefault();
  const form = document.getElementById('shopForm');
  const submitBtn = document.querySelector('#shopForm button[type="submit"]');
  if (submitBtn?.disabled) return;

  const payload = {
    name: document.getElementById('shopName').value.trim(),
    location: document.getElementById('shopLocation').value.trim(),
    phone: document.getElementById('shopPhone').value.trim(),
    description: document.getElementById('shopDescription').value.trim(),
    owner: {
      id: Number(sessionStorage.getItem('userId') || localStorage.getItem('userId'))
    }
  };

  if (!payload.owner.id) {
    showToast('Session expired. Please login again.', 'error');
    setTimeout(() => {
      window.location.href = getLoginPagePath();
    }, 900);
    return;
  }

  if (!payload.name || !payload.location || !payload.phone) {
    showToast('Please fill all required fields.', 'error');
    return;
  }

  const endpoint = currentShopId ? `/shops/${currentShopId}` : '/shops';
  const method = currentShopId ? 'PUT' : 'POST';

  if (submitBtn) setButtonLoading(submitBtn, true);
  try {
    const response = await apiRequest(endpoint, {
      method,
      body: JSON.stringify(payload)
    }, {
      loadingElement: form,
      loadingText: currentShopId ? 'Updating shop...' : 'Creating shop...'
    });

    if (!response.success) {
      showToast(response.message || 'Could not save shop.', 'error');
      return;
    }

    showToast(currentShopId ? 'Shop updated successfully.' : 'Shop created successfully.', 'success');
    closeModal();
    loadUserShops();
  } finally {
    if (submitBtn) setButtonLoading(submitBtn, false);
  }
}

function editShop(shopId) {
  const shop = shops.find((s) => s.id === shopId);
  if (!shop) return;
  if (!document.getElementById('shopModal')) createShopModal();

  currentShopId = shopId;
  document.getElementById('modalTitle').textContent = 'Edit Shop';
  document.getElementById('shopName').value = shop.name || '';
  document.getElementById('shopLocation').value = shop.location || '';
  document.getElementById('shopPhone').value = shop.phone || '';
  document.getElementById('shopDescription').value = shop.description || '';
  document.getElementById('shopModal').style.display = 'block';
}

async function deleteShop(shopId) {
  if (!confirm('Delete this shop?')) return;

  const response = await apiRequest(`/shops/${shopId}`, { method: 'DELETE' });
  if (!response.success) {
    showToast(response.message || 'Could not delete shop.', 'error');
    return;
  }

  showToast('Shop deleted successfully.', 'success');
  loadUserShops();
}
