# Cart accessibility evaluation — 15 December 2026

## Scope and method

Evaluated Rachel's Member 3 cart after merged fork PR #3 (`0b1d929`). The follow-up change adds a live warning when saving becomes unavailable during use. Tests use Playwright, headless Chrome 159.0.8154.59 and axe-core 4.14.1. Repository files are served through request routing at a test origin; this is not a deployed-server test. axe-core was installed outside the project and is a test tool only.

Raw evidence: [cart-accessibility-2026-12-15.json](evidence/cart-accessibility-2026-12-15.json). Screenshot: [cart-storage-warning.png](evidence/cart-storage-warning.png), showing only cart main content. The JSON records the scan time, tool version, rule tags, violations, checks needing review, passed rule IDs and layout measurements.

axe tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` and `best-practice`. These tags select available rules; they do not cover every WCAG requirement. Automated checks and browser assertions do not establish conformance. W3C explains that human judgement remains necessary in [Selecting Web Accessibility Evaluation Tools](https://www.w3.org/WAI/test-evaluate/tools/selecting/).

## Cart results and refinement

| Check | Observed result | Interpretation |
| --- | --- | --- |
| axe: empty, missing-product error, populated, invalid-quantity error and failed-storage-write states | Zero violation rules and zero incomplete rules in each main-content scan | No issues detected by the selected rules in these five states; screen-reader and manual visual evaluation remain necessary. |
| Keyboard skip link | First Tab reaches the link; Enter focuses main content | Supports bypassing shared navigation, related to WCAG 2.4.1. |
| Invalid add/update | The relevant field receives focus and `aria-invalid`; an associated inline message identifies the problem | Missing-product and fractional-quantity errors are tested, related to WCAG 3.3.1/3.3.2. |
| Loss of storage during use | Before the fix: items retained and visible warning present, but live status reported only add success. Regression failed. After the fix: all three assertions pass | The existing `role=status` now includes the persistence warning on transition to memory-only operation. It does not move focus. This addresses the feedback gap related to WCAG 4.1.3; actual speech output is still untested. |
| Cart layout | Main content fits at 320, 768 and 1280 CSS px, with root font sizes 100% and 200% | Evidence for the tested layouts only. Root text resizing does not substitute for browser zoom or a complete reflow assessment. |
| Existing functional regression | Five state tests and browsing/cart browser suite pass | Quantities, totals, restoration, keyboard remove/clear and focus recovery, cross-tab changes and browsing handoff continue to work. |

The storage regression overrides `Storage.prototype.setItem` after the initial successful load to simulate a quota/access failure. A second pack remains in memory with quantity 2 and subtotal £3.78. The action's live status warns that storage is unavailable and reload may lose selections. This verifies the DOM update and retained state, not an assistive technology's announcement.

## Whole-page findings for team review

The populated whole-page scan reports **two violation rules affecting 14 elements**, plus three rule categories needing review. These findings are outside the cart main content and remain open; no shared files were changed in this milestone.

| Area / suggested reviewer | Finding and evidence | Proposed follow-up |
| --- | --- | --- |
| Shared footer / Jefferson | `color-contrast`: 13 text elements. Example ratios: red on pale green 3.59:1; red on orange 2.02:1; red on purple 2.35:1; red on green 1.28:1 | Review the shared palette against WCAG 1.4.3; preserve readable text and focus indicators. Retest every affected element. |
| Shared header / Angel | `label-content-name-mismatch`: `.brand`. Its accessible name is "JARM Supermarket home", while visible text also includes "Freshness at your doorstep." | Review the link's visible label and accessible name together for WCAG 2.5.3, especially speech-input use. |
| Shared footer layout / Jefferson | At 320px the document is 790px wide; at 768px it is 1014px wide. Cart main content fits in both. The footer has a fixed-width newsletter and nonwrapping columns | Make the shared layout responsive and repeat whole-page tests. Relates to WCAG 1.4.10; the current tests do not establish compliance with that criterion. |
| Shared footer / Jefferson | axe needs review for SVG contrast, a social link's label/name and video captions | Inspect the graphics and intended link labels. Listen to the actual video before deciding what captions, transcript or other media alternatives are required. No media compliance conclusion is made. |
| Newsletter / Jefferson | Source inspection: name/email fields have placeholders but no persistent visible labels; axe did not flag a missing accessible name | Add visible labels and inspect accessible names/instructions manually. A tool pass does not settle usability or WCAG 3.3.2. |

Criteria above refer to [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/). The live-message rationale follows [Understanding SC 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Shared findings are documented for coordination; no teammate acknowledgement or remediation is claimed.

## Remaining manual evaluation

These checks are **pending**, with no result or completion claimed. Record actual browser/assistive-technology versions, findings, refinements and retests when performed.

- **WAVE:** inspect empty, populated and error states including shared components; record errors, contrast errors and alerts with interpretation. axe results are not WAVE results.
- **VoiceOver or NVDA:** navigate headings and product controls; add, update, submit an invalid quantity, remove and clear. Confirm concise announcements, useful error descriptions and predictable focus. Include unavailable storage and external-tab updates.
- **Real browser zoom:** test at 200% and 400%, including the shared header/footer, cart controls, focused elements and navigation. Record viewport/zoom separately from root font resizing.
- **Visual keyboard review:** check visible focus and logical Tab/Shift+Tab order throughout the page; inspect long product names and text spacing. Browser focus assertions cover selected interactions, not the entire journey.
- **Final deployment:** repeat the browsing-to-cart journey with the final merged team site and its actual serving paths/CSP. A subsequent real local HTTP test passed (see below), but public deployment configuration is still untested.
- **Report:** use these actual findings and the failed-then-passed storage regression; identify shared defects and pending manual work clearly.

### Subsequent HTTP check

On 15 December, tests/cart.http.cjs passed against a temporary real HTTP server with actual file requests. It checked both browsing entry points, shared header/footer loading, £3.14 subtotal, reload protection, observed HTTP failures, page errors and cart CSP violations. Results and a main-content image are in evidence/cart-http-2026-12-15.json and evidence/cart-http-journey.png. This closes the local HTTP gap; WAVE, assistive technology, actual zoom and final deployment checks remain pending.

## Reproduce

Install `playwright` and `axe-core` in your test environment, with a compatible Chromium/Chrome. No production scripts import axe. From the repository root:

```sh
node --test modules/member3/tests/cart-state.test.cjs
node modules/member3/tests/cart.browser.cjs
CART_A11Y_REPORT=/tmp/cart-a11y.json node modules/member3/tests/cart.accessibility.cjs
```

If dependencies are outside normal module resolution, set `NODE_PATH` for Playwright and `AXE_CORE_PATH` to the absolute path of `axe-core/axe.min.js`. `PLAYWRIGHT_EXECUTABLE_PATH` can select installed Chrome. `CART_A11Y_SCREENSHOT` optionally captures main content. The accessibility suite fails on cart main-content violations, overflow or failed interaction assertions; shared findings remain visible in the report rather than being silently excluded.

### Product details revision on 16 December

The revised keyboard test activates the catalogue product link with Enter, then activates the single Add to cart link below availability. It checks right alignment at 320 and 1280 CSS pixels. The [local HTTP run](evidence/cart-http-2026-12-16.json) passed. Cart axe results were unchanged. Those scans do not assess the product details page.
