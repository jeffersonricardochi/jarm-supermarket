# Member 3 shopping cart

Serve the repository root over HTTP and open `/modules/member3/cart.html`. The page includes its own product selector and accepts Add to cart links from the catalogue and product details. Each browsing link adds one pack and opens the cart, where quantities can be changed. This prototype does not place orders, take payment, calculate delivery charges or reserve stock.

## Implemented

- Add/repeated add, explicit quantity update, remove and clear with stock validation and a cap of 99 per product.
- Integer-pence line totals and subtotal, formatted in GBP using current catalogue prices.
- Versioned browser storage, validation on restore, corrupt-data recovery and an in-memory fallback if storage is denied.
- Status/error feedback, product-specific labels, focus recovery and layouts checked at 320/768/1280px with enlarged root text.

## Proposed shared integration interface

Load `cart-state.js` before a consuming script. `JarmCart.createCart(products, storage)` accepts the shared catalogue and an optional Storage-compatible object. Access `window.localStorage` inside a try/catch; pass null if denied.

State operations: `add(productId, quantity)`, `update(productId, quantity)`, `remove(productId)`, `clear()`, `lines()`, `total()` (pence), `notices()` and `isPersistent()`. Invalid add/update throws a descriptive Error. `JarmCart.KEY` is `jarmCart:v1`; payload contains only version, IDs and integer quantities. `reload()` reads external changes; the cart UI listens for the browser storage event. Use one instance per page and reload before acting on an external change.

This is an implemented candidate contract, pending agreement with Angel/Muhammad. Browsing integration makes small Member 2 changes described below; Member 4 files are not changed by the cart work. Saved prices are never trusted; missing/invalid price, unknown stock status or unavailable products cannot be added. Missing stock quantity uses the documented cap of 99. Restoring invalid/stale entries drops them and reports a notice; valid entries remain.

Browser storage is shared across tabs but is not a transaction system. Simultaneous edits can still overwrite each other. A production checkout needs server-side pricing, availability, persistence and concurrency controls.

## Verification

Run the dependency-free state tests from the repository root:

```sh
node --test modules/member3/tests/cart-state.test.cjs
```

Browser tests need Playwright and Chromium in the environment:

```sh
node modules/member3/tests/cart.browser.cjs
```

If provided by a separate runtime, set NODE_PATH to its node_modules. Optional PLAYWRIGHT_EXECUTABLE_PATH selects a Chrome executable; CART_SCREENSHOT writes a main-content screenshot. Tests serve local repository files using Playwright request routing and fixtures, rather than a deployed server.

Verification on 14 December 2026: five state tests and browser suite passed in Chrome 159.0.8154.59. Screenshot: `evidence/cart-milestone-mobile.png`. Keyboard tests cover remove/clear activation and focus recovery. Root font enlargement is a proxy, not actual browser zoom. WAVE, screen-reader announcements, real browser zoom, shared footer defects and catalogue integration remain outstanding; no whole-page conformance claim is made.

## Browsing integration — 15 December 2026

`cart-link.js` creates accessible navigation links using the same eligibility rules as cart state. Links sit outside product-card detail links, so buttons/links are not nested. The scoped cart-link.css is shared by the two browsing pages. These small Member 2 integration changes are on Rachel’s fork for Angel’s review; no teammate approval is claimed.

An Add to cart link navigates to `cart.html?add=P001`. The cart validates the requested ID, adds one pack and removes all add parameters using history.replaceState before mutating cart state. This prevents refresh from repeating the add, including when the request fails. Unknown, empty or multiple IDs produce a clear message without changing valid selections. Unrelated query parameters and the fragment are retained. A failed catalogue fetch leaves the request available for a later retry.

The navigation approach avoids needing two independent storage writers and works with the cart’s memory fallback when storage is denied. Such carts still cannot survive later page navigation; the cart explains that limitation. This is a prototype navigation action, not an order or payment. Backend/transactional behaviour remains out of scope.

Tests now cover keyboard catalogue-to-cart navigation, product-details-to-cart, reload protection, invalid/repeated request parameters, unavailable products and blocked-storage handoff. Set CART_INTEGRATION_SCREENSHOT when running the browser suite to capture the populated cart after browsing. WAVE, screen readers, actual browser zoom and deployed-site evaluation remain pending.

## Accessibility evaluation — 15 December 2026

See [ACCESSIBILITY_EVALUATION.md](ACCESSIBILITY_EVALUATION.md) for repeatable axe-core checks, keyboard/error assertions, raw evidence, the failed-then-passed storage-warning regression and remaining manual checks. `tests/cart.accessibility.cjs` additionally needs axe-core; its setup and optional output paths are documented there.

Cart main content has zero detected axe violations in five tested states. Whole-page checks identify shared footer contrast and overflow problems, plus a shared header label/name mismatch; these remain open for team review. This is not a whole-page conformance claim. If storage fails during use, the existing live action status now warns that selections are available for the current visit only.

## Local HTTP verification and report evidence — 15 December 2026

`node modules/member3/tests/cart.http.cjs` starts an ephemeral server bound to 127.0.0.1, serves actual repository files and closes the server/browser on completion. It needs the same Playwright/Chrome setup as the browser suite. Optional CART_HTTP_REPORT and CART_HTTP_SCREENSHOT write a JSON result and main-content image.

The real HTTP journey passed in Chrome 159: keyboard catalogue-to-cart, product-details handoff, shared header/footer loading, subtotal £3.14 and reload without duplicate additions. There were no observed failed file responses, page errors or cart CSP violations. No public deployment was evaluated. See evidence/cart-http-2026-12-15.json and [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md) for contribution boundaries and remaining report/submission work.
