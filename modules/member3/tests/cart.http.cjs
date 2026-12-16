// Exercise real HTTP requests and the page's CSP, rather than request fixtures.
const {chromium} = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../../..');
const types = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4'};

(async () => {
    const server = http.createServer((request, response) => {
        const file = path.resolve(root, '.' + new URL(request.url, 'http://localhost').pathname);
        if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
            response.writeHead(404); response.end('Not found'); return;
        }
        response.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'});
        fs.createReadStream(file).pipe(response);
    });
    let browser;
    try {
        await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
        const base = `http://127.0.0.1:${server.address().port}`;
        browser = await chromium.launch({headless: true, ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH ? {executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH} : {})});
        const page = await browser.newPage({viewport: {width: 1280, height: 900}});
        const pageErrors = [], badResponses = [], violations = [];
        page.on('pageerror', error => pageErrors.push(error.message));
        page.on('response', response => {
            if (response.url().startsWith(base) && response.status() >= 400) badResponses.push({path: new URL(response.url()).pathname, status: response.status()});
        });
        await page.addInitScript(() => {
            window.cspFailures = [];
            document.addEventListener('securitypolicyviolation', event => window.cspFailures.push({directive: event.violatedDirective, blocked: event.blockedURI}));
        });
        await page.goto(base + '/modules/member2/catalogue.html');
        const apple = page.locator('a[href="product.html?id=P001"]');
        await apple.waitFor();
        assert.equal(await page.locator('.cart-entry-link, a[href*="cart.html?add="]').count(), 0);
        await apple.press('Enter');
        const add = page.getByRole('link', {name: /^Add to cart: Red Apples/});
        await add.waitFor();
        assert.equal(await page.locator('.cart-entry-link').count(), 1);
        assert.equal(await page.locator('.product-facts + #product-cart-action a').count(), 1);
        await add.press('Enter');
        await page.waitForURL('**/modules/member3/cart.html');
        await page.waitForFunction(() => !document.querySelector('#cart-controls').disabled);
        await page.locator('header').waitFor(); await page.locator('footer').waitFor();
        assert.equal(await page.locator('#quantity-P001').inputValue(), '1');
        assert.equal(await page.locator('#cart-total').textContent(), '£1.89');
        violations.push(...await page.evaluate(() => window.cspFailures));
        await page.goto(base + '/modules/member2/product.html?id=P002');
        await page.getByRole('link', {name: /^Add to cart: Bananas/}).click();
        await page.waitForURL('**/modules/member3/cart.html');
        await page.waitForFunction(() => document.querySelector('#cart-total').textContent === '£3.14');
        await page.reload();
        await page.waitForFunction(() => document.querySelector('#cart-total').textContent === '£3.14');
        assert.equal(await page.locator('#quantity-P002').inputValue(), '1');
        if (process.env.CART_HTTP_SCREENSHOT) await page.locator('main').screenshot({path: process.env.CART_HTTP_SCREENSHOT});
        const result = {testedAt: new Date().toISOString(), browser: await browser.version(), serving: 'Ephemeral local HTTP server, repository root, real file requests; no public deployment evaluated', checks: ['keyboard catalogue-to-product-to-cart', 'product-details-to-cart', 'shared layout loaded', 'subtotal £3.14', 'reload retains quantities without duplicate add'], pageErrors, badResponses, cartCspViolations: [...violations, ...await page.evaluate(() => window.cspFailures)]};
        if (process.env.CART_HTTP_REPORT) fs.writeFileSync(process.env.CART_HTTP_REPORT, JSON.stringify(result, null, 2) + '\n');
        assert.deepEqual(result.pageErrors, []);
        assert.deepEqual(result.badResponses, []);
        assert.deepEqual(result.cartCspViolations, []);
        console.log('PASS: real HTTP browsing/cart journey, reload, shared layout, successful file responses and no observed cart CSP violations.');
        console.log('Browser:', result.browser);
    } finally {
        if (browser) await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
})().catch(error => {console.error(error); process.exitCode = 1;});
