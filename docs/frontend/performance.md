# Frontend Performance Optimization

## Implemented Changes

- Introduced route-based code splitting.
- Deferred Google OAuth SDK initialization until the login form is rendered.
- Replaced oversized raster-based Google icon with a lightweight SVG.
- Converted static PNG images to WebP.
- Removed unused image assets.
- Implemented native lazy loading for non-critical images.
- Added responsive preloading for the Hero image.
- Replaced static TTF fonts with self-hosted variable WOFF2 fonts.
- Removed external Google Fonts requests.
- Eliminated duplicated font declarations across component stylesheets.

## Bundle and Asset Size

| Metric | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| Main JavaScript bundle | 1546.85 kB | 762.91 kB | 50.7% |
| Main JavaScript bundle (gzip) | 597.98 kB | 241.30 kB | 59.6% |
| Main CSS bundle | 169.47 kB | 80.68 kB | 52.4% |
| Imported static images | 2206.20 kB | 457.52 kB | 79.3% |
| Local font assets | 290.63 kB | ~54 kB | ~81% |

Bundle and asset sizes were measured using Vite production build output.
Font size includes an embedded WOFF2 subset.

## Lighthouse Results

| Metric | Before | After |
| --- | ---: | ---: |
| Mobile Performance Score | 73 | 93–95 |
| First Contentful Paint | 1.4 s | 0.9 s |
| Largest Contentful Paint | 8.7 s | 3.2 s |
| Total Blocking Time | 120 ms | 40 ms |

Lighthouse measurements were performed against a local production
preview. Results are indicative because authentication state, browser
extensions, and network conditions may affect individual runs.

## Future Improvements

- Optimize user-uploaded images on the backend.
- Generate appropriately sized avatar thumbnails.
- Improve caching policies for uploaded media assets.

## Validation

- ESLint passed.
- Steiger architecture checks passed.
- Production build passed.
- Google authentication manually verified.
