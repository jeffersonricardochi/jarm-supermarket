// Run with Playwright and axe-core available; see README.md for dependency paths.
const {chromium} = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../..');
const axePath = process.env.AXE_CORE_PATH || require.resolve('axe-core/axe.min.js');
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

(async () => {
    const browser = await chromium.launch({headless: true, ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH ? {executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH} : {})});
    try {
        const context = await browser.newContext();
        await context.route('http://jarm.test/**', async route => {
            const file = path.join(root, new URL(route.request().url()).pathname);
            if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return route.fulfill({status: 404, body: 'Not found'});
            const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4'};
            return route.fulfill({body: fs.readFileSync(file), contentType: types[path.extname(file)] || 'application/octet-stream'});
        });
        const page = await context.newPage();
        await page.goto('http://jarm.test/modules/member3/cart.html');
        await page.waitForFunction(() => !document.querySelector('#cart-controls').disabled);
        await page.locator('footer').waitFor();
        await page.evaluate(fs.readFileSync(axePath, 'utf8'));
        const scans = [];
        async function scan(state, wholePage = false) {
            const results = await page.evaluate(async ({tags, wholePage}) => axe.run(wholePage ? document : {include: [['#main-content']]}, {runOnly: {type: 'tag', values: tags}}), {tags, wholePage});
            scans.push({state, scope: wholePage ? 'whole page including shared header/footer' : 'Member 3 main content', tool: results.testEngine, violations: results.violations, incomplete: results.incomplete, passes: results.passes.map(rule => rule.id)});
        }
        await scan('empty');
        // Keyboard skip link and missing-product error must target useful controls.
        await page.keyboard.press('Tab');
        assert.equal(await page.locator('.cart-skip').evaluate(el => el === document.activeElement), true);
        await page.keyboard.press('Enter');
        assert.equal(await page.locator('main').evaluate(el => el === document.activeElement), true);
        await page.getByRole('button', {name: 'Add to cart', exact: true}).click();
        assert.equal(await page.locator('#cart-product').getAttribute('aria-invalid'), 'true');
        assert.equal(await page.locator('#cart-product').evaluate(el => el === document.activeElement), true);
        await scan('missing product error');
        await page.selectOption('#cart-product', 'P001');
        await page.getByRole('button', {name: 'Add to cart', exact: true}).click();
        await scan('populated');
        await scan('populated', true);
        await page.fill('#quantity-P001', '1.5');
        await page.getByRole('button', {name: 'Update quantity for Red Apples', exact: true}).click();
        assert.equal(await page.locator('#quantity-P001').getAttribute('aria-invalid'), 'true');
        assert.equal(await page.locator('#quantity-P001').evaluate(el => el === document.activeElement), true);
        assert.match(await page.locator('#error-P001').textContent(), /whole number/);
        await scan('invalid quantity error');
        const layouts = [];
        for (const width of [320, 768, 1280]) {
            await page.setViewportSize({width, height: 800});
            for (const text of ['100%', '200%']) {
                await page.locator('html').evaluate((el, value) => el.style.fontSize = value, text);
                layouts.push(await page.evaluate(({width, text}) => ({width, text, mainFits: document.querySelector('main').scrollWidth <= document.querySelector('main').clientWidth, pageFits: document.documentElement.scrollWidth <= innerWidth, pageWidth: document.documentElement.scrollWidth}), {width, text}));
            }
        }
        // Storage may become unavailable after a successful initial read. The
        // live action result must explain the loss, while retaining the cart.
        await page.evaluate(() => {Storage.prototype.setItem = () => {throw new Error('Storage quota exceeded');};});
        await page.getByRole('button', {name: 'Add to cart', exact: true}).click();
        const storageFailure = {
            selectionRetained: await page.locator('#quantity-P001').inputValue() === '2',
            liveWarning: /browser storage is unavailable/i.test(await page.locator('#cart-status').textContent()),
            visibleWarning: /visit only/.test(await page.locator('#cart-persistence').textContent())
        };
        await scan('storage write failure');
        if (process.env.CART_A11Y_SCREENSHOT) {
            await page.setViewportSize({width: 768, height: 900});
            await page.locator('html').evaluate(el => el.style.fontSize = '100%');
            await page.locator('main').screenshot({path: process.env.CART_A11Y_SCREENSHOT});
        }
        const evidence = {testedAt: new Date().toISOString(), browser: await browser.version(), method: 'Local repository files served through Playwright routing; no deployed server. Root text resizing is not browser zoom. Automated results do not establish WCAG conformance.', tags, scans, layouts, storageFailure};
        if (process.env.CART_A11Y_REPORT) fs.writeFileSync(process.env.CART_A11Y_REPORT, JSON.stringify(evidence, null, 2) + '\n');
        for (const result of scans) console.log(`${result.state} / ${result.scope}: ${result.violations.length} violation rules; ${result.incomplete.length} rules need review`);
        console.log('Layout:', JSON.stringify(layouts));
        assert.ok(scans.filter(scan => scan.scope === 'Member 3 main content').every(scan => scan.violations.length === 0), 'Review cart accessibility violations in the report');
        assert.ok(layouts.every(layout => layout.mainFits), 'Cart main content must fit at all tested sizes');
        assert.ok(Object.values(storageFailure).every(Boolean), 'A failed storage write must retain selections and provide a live persistence warning');
        console.log('PASS: skip link, field errors/focus, scoped axe checks and main-content text resizing. Shared-layout findings remain recorded separately.');
    } finally { await browser.close(); }
})().catch(error => {console.error(error); process.exitCode = 1;});
