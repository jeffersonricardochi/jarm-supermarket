const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..');
const products=JSON.parse(fs.readFileSync(path.join(root,'assets/data/products.json')));
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH}:{})});
 try {
 const context=await browser.newContext(); let fail=false; const errors=[];
 await context.route('http://jarm.test/**',async route=>{
  const pathname=new URL(route.request().url()).pathname;
  if(pathname==='/assets/data/products.json') return route.fulfill({status:fail?503:200,contentType:'application/json',body:JSON.stringify(products)});
  const file=path.join(root,pathname);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()) return route.fulfill({status:404,body:'Not found'});
  const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.mp4':'video/mp4'};
  await route.fulfill({body:fs.readFileSync(file),contentType:mime[path.extname(file)]||'application/octet-stream'});
 });
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 const url='http://jarm.test/modules/member3/cart.html';
 const loaded=()=>page.waitForFunction(()=>!document.querySelector('#cart-controls').disabled);
 await page.goto(url);await loaded();
 assert.equal(await page.locator('#cart-empty').isVisible(),true);
 await page.selectOption('#cart-product','P001');await page.fill('#cart-quantity','2');await page.getByRole('button',{name:'Add to cart',exact:true}).click();
 assert.equal(await page.locator('#cart-total').textContent(),'£3.78');
 await page.fill('#quantity-P001','3');await page.getByRole('button',{name:'Update quantity for Red Apples',exact:true}).click();
 assert.equal(await page.locator('#cart-total').textContent(),'£5.67');
 assert.equal(await page.locator('#quantity-P001').evaluate(el=>el===document.activeElement),true);
 await page.fill('#quantity-P001','1.5');await page.getByRole('button',{name:'Update quantity for Red Apples',exact:true}).click();
 assert.match(await page.locator('#error-P001').textContent(),/whole number/);assert.equal(await page.locator('#cart-total').textContent(),'£5.67');
 await page.reload();await loaded();assert.equal(await page.locator('#quantity-P001').inputValue(),'3');
 await page.selectOption('#cart-product','P002');await page.fill('#cart-quantity','1');await page.getByRole('button',{name:'Add to cart',exact:true}).click();
 await page.getByRole('button',{name:'Remove Red Apples from cart',exact:true}).focus();await page.keyboard.press('Enter');
 assert.equal(await page.locator('#quantity-P002').evaluate(el=>el===document.activeElement),true);assert.equal(await page.locator('#cart-total').textContent(),'£1.25');
 // Changes in another tab must update the visible cart.
 const other=await context.newPage();await other.goto(url);await other.waitForFunction(()=>!document.querySelector('#cart-controls').disabled);
 await other.selectOption('#cart-product','P001');await other.getByRole('button',{name:'Add to cart',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#cart-total').textContent==='£3.14');
 await other.close();
 for(const width of [1280,768,320]) {
  await page.setViewportSize({width,height:800});
  for(const size of ['100%','200%']) {
   await page.locator('html').evaluate((el,s)=>el.style.fontSize=s,size);
   assert.equal(await page.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth),true,`${width} / ${size}`);
  }
 }
 await page.locator('html').evaluate(el=>el.style.fontSize='100%');
 if(process.env.CART_SCREENSHOT) await page.locator('main').screenshot({path:process.env.CART_SCREENSHOT});
 await page.locator('#cart-clear').focus();await page.keyboard.press('Space');
 assert.equal(await page.locator('#cart-product').evaluate(el=>el===document.activeElement),true);
 assert.equal(await page.locator('#cart-empty').isVisible(),true);
 // Malformed storage is recoverable and clearly reported.
 await page.evaluate(()=>localStorage.setItem('jarmCart:v1','broken'));await page.reload();await loaded();
 assert.match(await page.locator('#cart-notice').textContent(),/could not be read/);
 await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})});
 await page.reload();await loaded();assert.match(await page.locator('#cart-persistence').textContent(),/visit only/);
 await page.selectOption('#cart-product','P001');await page.getByRole('button',{name:'Add to cart',exact:true}).click();assert.equal(await page.locator('#cart-total').textContent(),'£1.89');
 fail=true;await page.reload();await page.waitForFunction(()=>document.querySelector('#cart-status').textContent.includes('could not be loaded'));
 assert.equal(await page.locator('#cart-controls').evaluate(el=>el.disabled),true);
 assert.deepEqual(errors,[]);
 console.log('PASS: add/update/totals, invalid quantity, reload, keyboard remove/clear and focus, cross-tab update, 320/768/1280px with enlarged root text, corrupt/blocked storage and HTTP failure.');
 console.log('Browser:',await browser.version());
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
