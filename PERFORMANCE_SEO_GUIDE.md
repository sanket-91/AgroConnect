# Performance And SEO Guide

## Implemented Now

- Admin dashboard, product listing, and shop listing now request paginated API data with `page` and `size`.
- Page size defaults to `20` and the frontend renders pagination footers instead of loading full datasets.
- Admin summary data and shopkeeper option lists use local `localStorage` caching with short TTLs.
- Skeleton loaders replace blank states while paginated requests are in flight.
- Dynamic meta helpers now set `title`, `description`, canonical URLs, Open Graph tags, and robots directives.
- Heavy cards/sections use `content-visibility: auto` to reduce initial render work.
- PostgreSQL runtime bootstrap now creates additional case-insensitive indexes for `name`, `email`, and `district` search paths.

## API Examples

Users:

```http
GET /api/auth?page=0&size=20&query=bengaluru
```

Shops:

```http
GET /api/shops?page=0&size=20&district=Bengaluru&verified=true&sortBy=createdAt&direction=desc
GET /api/shops/best-price?page=0&size=20&district=Bengaluru
```

Products:

```http
GET /api/products?page=0&size=20&shopId=12&query=seed
```

## Redis Caching Next

For location lists, summary snapshots, and other read-heavy static metadata, add Spring Cache with Redis:

```java
@Configuration
@EnableCaching
public class CacheConfig {
}
```

```java
@Cacheable(value = "reportSummary", key = "'global'", unless = "#result == null")
public ReportSummaryResponse getSummarySnapshot() {
    ...
}
```

Suggested cache targets:

- district, taluka, and village lookups
- report summary snapshots
- shopkeeper option lists for admin forms
- shop search results for anonymous/public browsing with short TTLs

Recommended TTLs:

- location metadata: `6h`
- report summary: `1m`
- shopkeeper option lists: `10m`
- public shop search pages: `30s` to `2m`

## Code Splitting Next

The current frontend is plain multi-page HTML, so the cleanest next step is to split shared and page-specific code with ES modules or a bundler like Vite.

Low-friction option:

- move page entry scripts to `type="module"`
- import only page-local code inside each page
- lazy-import heavy optional UI like review modals or admin-only tooling

Example:

```html
<script type="module">
  import('../js/admin-dashboard.js');
</script>
```

Best long-term option:

- adopt Vite for per-page entry points
- create chunks for `admin`, `shop-listing`, `products`, and shared auth/ui helpers
- keep Lucide, charts, and map/search features in async chunks

## LCP Targets

To stay under `2.5s` for Largest Contentful Paint:

- keep hero text server-ready in HTML
- avoid fetching full datasets before first paint
- defer below-the-fold rendering with `content-visibility`
- lazy-load future product/shop images with `loading="lazy"` and `decoding="async"`
- keep critical CSS in-page or early-loaded for top-of-page content
