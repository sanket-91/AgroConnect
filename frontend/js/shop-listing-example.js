/**
 * Shop Listing Page - Implementation Example
 * 
 * This demonstrates how to use the location-based shops discovery feature.
 * Copy and adapt this code into your shop-listing.html page.
 */

// ============================================
// PAGE VARIABLES
// ============================================

let currentLocation = null;
let allShops = [];
let filteredShops = [];
let googleMapInstance = null; // Map removed; kept for compatibility

// ============================================
// PAGE INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
  console.log('Shop listing page loaded');
  
  // Ensure user is authenticated
  if (!isAuthenticated()) {
    window.location.href = getLoginPagePath();
    return;
  }
  
  try {
    // 1. Detect current location
    console.log('Detecting current location...');
    showLoadingState();
    currentLocation = await detectCurrentLocation({ 
      allowDefault: true 
    });
    console.log('Location detected:', currentLocation);
    
    // 2. Discover nearby shops
    console.log('Discovering nearby shops...');
    const shops = await discoverNearbyShops(
      currentLocation.latitude,
      currentLocation.longitude,
      { 
        radius: 5000,
        minRating: 0
      }
    );
    
    allShops = shops;
    filteredShops = [...shops];
    
    console.log(`Found ${shops.length} shops`);
    
    // 3. Render shops
    renderShopsGrid(shops);
    
    // 4. Initialize map
    if (document.getElementById('shops-map')) {
      initializeMap(
        'shops-map',
        currentLocation.latitude,
        currentLocation.longitude,
        { zoom: 13 }
      );
      addShopsToMap(shops);
    }
    
    // 5. Setup filters
    setupFilterListeners();
    
    hideLoadingState();
    
  } catch (error) {
    console.error('Error loading shops:', error);
    showErrorState(error.message);
  }
});

// ============================================
// SHOP RENDERING
// ============================================

/**
 * Render shops in grid layout
 */
function renderShopsGrid(shops) {
  const container = document.getElementById('shops-container');
  
  if (!container) {
    console.error('shops-container element not found');
    return;
  }
  
  if (shops.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <h3>No Shops Found</h3>
        <p>
          No agriculture shops found in your area.
          Try expanding your search radius or changing filters.
        </p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = shops
    .map((shop, index) => createShopCard(shop, index))
    .join('');
  
  // Add event listeners to buttons
  attachShopCardListeners();
  
  // Update stats
  updateShopsStats(shops.length);
}

/**
 * Attach event listeners to shop cards
 */
function attachShopCardListeners() {
  // Contact buttons
  document.querySelectorAll('.call-shop').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const shopId = btn.dataset.id;
      handleShopContact(shopId);
    });
  });
}

/**
 * Handle shop contact
 */
function handleShopContact(shopId) {
  const shop = allShops.find(s => s.id === parseInt(shopId));
  if (!shop) return;
  
  // TODO: Implement actual contact functionality
  // For now, just show a toast
  showToast(`Contact information for ${shop.name} coming soon!`, 'info');
}

/**
 * Pan map to location
 */
function panMapToLocation(lat, lng) {
  console.info('Map features are disabled in this build.');
}

// ============================================
// FILTERING
// ============================================

/**
 * Setup filter event listeners
 */
function setupFilterListeners() {
  // Distance filter
  const distanceInput = document.getElementById('distance-filter');
  if (distanceInput) {
    distanceInput.addEventListener('change', applyFilters);
  }
  
  // Rating filter
  const ratingInput = document.getElementById('rating-filter');
  if (ratingInput) {
    ratingInput.addEventListener('change', applyFilters);
  }
  
  // Sort
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', applySort);
  }
  
  // Search
  const searchInput = document.getElementById('search-shops');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(applySearch, 300));
  }
}

/**
 * Debounce utility
 */
function debounce(func, delay) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Apply all active filters
 */
function applyFilters() {
  let filtered = [...allShops];
  
  // Distance filter
  const distanceInput = document.getElementById('distance-filter');
  if (distanceInput && distanceInput.value) {
    const maxDistance = parseInt(distanceInput.value) * 1000; // Convert km to meters
    filtered = filterByDistance(filtered, maxDistance);
  }
  
  // Rating filter
  const ratingInput = document.getElementById('rating-filter');
  if (ratingInput && ratingInput.value) {
    const minRating = parseFloat(ratingInput.value);
    filtered = filterByRating(filtered, minRating);
  }
  
  filteredShops = filtered;
  renderShopsGrid(filteredShops);
}

/**
 * Apply sorting
 */
function applySort() {
  const sortSelect = document.getElementById('sort-select');
  if (!sortSelect) return;
  
  const sortBy = sortSelect.value;
  
  switch(sortBy) {
    case 'distance':
      filteredShops = sortByDistance(filteredShops);
      break;
    case 'rating':
      filteredShops = sortByRating(filteredShops);
      break;
    case 'name':
      filteredShops = [...filteredShops].sort((a, b) => 
        a.name.localeCompare(b.name)
      );
      break;
    default:
      break;
  }
  
  renderShopsGrid(filteredShops);
}

/**
 * Apply search filter
 */
function applySearch() {
  const searchInput = document.getElementById('search-shops');
  if (!searchInput) return;
  
  const term = searchInput.value.toLowerCase().trim();
  
  if (!term) {
    filteredShops = [...allShops];
  } else {
    filteredShops = allShops.filter(shop =>
      shop.name.toLowerCase().includes(term) ||
      shop.address.toLowerCase().includes(term) ||
      (shop.category && shop.category.toLowerCase().includes(term))
    );
  }
  
  renderShopsGrid(filteredShops);
}

// ============================================
// UI STATE
// ============================================

/**
 * Show loading state
 */
function showLoadingState() {
  const container = document.getElementById('shops-container');
  if (!container) return;
  
  container.innerHTML = `
    <div class="shops-loading">
      ${Array(6).fill(`
        <div class="shop-skeleton">
          <div class="shop-skeleton-title" style="width: 80%;"></div>
          <div class="shop-skeleton-text" style="width: 100%;"></div>
          <div class="shop-skeleton-text" style="width: 95%;"></div>
          <div class="shop-skeleton-text" style="width: 70%;"></div>
        </div>
      `).join('')}
    </div>
  `;
  
  showToast('Finding shops near you...', 'info');
}

/**
 * Hide loading state (called when shops are loaded)
 */
function hideLoadingState() {
  // Loading state is replaced by actual content
}

/**
 * Show error state
 */
function showErrorState(message) {
  const container = document.getElementById('shops-container');
  if (!container) return;
  
  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon">⚠️</div>
      <h3>Could Not Load Shops</h3>
      <p>${escapeHtml(message)}</p>
      <button class="btn btn-primary" onclick="location.reload()">
        Retry
      </button>
    </div>
  `;
  
  showToast(message, 'error');
}

/**
 * Update shops count
 */
function updateShopsStats(count) {
  const statsElement = document.getElementById('shops-count');
  if (statsElement) {
    statsElement.textContent = `Showing ${count} shops`;
  }
}

// ============================================
// HTML TEMPLATES
// ============================================

/**
 * Generate HTML for filters section
 * Paste this in your shop-listing.html
 */
function getFiltersHTML() {
  return `
    <div class="shop-filters">
      <div class="filter-group">
        <label for="search-shops">Search:</label>
        <input type="text" id="search-shops" placeholder="Shop name, location...">
      </div>
      
      <div class="filter-group">
        <label for="distance-filter">Distance (km):</label>
        <select id="distance-filter">
          <option value="">All</option>
          <option value="1">Within 1 km</option>
          <option value="2">Within 2 km</option>
          <option value="5">Within 5 km</option>
          <option value="10">Within 10 km</option>
          <option value="20">Within 20 km</option>
        </select>
      </div>
      
      <div class="filter-group">
        <label for="rating-filter">Min. Rating:</label>
        <select id="rating-filter">
          <option value="">Any</option>
          <option value="3">3.0+ ⭐</option>
          <option value="3.5">3.5+ ⭐</option>
          <option value="4">4.0+ ⭐</option>
          <option value="4.5">4.5+ ⭐</option>
        </select>
      </div>
      
      <div class="filter-group">
        <label for="sort-select">Sort By:</label>
        <select id="sort-select">
          <option value="">Relevance</option>
          <option value="distance">Distance</option>
          <option value="rating">Rating</option>
          <option value="name">Name</option>
        </select>
      </div>
    </div>
    
    <div id="shops-count" style="margin-bottom: 1rem; color: #666;"></div>
  `;
}

// ============================================
// EXPORT FOR USE IN HTML
// ============================================

window.getFiltersHTML = getFiltersHTML;
window.updateShopsStats = updateShopsStats;
window.applyFilters = applyFilters;
window.applySort = applySort;
window.applySearch = applySearch;
