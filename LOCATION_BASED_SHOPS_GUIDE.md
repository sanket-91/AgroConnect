# Location-Based Shop Discovery - Implementation Guide

## Overview

AgroSeva Connect now integrates real location-based agriculture shop discovery using **Google Places API** and **geolocation features**. This guide covers setup, configuration, testing, and usage.

---

## Architecture

```
┌─────────────────────────────────────┐
│    Frontend (HTML/CSS/JS)           │
│  - location-based-shops.js          │
│  - Detects user geolocation         │
│  - Calls backend APIs               │
└─────────────────────────────────────┘
              ↓ HTTP Requests ↓
┌─────────────────────────────────────┐
│   Backend (Spring Boot)             │
│  PlaceShopController                │
│  - GET /shops/google/nearby         │
│  - GET /shops/google/district/{d}   │
│  - GET /shops/google/taluka/{t}     │
│  - POST /shops/google/sync-google   │
└─────────────────────────────────────┘
              ↓ Google API ↓
┌─────────────────────────────────────┐
│   Google Places API                 │
│  - Nearby Search                    │
│  - Place Details                    │
│  - Geocoding                        │
└─────────────────────────────────────┘
              ↓ Cache ↓
┌─────────────────────────────────────┐
│   PostgreSQL Database               │
│  - place_shops table                │
│  - Cached results (7 days TTL)      │
└─────────────────────────────────────┘
```

---

## Setup Instructions

### 1. Get Google Maps API Keys

#### Step-by-Step:

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select an existing one
3. Enable these APIs:
   - **Places API** - for shop discovery
   - **Maps JavaScript API** - for map display
   - **Geocoding API** - for location conversion (optional)

4. Create two API keys:

**Server API Key** (for backend):
- Go to **Credentials** → **Create Credentials** → **API Key**
- Restrict to: **IP addresses**
- Add your server IP (or allow all for development)
- This key goes in `application.properties`
- **KEEP THIS SECRET** - never commit to git

**Browser API Key** (for frontend):
- Create another API key
- Restrict to: **HTTP referrers**
- Add your domain: `http://localhost:*` for development
- Add production domains later
- This key goes in the HTML file

### 2. Configure Backend

**File**: `backend/src/main/resources/application.properties`

```properties
# Google Maps API Configuration
google.maps.api-key=YOUR_SERVER_API_KEY_HERE
google.maps.browser-api-key=YOUR_BROWSER_API_KEY_HERE
google.maps.default-radius-meters=5000
google.maps.cache-ttl-seconds=604800
google.maps.max-radius-meters=50000
google.maps.max-page-size=50
```

**Example**:
```properties
google.maps.api-key=AIzaSyDxC2bXY1z9k8f5r4t3y2u1i0o9p8a7b6c
google.maps.browser-api-key=AIzaSyB1C2vD3wE4xF5yG6zH7iJ8kL9mN0oP1qR
```

### 3. Configure Frontend

**File**: `frontend/index.html` (add before closing `</body>`):

```html
<!-- Google Maps API - MUST be loaded before using maps -->
<script>
  window.GOOGLE_MAPS_API_KEY = 'YOUR_BROWSER_API_KEY_HERE';
</script>
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_BROWSER_API_KEY_HERE&libraries=places"></script>

<!-- Location-based shops module -->
<script src="js/location-based-shops.js"></script>
```

### 4. Database Setup

The `place_shops` table is automatically created by JPA/Hibernate when the application starts.

**To manually create the table**, run in PostgreSQL:

```sql
-- See: backend/src/main/resources/schema_place_shops.sql
-- Copy and paste the entire SQL file into PostgreSQL
```

**Verify the table**:
```sql
\dt place_shops;
SELECT * FROM place_shops LIMIT 5;
```

---

## API Endpoints

### 1. Discover Nearby Shops

```
GET /api/shops/google/nearby?lat={lat}&lng={lng}&radius={meters}&category={type}&minRating={rating}
```

**Parameters:**
- `lat` (required): Latitude
- `lng` (required): Longitude  
- `radius` (optional): Search radius in meters (default: 5000, max: 50000)
- `category` (optional): Shop category (e.g., "fertilizer_store")
- `minRating` (optional): Minimum rating filter (0-5)

**Example**:
```
GET /api/shops/google/nearby?lat=18.5204&lng=73.8567&radius=5000&minRating=4.0
```

**Response**:
```json
{
  "success": true,
  "message": "Nearby shops",
  "data": [
    {
      "id": 1,
      "placeId": "ChIJ1234...",
      "name": "Krushi Seva Kendra - Pune",
      "address": "Pune Central, Maharashtra",
      "latitude": 18.5204,
      "longitude": 73.8567,
      "rating": 4.5,
      "userRatingsTotal": 127,
      "category": "fertilizer_store",
      "distanceMeters": 245.5,
      "lastSyncedAt": "2026-02-14T10:30:00"
    }
  ]
}
```

### 2. Find Shops by District

```
GET /api/shops/google/district/{district}
```

**Example**:
```
GET /api/shops/google/district/Pune
```

### 3. Find Shops by Taluka

```
GET /api/shops/google/taluka/{taluka}
```

**Example**:
```
GET /api/shops/google/taluka/Haveli
```

### 4. Sync from Google Places API

```
POST /api/shops/google/sync-google
```

**Request Body**:
```json
{
  "latitude": 18.5204,
  "longitude": 73.8567,
  "radiusMeters": 5000,
  "keyword": "Krushi Seva Kendra",
  "category": null
}
```

**Response**:
```json
{
  "success": true,
  "message": "Synced from Google",
  "data": 15
}
```

---

## Frontend Usage

### Basic Setup

```html
<script src="js/auth-utils.js"></script>
<script src="js/location-based-shops.js"></script>

<div id="shops-container" class="shops-container"></div>
<div id="map-container">
  <div id="shops-map"></div>
</div>
```

### Example 1: Discover Shops Near Current Location

```javascript
// 1. Get user's current location
const location = await detectCurrentLocation();

// 2. Discover shops nearby
const shops = await discoverNearbyShops(
  location.latitude,
  location.longitude,
  { radius: 5000 }
);

// 3. Display shops
const container = document.getElementById('shops-container');
shops.forEach((shop, i) => {
  container.innerHTML += createShopCard(shop, i);
});

// 4. Initialize map and show shops
initializeMap('shops-map', location.latitude, location.longitude);
addShopsToMap(shops);
```

### Example 2: Search by District

```javascript
const shops = await discoverShopsByDistrict('Pune', {
  minRating: 4.0
});

shops.forEach((shop, i) => {
  console.log(`${i+1}. ${shop.name} - ${shop.rating}⭐`);
});
```

### Example 3: With Filtering

```javascript
let shops = await discoverNearbyShops(18.5, 73.8, { radius: 10000 });

// Filter by distance
shops = filterByDistance(shops, 3000); // Within 3km

// Filter by rating
shops = filterByRating(shops, 4.0); // Rating 4.0 and above

// Sort by distance
shops = sortByDistance(shops);
```

---

## Component Integration Examples

### In Shop Listing Page

```javascript
document.addEventListener('DOMContentLoaded', async () => {
  // Get current location
  const location = await detectCurrentLocation();
  
  // Show loading state
  document.getElementById('shops-container').innerHTML = 
    '<div class="shops-loading">' +
    '<div class="shop-skeleton"></div>'.repeat(3) +
    '</div>';
  
  // Fetch shops
  const shops = await discoverNearbyShops(
    location.latitude, 
    location.longitude,
    { radius: 5000 }
  );
  
  // Render shops
  renderShops(shops, location);
  
  // Initialize map
  initializeMap('shops-map', location.latitude, location.longitude);
  addShopsToMap(shops);
});

function renderShops(shops, location) {
  const container = document.getElementById('shops-container');
  
  if (shops.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📍</div>
        <h3>No shops found</h3>
        <p>Try expanding your search radius or changing filters</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = shops
    .map((shop, i) => createShopCard(shop, i))
    .join('');
  
  // Add event listeners
  container.querySelectorAll('.view-map').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const lat = parseFloat(e.target.dataset.lat);
      const lng = parseFloat(e.target.dataset.lng);
      // Pan to location on map
    });
  });
}
```

### In Area Selection Flow

```javascript
async function processAreaSelection(district, taluka, village) {
  // 1. Get shops for the selected area
  const shops = await discoverShopsByDistrict(district);
  
  // 2. Store selection
  sessionStorage.setItem('selectedDistrict', district);
  sessionStorage.setItem('selectedTaluka', taluka);
  sessionStorage.setItem('selectedVillage', village);
  
  // 3. Sync fresh data from Google
  const location = await geocodeLocationName(district);
  if (location) {
    await syncShopsFromGoogle(
      location.latitude,
      location.longitude,
      { keyword: 'Krushi Seva Kendra' }
    );
  }
  
  // 4. Redirect to shops page
  window.location.href = 'shop-listing.html';
}
```

---

## Caching Strategy

The application uses a 7-day cache for Google Places results:

```
User requests shops at (Lat, Lng)
    ↓
Check if cache exists and is fresh (< 7 days)
    ├─ YES: Return cached results (fast!)
    └─ NO: Call Google Places API → save to DB → return
```

**Reset cache:**
```javascript
// Clear all place_shops data
DELETE FROM place_shops;

// Sync will automatically repopulate when needed
```

---

## Error Handling

### Common Issues & Solutions

#### Issue: "Google Maps API not loaded"
**Solution**: Add Google Maps script before using map features
```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_KEY&libraries=places"></script>
```

#### Issue: Geolocation denied by browser
**Solution**: 
- Check browser permissions
- Use HTTPS (some browsers require it)
- Fallback to default location (Maharashtra)

#### Issue: Slow shop discovery
**Solution**:
- Reduce search radius
- Use cached results from DB instead of sync
- Wait 7 days for cache TTL to reset

#### Issue: Google API quota exceeded
**Solution**:
- Check API usage in Google Cloud Console
- Upgrade quota limits
- Implement stricter caching

---

## Testing with Postman

### 1. Test Nearby Shops

```
GET http://localhost:8080/api/shops/google/nearby?lat=18.5204&lng=73.8567&radius=5000
Authorization: Bearer {your_token} (if protected)
```

### 2. Test District Search

```
GET http://localhost:8080/api/shops/google/district/Pune
```

### 3. Test Sync

```
POST http://localhost:8080/api/shops/google/sync-google
Content-Type: application/json

{
  "latitude": 18.5204,
  "longitude": 73.8567,
  "radiusMeters": 5000,
  "keyword": "Fertilizer shop"
}
```

---

## Database Queries

### View all synced shops
```sql
SELECT name, district, rating, user_ratings_total 
FROM place_shops 
ORDER BY rating DESC;
```

### Find fresh shops (synced today)
```sql
SELECT * FROM place_shops 
WHERE DATE(last_synced_at) = CURRENT_DATE
ORDER BY rating DESC;
```

### Count shops by district
```sql
SELECT district, COUNT(*) as count
FROM place_shops
GROUP BY district
ORDER BY count DESC;
```

### Find top-rated shops
```sql
SELECT name, address, rating, user_ratings_total
FROM place_shops
WHERE rating >= 4.5
ORDER BY rating DESC, user_ratings_total DESC;
```

---

## Performance Optimization

### Frontend Optimization
- **Lazy load maps**: Only load Google Maps when needed
- **Debounce searches**: Prevent rapid API calls
- **Pagination**: Show 10 shops per page instead of loading all

### Backend Optimization
- **Database indexes**: Already configured on lat/lng/district/taluka
- **Query caching**: 7-day TTL on Google results
- **Radius limits**: Hard cap at 50km to prevent expensive queries
- **Pagination**: Limit results to 50 per API call

### Sample Debounce Function
```javascript
function debounce(func, delay) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), delay);
  };
}

// Usage
const searchShops = debounce(async (lat, lng) => {
  const shops = await discoverNearbyShops(lat, lng);
  renderShops(shops);
}, 500);
```

---

## Security Best Practices

✅ **DO:**
- Keep server API key private (never in frontend code)
- Use IP restrictions on server key
- Use HTTP referrer restrictions on browser key
- Store keys in environment variables
- Rotate keys regularly

❌ **DON'T:**
- Commit API keys to git repository
- Expose server key in frontend code
- Use overly permissive API key restrictions
- Hard-code keys in source files

---

## Migration from Old System

If migrating from manual shops to Google-based:

```sql
-- Keep existing manual shops
ALTER TABLE shops ADD COLUMN is_manual BOOLEAN DEFAULT true;

-- Use both systems in parallel
-- Frontend can display both manual and Google shops
SELECT * FROM shops WHERE is_manual = true
UNION
SELECT * FROM place_shops;
```

---

## Troubleshooting

### Debug Logs

Enable detailed logging:
```javascript
// In location-based-shops.js, uncomment console.log statements
console.log('Location detected:', location);
console.log('Shops discovered:', shops);
console.log('Distance calculations:', shops.map(s => s.distanceMeters));
```

### Check Database

```bash
# Login to PostgreSQL
psql -U postgres -d agroseva_connect

# Check table structure
\d place_shops

# Sample query
SELECT COUNT(*) FROM place_shops;
```

### Monitor Google API Quota

1. Go to Google Cloud Console
2. Select your project
3. APIs → Places API → Quotas
4. Check current usage and limits

---

## Future Enhancements

- [ ] Real-time rating updates from Google
- [ ] User reviews integration
- [ ] Shop amenities/facilities display
- [ ] OpeningHours integration
- [ ] Photo gallery from Google Places
- [ ] Directions and navigation
- [ ] Share favorite shops
- [ ] Bookmark/save shops

---

## Support & Troubleshooting

For issues, check:
1. Google Cloud Console API status
2. Backend logs for sync errors
3. Browser console for JavaScript errors
4. Database for cached data freshness
5. API key restrictions and quotas

---

**Status**: ✅ Production Ready  
**Last Updated**: February 14, 2026  
**Backend**: Java Spring Boot 3.3.5  
**Frontend**: HTML5/CSS3/JavaScript ES6+  
**Database**: PostgreSQL 12+
