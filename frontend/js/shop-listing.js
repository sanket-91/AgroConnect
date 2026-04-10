// Shop Listing Page Logic

let allShops = [];
let filteredShops = [];
let currentFilter = 'all';
let currentPageState = {
  page: 0,
  size: 20,
  totalItems: 0,
  totalPages: 0,
  hasNext: false,
  hasPrevious: false
};
let selectedLocation = {
  district: '',
  taluka: '',
  village: ''
};

document.addEventListener('DOMContentLoaded', () => {
  if (!requireRole('FARMER')) return;

  setDynamicMeta({
    title: 'Shop Listings - AgroSeva Connect',
    description: 'Browse trusted agricultural shops in your selected district, taluka, and village with fast paginated results.',
    canonicalPath: window.location.pathname + window.location.search
  });
  optimizeMediaLoading(document);
  syncLocationFromQueryParams();
  selectedLocation = getSelectedLocation();
  initializeShopListingShell();
  setupLocationDisplay();
  showLoadingSkeletons();
  loadShopsFromApi({ page: 0 });
});

function initializeShopListingShell() {
  setupProfileDropdown();
  setupMobileFilterSheet();
  updateActiveFilterButtons(currentFilter);
}

function setupProfileDropdown() {
  const profileButton = document.getElementById('profileDropdownButton');
  const dropdownMenu = document.getElementById('profileDropdownMenu');
  const logoutBtn = document.getElementById('profileLogoutBtn');

  const userInfo = typeof getUserInfo === 'function' ? getUserInfo() : {};
  const userName = String(userInfo?.name || 'User Profile').trim();
  const userEmail = String(userInfo?.email || 'user@email.com').trim();
  const initials = userName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

  const userInitial = document.getElementById('userInitial');
  const userNameDisplay = document.getElementById('userNameDisplay');
  const profileUserName = document.getElementById('profileUserName');
  const profileUserEmail = document.getElementById('profileUserEmail');

  if (userInitial) userInitial.textContent = initials;
  if (userNameDisplay) userNameDisplay.textContent = userName;
  if (profileUserName) profileUserName.textContent = userName;
  if (profileUserEmail) profileUserEmail.textContent = userEmail;

  if (profileButton && dropdownMenu) {
    profileButton.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = !dropdownMenu.classList.contains('hidden');
      dropdownMenu.classList.toggle('hidden', isOpen);
      profileButton.setAttribute('aria-expanded', String(!isOpen));
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('#profileDropdownButton') && !event.target.closest('#profileDropdownMenu')) {
        dropdownMenu.classList.add('hidden');
        profileButton.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (logoutBtn && typeof bindLogoutTrigger === 'function') {
    bindLogoutTrigger(logoutBtn, {
      idleText: '<i class="fas fa-right-from-bracket"></i><span>Logout</span>',
      pendingText: '<i class="fas fa-spinner fa-spin"></i><span>Logging out...</span>'
    });
  }
}

function setupMobileFilterSheet() {
  const toggle = document.getElementById('mobileFilterToggle');
  const closeButton = document.getElementById('mobileFilterClose');
  const backdrop = document.getElementById('mobileFilterBackdrop');

  if (toggle) {
    toggle.addEventListener('click', () => setMobileFilterSheetOpen(true));
  }

  if (closeButton) {
    closeButton.addEventListener('click', () => setMobileFilterSheetOpen(false));
  }

  if (backdrop) {
    backdrop.addEventListener('click', () => setMobileFilterSheetOpen(false));
  }
}

function setMobileFilterSheetOpen(isOpen) {
  const sheet = document.getElementById('mobileFilterSheet');
  const backdrop = document.getElementById('mobileFilterBackdrop');

  if (!sheet || !backdrop) return;

  if (isOpen) {
    backdrop.classList.remove('hidden');
    sheet.classList.remove('translate-y-full', 'pointer-events-none');
    sheet.classList.add('translate-y-0', 'pointer-events-auto');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.classList.add('overflow-hidden');
    return;
  }

  backdrop.classList.add('hidden');
  sheet.classList.remove('translate-y-0', 'pointer-events-auto');
  sheet.classList.add('translate-y-full', 'pointer-events-none');
  sheet.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('overflow-hidden');
}

function syncLocationFromQueryParams() {
  const params = new URLSearchParams(window.location.search || '');
  const district = params.get('district');
  const taluka = params.get('taluka');
  const village = params.get('village');

  if (district) localStorage.setItem('selectedDistrict', district);
  if (taluka) localStorage.setItem('selectedTaluka', taluka);
  if (village) localStorage.setItem('selectedVillage', village);
}

function getSelectedLocation() {
  const params = new URLSearchParams(window.location.search || '');
  return {
    district: (params.get('district') || localStorage.getItem('selectedDistrict') || '').trim(),
    taluka: (params.get('taluka') || localStorage.getItem('selectedTaluka') || '').trim(),
    village: (params.get('village') || localStorage.getItem('selectedVillage') || '').trim()
  };
}

async function loadShopsFromApi({ page = currentPageState.page } = {}) {
  try {
    const endpoint = buildShopsEndpoint(page);
    const response = await apiRequest(endpoint, { method: 'GET' }, { loadingText: 'Loading shops...' });

    if (!response) {
      showErrorState('Unable to connect to server. Please check your internet connection.');
      return;
    }

    if (!response.success) {
      showErrorState(response.message || 'Unable to load shops. Please try again later.');
      showToast(response.message || 'Unable to load shops. Please try again.', 'error');
      return;
    }

    if (!response.data || !Array.isArray(response.data.items)) {
      showErrorState('Invalid data format received from server.');
      return;
    }

    hydrateShopPagination(response.data);

    if (response.data.items.length === 0) {
      renderPagination();
      updateResultsSummary(0, currentFilter);
      showEmptyState();
      return;
    }

    allShops = response.data.items.map(mapShopRecord);
    filteredShops = [...allShops];
    renderShops(filteredShops);
  } catch (error) {
    console.error('[Shop] Error loading shops:', error);
    showErrorState('An unexpected error occurred. Please try again.');
  }
}

function buildShopsEndpoint(page = 0) {
  if (currentFilter === 'price') {
    return buildBestPriceEndpoint(page);
  }

  const params = {
    page,
    size: currentPageState.size,
    district: selectedLocation.district || '',
    taluka: selectedLocation.taluka || '',
    village: selectedLocation.village || '',
    sortBy: currentFilter === 'rating' ? 'rating' : 'createdAt',
    direction: currentFilter === 'rating' ? 'desc' : 'desc'
  };

  if (currentFilter === 'verified') {
    params.verified = true;
  }

  return `/shops${buildQueryString(params)}`;
}

function buildBestPriceEndpoint(page = 0) {
  return `/shops/best-price${buildQueryString({
    page,
    size: currentPageState.size,
    district: selectedLocation.district || '',
    taluka: selectedLocation.taluka || '',
    village: selectedLocation.village || ''
  })}`;
}

function hydrateShopPagination(pageData) {
  currentPageState = {
    page: Number(pageData.page || 0),
    size: Number(pageData.size || 20),
    totalItems: Number(pageData.totalItems || 0),
    totalPages: Number(pageData.totalPages || 0),
    hasNext: !!pageData.hasNext,
    hasPrevious: !!pageData.hasPrevious
  };
}

function mapShopRecord(shop) {
  return {
    id: shop.id,
    name: shop.name || 'Unknown Shop',
    location: shop.location || 'Location not available',
    phone: shop.phone || 'N/A',
    verified: !!shop.verified,
    rating: Number(shop.rating || 0),
    reviews: Number(shop.reviewCount || 0),
    description: shop.description || 'No description available',
    district: shop.district || '',
    taluka: shop.taluka || '',
    village: shop.village || '',
    category: shop.category || '',
    address: shop.address || ''
  };
}

function setupLocationDisplay() {
  const { district: districtValue, taluka: talukaValue, village: villageValue } = selectedLocation;
  const district = document.getElementById('districtName');
  const taluka = document.getElementById('talukaName');
  const village = document.getElementById('villageName');
  const title = document.getElementById('selectedAreaTitle');
  const description = document.getElementById('selectedAreaDescription');
  const subtitle = document.getElementById('shopsSubtitle');

  const selectedParts = [villageValue, talukaValue, districtValue].filter(Boolean);
  const areaLabel = selectedParts.length > 0 ? selectedParts.join(', ') : 'your selected area';

  if (district) district.textContent = districtValue || 'District';
  if (taluka) taluka.textContent = talukaValue || 'Taluka';
  if (village) village.textContent = villageValue || 'Village';

  if (title) {
    title.textContent = selectedParts.length > 0
      ? `Available agri shops near ${areaLabel}`
      : 'Choose an area to browse shops';
  }

  if (description) {
    description.textContent = selectedParts.length > 0
      ? `Discover shops serving ${areaLabel}. Compare verified stores, check ratings, and move quickly from browsing to product discovery.`
      : 'Your selected district, taluka, and village will appear here so the results feel clearly tied to the location you chose.';
  }

  if (subtitle) {
    subtitle.textContent = selectedParts.length > 0
      ? `Browsing shops for ${areaLabel}. Use the quick filters below to surface trusted, top-rated, or best-price options.`
      : 'Explore verified agri shops, compare ratings, and quickly browse stores for your selected area.';
  }
}

function renderShops(shops) {
  const shopsGrid = document.getElementById('shopsGrid');
  if (!shopsGrid) return;

  shopsGrid.innerHTML = '';

  if (!shops || shops.length === 0) {
    updateResultsSummary(0, currentFilter);
    showEmptyState();
    return;
  }

  updateResultsSummary(currentPageState.totalItems || shops.length, currentFilter);

  shops.forEach((shop) => {
    const categoryLabel = shop.category || 'Seeds';
    const addressLine = [shop.address, shop.location].filter(Boolean).join(' | ') || 'Address not available';
    const regionLine = [shop.village, shop.taluka, shop.district].filter(Boolean).join(', ') || 'Area details not available';
    const reviewCount = Number.isFinite(shop.reviews) && shop.reviews > 0 ? shop.reviews : 18;
    const ratingValue = Number.isFinite(shop.rating) && shop.rating > 0 ? shop.rating : 3.8;
    const card = document.createElement('article');

    card.className = 'shop-listing-card';
    card.innerHTML = `
      <div class="shop-card-top">
        <div class="shop-card-heading">
          <div class="shop-card-icon">
            <i class="fas fa-store text-lg"></i>
          </div>
          <div class="shop-card-title-wrap">
            <h2 class="shop-card-title">${escapeHtml(shop.name)}</h2>
            <p class="shop-card-region">${escapeHtml(regionLine)}</p>
          </div>
        </div>
        <span class="shop-card-category ${getCategoryBadgeClasses(categoryLabel)}">${escapeHtml(categoryLabel)}</span>
      </div>

      <div class="shop-card-badge-row">
        ${shop.verified
          ? '<span class="shop-card-badge shop-card-badge--verified"><i class="fas fa-circle-check"></i><span>Verified</span></span>'
          : '<span class="shop-card-badge shop-card-badge--listed"><i class="fas fa-store"></i><span>Listed Shop</span></span>'}
        <button
          type="button"
          class="shop-card-rating"
          title="Rate this shop"
          onclick="openReviewModal(${shop.id})"
        >
          <span class="shop-card-rating-stars">${createStarRating(ratingValue)}</span>
          <span class="shop-card-rating-text">${formatRatingValue(ratingValue)} (${reviewCount} reviews)</span>
        </button>
      </div>

      <p class="shop-card-summary">${escapeHtml(truncateText(shop.description, 140))}</p>

      <div class="shop-card-details">
        <div class="shop-card-detail shop-card-address">
          <i class="fas fa-location-dot"></i>
          <span>${escapeHtml(addressLine)}</span>
        </div>
        <div class="shop-card-detail shop-card-phone">
          <i class="fas fa-phone"></i>
          <span>${escapeHtml(shop.phone)}</span>
        </div>
      </div>

      <div class="shop-card-actions">
        <a
          href="products.html?shopId=${shop.id}"
          class="shop-card-button is-primary"
          data-shop-name="${escapeHtmlAttr(shop.name)}"
          onclick="rememberShopName(this)"
        >
          <i class="fas fa-box-open"></i>
          <span>View Products</span>
        </a>
        <button
          type="button"
          class="shop-card-button is-secondary"
          onclick="contactShop(${shop.id})"
        >
          <i class="fas fa-phone"></i>
          <span>Contact</span>
        </button>
      </div>
    `;

    shopsGrid.appendChild(card);
  });

  renderPagination();
}

function renderPagination() {
  const pagination = document.getElementById('shopsPagination');
  if (!pagination) return;

  if (!currentPageState.totalItems || currentPageState.totalPages <= 1) {
    pagination.innerHTML = '';
    return;
  }

  const start = currentPageState.page * currentPageState.size + 1;
  const end = Math.min(currentPageState.totalItems, start + filteredShops.length - 1);

  pagination.innerHTML = `
    <div class="shop-pagination">
      <p class="shop-pagination-copy">Showing ${start}-${end} of ${currentPageState.totalItems} shops</p>
      <div class="shop-pagination-actions">
        <button
          type="button"
          class="shop-pagination-button"
          ${currentPageState.hasPrevious ? '' : 'disabled'}
          onclick="changeShopPage(${Math.max(0, currentPageState.page - 1)})"
        >
          Previous
        </button>
        <span class="shop-pagination-page">Page ${currentPageState.page + 1} of ${currentPageState.totalPages}</span>
        <button
          type="button"
          class="shop-pagination-button"
          ${currentPageState.hasNext ? '' : 'disabled'}
          onclick="changeShopPage(${currentPageState.page + 1})"
        >
          Next
        </button>
      </div>
    </div>
  `;
}

async function changeShopPage(page) {
  showLoadingSkeletons();
  await loadShopsFromApi({ page });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getCategoryBadgeClasses(category) {
  const normalizedCategory = String(category || '').trim().toLowerCase();

  if (normalizedCategory.includes('tool')) {
    return 'inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700';
  }

  if (normalizedCategory.includes('fert')) {
    return 'inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700';
  }

  if (normalizedCategory.includes('pestic') || normalizedCategory.includes('chemical')) {
    return 'inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700';
  }

  return 'inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700';
}

function createStarRating(rating) {
  let stars = '';
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  for (let i = 0; i < 5; i += 1) {
    if (i < fullStars) {
      stars += '<i class="fas fa-star text-[11px] text-amber-400"></i>';
    } else if (i === fullStars && hasHalfStar) {
      stars += '<i class="fas fa-star-half-stroke text-[11px] text-amber-400"></i>';
    } else {
      stars += '<i class="far fa-star text-[11px] text-amber-300"></i>';
    }
  }

  return stars;
}

function formatRatingValue(rating) {
  const numericRating = Number(rating || 0);
  return Number.isFinite(numericRating) ? numericRating.toFixed(1) : '0.0';
}

async function filterShops(type) {
  currentFilter = type || 'all';
  updateActiveFilterButtons(currentFilter);
  setMobileFilterSheetOpen(false);
  showLoadingSkeletons();
  await loadShopsFromApi({ page: 0 });
}

function updateActiveFilterButtons(filterType) {
  document.querySelectorAll('.filter-button[data-filter]').forEach((button) => {
    const isActive = button.dataset.filter === filterType;
    button.dataset.active = String(isActive);
    button.classList.remove(
      'border-slate-200',
      'bg-white',
      'text-slate-600',
      'hover:border-emerald-200',
      'hover:text-emerald-700',
      'border-emerald-600',
      'bg-emerald-600',
      'text-white',
      'shadow-sm'
    );

    if (isActive) {
      button.classList.add('border-emerald-600', 'bg-emerald-600', 'text-white', 'shadow-sm');
    } else {
      button.classList.add('border-slate-200', 'bg-white', 'text-slate-600', 'hover:border-emerald-200', 'hover:text-emerald-700');
    }
  });
}

function openReviewModal(shopId) {
  if (!isAuthenticated()) {
    showToast('Please login to rate this shop.', 'error');
    setTimeout(() => {
      window.location.href = getLoginPagePath();
    }, 900);
    return;
  }

  const shop = (filteredShops || []).find((s) => s.id === shopId) || (allShops || []).find((s) => s.id === shopId);
  if (!shop) {
    showToast('Shop not found.', 'error');
    return;
  }

  if (!document.getElementById('reviewModal')) {
    createReviewModal();
  }

  const modal = document.getElementById('reviewModal');
  modal.dataset.shopId = String(shopId);
  const title = document.getElementById('reviewModalTitle');
  if (title) title.textContent = `Rate: ${shop.name || 'Shop'}`;

  const form = document.getElementById('reviewForm');
  if (form) form.reset();
  const ratingEl = document.getElementById('reviewRating');
  if (ratingEl) ratingEl.value = '5';

  modal.style.display = 'block';
}

function createReviewModal() {
  const modal = document.createElement('div');
  modal.id = 'reviewModal';
  modal.style.cssText = `
    display: none;
    position: fixed;
    z-index: 3000;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: rgba(15, 23, 42, 0.55);
  `;

  modal.innerHTML = `
    <div style="background: white; margin: 5% auto; padding: 2rem; border-radius: 24px; width: 92%; max-width: 560px; box-shadow: 0 20px 50px rgba(15,23,42,0.18);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2 id="reviewModalTitle" style="margin: 0; color: #0f172a;">Rate Shop</h2>
        <button type="button" onclick="closeReviewModal()" style="border: none; background: #f1f5f9; width: 40px; height: 40px; border-radius: 999px; font-size: 1.25rem; cursor: pointer; color: #64748b;">x</button>
      </div>
      <form id="reviewForm">
        <div style="margin-bottom: 1rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: #1e293b;">Rating *</label>
          <select id="reviewRating" required style="width: 100%; padding: 0.85rem 1rem; border: 1px solid #cbd5e1; border-radius: 14px; background: #f8fafc;">
            <option value="5">5 - Excellent</option>
            <option value="4">4 - Good</option>
            <option value="3">3 - Okay</option>
            <option value="2">2 - Poor</option>
            <option value="1">1 - Bad</option>
          </select>
        </div>
        <div style="margin-bottom: 1.5rem;">
          <label style="display: block; margin-bottom: 0.5rem; font-weight: 600; color: #1e293b;">Comment (optional)</label>
          <textarea id="reviewComment" rows="4" maxlength="800" placeholder="Share a short comment..." style="width: 100%; padding: 0.85rem 1rem; border: 1px solid #cbd5e1; border-radius: 14px; background: #f8fafc; font-family: inherit;"></textarea>
        </div>
        <div style="display: flex; gap: 1rem; justify-content: flex-end; flex-wrap: wrap;">
          <button type="button" onclick="closeReviewModal()" style="padding: 0.85rem 1.5rem; border: 1px solid #cbd5e1; background: white; color: #475569; border-radius: 14px; cursor: pointer; font-weight: 600;">Cancel</button>
          <button type="submit" id="reviewSubmitBtn" style="padding: 0.85rem 1.5rem; background: #059669; color: white; border: none; border-radius: 14px; cursor: pointer; font-weight: 700;">Submit</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(modal);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeReviewModal();
  });

  document.getElementById('reviewForm').addEventListener('submit', handleReviewSubmit);
}

function closeReviewModal() {
  const modal = document.getElementById('reviewModal');
  if (modal) modal.style.display = 'none';
}

async function handleReviewSubmit(event) {
  event.preventDefault();
  const modal = document.getElementById('reviewModal');
  const shopId = Number(modal?.dataset?.shopId || 0);

  if (!shopId) {
    showToast('Shop not selected.', 'error');
    return;
  }

  const rating = Number(document.getElementById('reviewRating')?.value);
  const comment = String(document.getElementById('reviewComment')?.value || '').trim();

  if (Number.isNaN(rating) || rating < 1 || rating > 5) {
    showToast('Please select a rating between 1 and 5.', 'error');
    return;
  }

  const submitBtn = document.getElementById('reviewSubmitBtn');
  if (submitBtn?.disabled) return;
  if (submitBtn) setButtonLoading(submitBtn, true);

  try {
    const resp = await apiRequest('/reviews', {
      method: 'POST',
      body: JSON.stringify({ shopId, rating, comment })
    }, { loadingText: 'Submitting review...' });

    if (!resp || !resp.success) {
      showToast(resp?.message || 'Could not submit review.', 'error');
      return;
    }

    showToast('Thanks for your rating!', 'success');
    closeReviewModal();
    await loadShopsFromApi({ page: currentPageState.page });
  } finally {
    if (submitBtn) setButtonLoading(submitBtn, false);
  }
}

async function loadBestPriceShops() {
  await loadShopsFromApi({ page: 0 });
}

function contactShop(shopId) {
  const shop = filteredShops.find((entry) => entry.id === shopId) || allShops.find((entry) => entry.id === shopId);
  if (!shop) return;
  showToast(`Call ${shop.name}: ${shop.phone}`, 'info');
}

function rememberShopName(link) {
  if (!link) return true;
  const name = link.getAttribute('data-shop-name') || '';
  localStorage.setItem('currentShop', name);
  return true;
}

function showLoadingSkeletons() {
  const shopsGrid = document.getElementById('shopsGrid');
  const pagination = document.getElementById('shopsPagination');
  if (!shopsGrid) return;

  updateResultsSummary(null, currentFilter, 'Loading shops for your selected area...');
  shopsGrid.innerHTML = '';
  if (pagination) pagination.innerHTML = '';

  for (let i = 0; i < 6; i += 1) {
    const skeleton = document.createElement('div');
    skeleton.className = 'overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm';
    skeleton.innerHTML = `
      <div class="space-y-4 p-5">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="h-12 w-12 animate-pulse rounded-2xl bg-slate-200"></div>
            <div class="space-y-2">
              <div class="h-4 w-36 animate-pulse rounded-full bg-slate-200"></div>
              <div class="h-3 w-24 animate-pulse rounded-full bg-slate-200"></div>
            </div>
          </div>
          <div class="h-7 w-16 animate-pulse rounded-full bg-slate-200"></div>
        </div>
        <div class="h-8 w-32 animate-pulse rounded-full bg-slate-200"></div>
        <div class="space-y-2">
          <div class="h-3 w-full animate-pulse rounded-full bg-slate-200"></div>
          <div class="h-3 w-5/6 animate-pulse rounded-full bg-slate-200"></div>
        </div>
        <div class="space-y-3 rounded-2xl bg-slate-50 p-4">
          <div class="h-3 w-full animate-pulse rounded-full bg-slate-200"></div>
          <div class="h-3 w-4/5 animate-pulse rounded-full bg-slate-200"></div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div class="h-11 animate-pulse rounded-xl bg-slate-200"></div>
          <div class="h-11 animate-pulse rounded-xl bg-slate-200"></div>
        </div>
      </div>
    `;

    shopsGrid.appendChild(skeleton);
  }
}

function showEmptyState() {
  const shopsGrid = document.getElementById('shopsGrid');
  const pagination = document.getElementById('shopsPagination');
  if (!shopsGrid) return;
  const areaLabel = getSelectedAreaLabel();
  if (pagination) pagination.innerHTML = '';

  shopsGrid.innerHTML = `
    <div class="col-span-full rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
      <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <i class="fas fa-search text-xl"></i>
      </div>
      <h3 class="mt-5 text-xl font-semibold text-slate-900">No Shops Found</h3>
      <p class="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500">
        We could not find shops for ${escapeHtml(areaLabel)}. Try a nearby location or switch the current filter.
      </p>
      <button
        class="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
        onclick="window.location.href='area-selection.html'"
      >
        <i class="fas fa-arrow-left"></i>
        <span>Change Location</span>
      </button>
    </div>
  `;
}

function showErrorState(message) {
  const shopsGrid = document.getElementById('shopsGrid');
  const pagination = document.getElementById('shopsPagination');
  if (!shopsGrid) return;

  updateResultsSummary(null, currentFilter, 'We could not load the shop list for this area.');
  if (pagination) pagination.innerHTML = '';
  shopsGrid.innerHTML = `
    <div class="col-span-full rounded-3xl border border-rose-100 bg-white px-6 py-14 text-center shadow-sm">
      <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-500">
        <i class="fas fa-circle-exclamation text-xl"></i>
      </div>
      <h3 class="mt-5 text-xl font-semibold text-slate-900">Something Went Wrong</h3>
      <p class="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500">${escapeHtml(message || 'Unable to load shops. Please try again.')}</p>
      <button
        class="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-700"
        onclick="location.reload()"
      >
        <i class="fas fa-rotate-right"></i>
        <span>Retry</span>
      </button>
    </div>
  `;
}

function showLoadingState(container, message) {
  const pagination = document.getElementById('shopsPagination');
  if (!container) return;

  updateResultsSummary(null, currentFilter, message || 'Loading...');
  if (pagination) pagination.innerHTML = '';
  container.innerHTML = `
    <div class="col-span-full rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
      <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <i class="fas fa-spinner animate-spin text-xl"></i>
      </div>
      <h3 class="mt-5 text-xl font-semibold text-slate-900">${escapeHtml(message || 'Loading...')}</h3>
    </div>
  `;
}

function getSelectedAreaLabel() {
  return [selectedLocation.village, selectedLocation.taluka, selectedLocation.district]
    .filter(Boolean)
    .join(', ') || 'your selected area';
}

function getFilterLabel(filterType, count) {
  switch (filterType) {
    case 'verified':
      return `${count} verified shop${count === 1 ? '' : 's'} in ${getSelectedAreaLabel()}`;
    case 'rating':
      return `${count} top-rated shop${count === 1 ? '' : 's'} in ${getSelectedAreaLabel()}`;
    case 'price':
      return `${count} best-price match${count === 1 ? '' : 'es'} in ${getSelectedAreaLabel()}`;
    default:
      return `${count} shop${count === 1 ? '' : 's'} in ${getSelectedAreaLabel()}`;
  }
}

function updateResultsSummary(count, filterType = 'all', message = '') {
  const summary = document.getElementById('resultsSummary');
  const shopCount = document.getElementById('shopCount');
  const shopCountLabel = document.getElementById('shopCountLabel');
  const safeMessage = escapeHtml(message || 'Use the quick filters to narrow the list by trust, rating, or best price.');

  if (summary) {
    if (typeof count === 'number') {
      const safeLabel = escapeHtml(getFilterLabel(filterType, count));
      summary.innerHTML = `
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-900">${safeLabel}</p>
            <p class="text-sm text-slate-500">${safeMessage}</p>
          </div>
          <span class="inline-flex h-11 min-w-[44px] items-center justify-center rounded-full bg-emerald-50 px-4 text-sm font-semibold text-emerald-700">${count}</span>
        </div>
      `;
    } else {
      const safeAreaLabel = escapeHtml(getSelectedAreaLabel());
      summary.innerHTML = `
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-900">Showing shops for ${safeAreaLabel}</p>
            <p class="text-sm text-slate-500">${safeMessage}</p>
          </div>
          <span class="inline-flex h-11 min-w-[44px] items-center justify-center rounded-full bg-slate-100 px-4 text-sm font-semibold text-slate-500">...</span>
        </div>
      `;
    }
  }

  if (shopCount) {
    shopCount.textContent = typeof count === 'number' ? String(count) : '...';
  }

  if (shopCountLabel) {
    shopCountLabel.textContent = typeof count === 'number'
      ? getFilterLabel(filterType, count)
      : (message || 'Shops matching your selected area will appear here.');
  }
}

function truncateText(text, limit) {
  const safeText = String(text || '').trim();
  if (!safeText || safeText.length <= limit) return safeText;
  return `${safeText.slice(0, limit).trim()}...`;
}

function escapeHtml(text) {
  if (!text || typeof text !== 'string') return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, (match) => map[match]);
}

function escapeHtmlAttr(text) {
  return escapeHtml(text || '');
}
