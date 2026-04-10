# Location-Based Shops - Quick Reference

## 🚀 Quick Start (10 minutes)

### 1. Get Google API Keys (2 min)
1. Go to https://console.cloud.google.com
2. Create new project
3. Enable: Places API, Maps JS API, Geocoding API
4. Create 2 API keys:
   - **Server Key** (restrict by IP)
   - **Browser Key** (restrict by HTTP referrer)

### 2. Configure Backend (2 min)
Edit: `backend/src/main/resources/application.properties`

```properties
google.maps.api-key=YOUR_SERVER_KEY
google.maps.browser-api-key=YOUR_BROWSER_KEY
```

### 3. Configure Frontend (2 min)
Add to `frontend/index.html` before `</body>`:

```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_BROWSER_KEY&libraries=places"></script>
<script src="js/location-based-shops.js"></script>
```

### 4. Test (4 min)
```bash
# Terminal 1: Start backend
cd backend && mvn spring-boot:run

# Terminal 2: Start frontend
cd frontend && python -m http.server 8000

# Browser console:
// Test 1: Detect location
await detectCurrentLocation()

// Test 2: Find shops
await discoverNearbyShops(18.5204, 73.8567, {radius: 5000})
```

---

## 📍 Core Functions

### Detect Location
```javascript
const loc = await detectCurrentLocation();
// Returns: {latitude, longitude, accuracy, source}
```

### Find Shops
```javascript
const shops = await discoverNearbyShops(lat, lng, {
  radius: 5000,        // meters
  category: null,      // optional
  minRating: null      // optional
});
```

### Find by District
```javascript
const shops = await discoverShopsByDistrict('Pune');
const shops = await discoverShopsByTaluka('Haveli');
```

### Filter & Sort
```javascript
shops = filterByDistance(shops, 3000);  // Within 3km
shops = filterByRating(shops, 4.0);     // 4+ stars
shops = sortByDistance(shops);           // By distance
shops = sortByRating(shops);             // By rating
```

### Display on Map
```javascript
initializeMap('map-container', lat, lng);
addShopsToMap(shops);
```

### Render Shops
```javascript
shops.forEach((shop, i) => {
  container.innerHTML += createShopCard(shop, i);
});
```

---

## 🔌 API Endpoints

### GET Nearby
```
GET /api/shops/google/nearby?lat=18.5&lng=73.8&radius=5000&minRating=4.0
Response: [{id, name, address, latitude, longitude, rating, distanceMeters, ...}]
```

### GET by District
```
GET /api/shops/google/district/Pune
Response: [{...shops in Pune...}]
```

### GET by Taluka
```
GET /api/shops/google/taluka/Haveli
Response: [{...shops in Haveli...}]
```

### POST Sync
```
POST /api/shops/google/sync-google
Body: {latitude, longitude, radiusMeters, keyword}
Response: {data: 15}  // Number synced
```

---

## 🎯 Common Patterns

### Pattern 1: Auto-discover on page load
```javascript
const loc = await detectCurrentLocation();
const shops = await discoverNearbyShops(loc.latitude, loc.longitude);
renderShops(shops);
initializeMap('map', loc.latitude, loc.longitude);
addShopsToMap(shops);
```

### Pattern 2: Search by district
```javascript
const shops = await discoverShopsByDistrict('Pune');
shops = filterByRating(shops, 4.0);
renderShops(shops);
```

### Pattern 3: User sets location
```javascript
function onLocationSelected(district, taluka) {
  geocodeLocationName(district).then(loc => {
    discoverNearbyShops(loc.latitude, loc.longitude)
      .then(shops => renderShops(shops));
  });
}
```

### Pattern 4: Advanced filtering
```javascript
let shops = await discoverNearbyShops(lat, lng, {radius: 10000});
shops = filterByDistance(shops, 3000);     // 3km max
shops = filterByRating(shops, 3.5);        // 3.5+ stars
shops = sortByDistance(shops);              // nearest first
renderShops(shops);
```

---

## 📊 Database Queries

### View all shops
```sql
SELECT name, district, rating, user_ratings_total 
FROM place_shops ORDER BY rating DESC;
```

### Find near location
```sql
SELECT *, 
  (ACOS(COS(RADIANS(90-latitude)) * COS(RADIANS(90-18.5)) +
       SIN(RADIANS(90-latitude)) * SIN(RADIANS(90-18.5)) *
       COS(RADIANS(longitude-73.8))) * 6371) AS distance_km
FROM place_shops 
WHERE distance_km < 5
ORDER BY distance_km;
```

### Count by district
```sql
SELECT district, COUNT(*) FROM place_shops GROUP BY district;
```

### High-rated shops
```sql
SELECT * FROM place_shops WHERE rating >= 4.5 
ORDER BY rating DESC;
```

---

## ⚙️ Configuration Options

In `application.properties`:

```properties
# Default search radius (meters)
google.maps.default-radius-meters=5000

# Cache TTL (seconds) - 7 days = 604800
google.maps.cache-ttl-seconds=604800

# Maximum allowed radius (meters)
google.maps.max-radius-meters=50000

# API page size limit
google.maps.max-page-size=50
```

---

## 🧪 Testing with Curl

```bash
# Test 1: Nearby shops
curl "http://localhost:8080/api/shops/google/nearby?lat=18.5204&lng=73.8567&radius=5000"

# Test 2: By district
curl "http://localhost:8080/api/shops/google/district/Pune"

# Test 3: By taluka
curl "http://localhost:8080/api/shops/google/taluka/Haveli"

# Test 4: Sync from Google
curl -X POST http://localhost:8080/api/shops/google/sync-google \
  -H "Content-Type: application/json" \
  -d '{"latitude":18.5204,"longitude":73.8567,"radiusMeters":5000,"keyword":"Agro shop"}'
```

---

## 🐛 Debugging

### Enable logging
```javascript
// In browser console
window.DEBUG_SHOPS = true;
```

### Check map
```javascript
// In browser console
googleMapInstance.getZoom();
addShopsToMap([...]);
```

### Database check
```sql
-- Check table exists
SELECT * FROM place_shops LIMIT 5;

-- Check indexes
\di place_shops*

-- Count records
SELECT COUNT(*) FROM place_shops;
```

---

## 📱 Location Coordinates

| Location | Lat | Lng |
|----------|-----|-----|
| Pune | 18.5204 | 73.8567 |
| Nashik | 19.9975 | 73.7898 |
| Nagpur | 21.1207 | 79.0882 |
| Satara | 17.6831 | 73.9197 |
| Aurangabad | 19.8762 | 75.3433 |
| Mumbai | 19.0760 | 72.8777 |
| Thane | 19.2183 | 72.9781 |

---

## ✅ Checklist

- [ ] Google API keys created
- [ ] `application.properties` updated with keys
- [ ] Google Maps script in HTML
- [ ] `location-based-shops.js` loaded
- [ ] Backend running (check: `http://localhost:8080/api/shops/google/nearby?lat=0&lng=0`)
- [ ] Database table created (check: `SELECT * FROM place_shops`)
- [ ] Frontend tests passing
- [ ] Geolocation working in browser
- [ ] Map displaying correctly
- [ ] Filters functioning
- [ ] Error handling implemented

---

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Google not defined" | Add Maps script to HTML |
| No shops found | Check coordinates, radius, API quota |
| Slow performance | Reduce radius, enable caching |
| Geolocation denied | Check browser permissions, use HTTPS |
| API 403 error | Check API key, enable Places API on GCP |
| Database error | Verify PostgreSQL running, check connection string |

---

## 📚 Full Documentation

- See: `LOCATION_BASED_SHOPS_GUIDE.md`
- API Testing: `LOCATION_SHOPS_POSTMAN_COLLECTION.json`
- Implementation: `LOCATION_BASED_SHOPS_IMPLEMENTATION_SUMMARY.md`

---

**Version**: 1.0.0  
**Updated**: February 14, 2026  
**Status**: ✅ Production Ready
