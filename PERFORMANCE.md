# Performance Audit and Refactoring Plan: High-Performance News Aggregator

This document serves as our single source of truth for documenting the baseline performance issues, profiling metrics, and tracking the impact of each systematic optimization.

---

## 1. Baseline Performance Report

Our initial unoptimized application (preserved on the `slow-version` branch) has severe performance issues across Core Web Vitals (CWV) and resource loading. The following table represents the baseline measurements taken using Chrome DevTools Performance Panel and Lighthouse audits in a simulated mobile/throttled environment.

| Metric / Issue | Baseline Score / Observation | Root Cause Analysis | Proposed Solution Hypothesis |
| :--- | :--- | :--- | :--- |
| **LCP** (Largest Contentful Paint) | **8.5s** (Lighthouse Mobile) | Large, unoptimized hero image (`hero-unoptimized.jpg` is ~3.7MB) loaded eagerly without explicit sizing or modern responsive attributes. | Compress the hero image to WebP format, serve responsive sizes via `srcset`, specify explicit width/height dimensions, and prioritize its loading. |
| **INP** (Interaction to Next Paint) | **TBT: 1850ms**, observed lag of ~400ms on text input and sort toggle | Rendering the entire list of 500 articles directly into the DOM, combined with un-memoized expensive formatting/calculations inside each render path. | Implement list virtualization using `@tanstack/react-virtual` to keep DOM size small, reuse formatting instances, and use `useMemo`/`React.memo` for selective component updates. |
| **CLS** (Cumulative Layout Shift) | **0.45** (Lighthouse / DevTools) | Hero image loads without dimensions or a placeholder box, causing the search/sort panel and article list to shift down significantly once loaded. | Add explicit `width` and `height` attributes on the `<img>` tag and provide a CSS aspect-ratio box or structural skeletal container. |
| **Bundle Size** (main.js) | **265.69 KB** (Uncompressed Vite JS chunk, includes entire `lodash`) | The entire `lodash` library is imported (`import _ from 'lodash'`) without cherry-picked imports; no code-splitting is used. | Use cherry-picked imports (e.g. `import sortBy from 'lodash/sortBy'`), implement Vite code-splitting via `React.lazy`/`Suspense`, and generate visual bundle stats. |
| **Network Waterfall** | **501 serial requests** (observed in Network tab, took ~15.2s) | Sequential `await` in a `for` loop fetching detailed story data for 500 articles one-by-one (N+1 requests waterfall). | Parallelize details fetching using `Promise.all` after retrieving the list of top story IDs, minimizing network overhead. |

---

## 2. Refactoring Phase & Optimization Logs

Below is the chronological log of optimizations. Each step is applied, measured, and documented independently.

### Step 1: Parallelize Network Requests
* **Change Description**: Refactored the data-fetching logic in `src/App.jsx` to map the 500 story IDs to fetching promises and run them concurrently using `Promise.all`.
* **Lighthouse / DevTools Metrics**:
  * **Network Waterfall**: TBD (To be populated after execution)
  * **Loading Time**: TBD
* **Analysis**: TBD

### Step 2: Implement List Virtualization
* **Change Description**: Added `@tanstack/react-virtual` to render only the visible items in the viewport, reducing the DOM node count from 500 to ~10.
* **Lighthouse / DevTools Metrics**:
  * **TBT (INP correlate)**: TBD
  * **Filter/Sort Responsiveness**: TBD
* **Analysis**: TBD

### Step 3: Optimize Dependencies and Expensive Calculations
* **Change Description**: Replaced the full lodash import with cherry-picked imports, refactored expensive calculations in `ArticleItem` to use React memoization (`React.memo` and `useMemo`), and created a single reusable formatting instance.
* **Lighthouse / DevTools Metrics**:
  * **Bundle Size**: TBD
  * **Render Overhead**: TBD
* **Analysis**: TBD

### Step 4: Optimize Image Delivery
* **Change Description**: Converted the 3.7MB hero image to a highly compressed WebP format and created responsive versions. Added `width`, `height`, and `srcset` attributes to prevent layout shifts and improve LCP.
* **Lighthouse / DevTools Metrics**:
  * **LCP**: TBD
  * **CLS**: TBD
* **Analysis**: TBD

### Step 5: Implement Code Splitting
* **Change Description**: Used `React.lazy` and `Suspense` to split heavy and non-critical components into separate chunks to minimize the initial load package.
* **Lighthouse / DevTools Metrics**:
  * **Bundle size (initial chunk)**: TBD
  * **TTI**: TBD
* **Analysis**: TBD
