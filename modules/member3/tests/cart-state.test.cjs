const test = require('node:test');
const assert = require('node:assert/strict');
const {createCart, KEY} = require('../cart-state.js');
const products = require('../../../assets/data/products.json');
function memory(initial = {}) {
 const data = new Map(Object.entries(initial));
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
}
test('adds and updates with integer-pence totals; removal clears totals',()=>{
 const cart=createCart(products,null);
 cart.add('P001',2); cart.add('P002',1); assert.equal(cart.total(),503);
 cart.add('P001',1); assert.equal(cart.lines()[0].quantity,3);
 cart.update('P001',1); assert.equal(cart.total(),314);
 cart.remove('P002'); assert.equal(cart.total(),189); cart.clear(); assert.equal(cart.total(),0);
});
test('rejects invalid quantities and stock overflow without mutating valid state',()=>{
 const cart=createCart(products,null); cart.add('P001',1);
 for(const raw of ['', '1.5','-1','1e2','2abc','Infinity']) assert.ok(Number.isNaN(cart.quantity(raw)));
 for(const amount of [0,-1,1.5,NaN,Infinity,36]) assert.throws(()=>cart.update('P001',amount));
 assert.throws(()=>cart.add('P001',35)); assert.throws(()=>cart.add('UNKNOWN',1));
 assert.equal(cart.total(),189);
});
test('persistence stores IDs and quantities only; clearing preserves other site state',()=>{
 const storage=memory({catalogueFilters:'keep'}); const cart=createCart(products,storage);
 cart.add('P001',2);
 assert.deepEqual(JSON.parse(storage.getItem(KEY)),{version:1,items:[{productId:'P001',quantity:2}]});
 assert.equal(createCart(products,storage).total(),378);
 cart.clear(); assert.equal(storage.getItem(KEY),null); assert.equal(storage.getItem('catalogueFilters'),'keep');
});
test('malformed and invalid saved items are reported; prices come from current catalogue',()=>{
 let cart=createCart(products,memory({[KEY]:'broken'})); assert.equal(cart.total(),0); assert.equal(cart.notices().length,1);
 const storage=memory({[KEY]:JSON.stringify({version:1,items:[{productId:'P001',quantity:2,price:0},{productId:'P001',quantity:2},{productId:'UNKNOWN',quantity:1},{productId:'P002',quantity:-1}]})});
 cart=createCart(products,storage);assert.equal(cart.total(),378);assert.equal(cart.notices().length,1);
 const changed=products.map(p=>({...p,inStock:p.id==='P001'?false:p.inStock}));
 assert.equal(createCart(changed,storage).total(),0);
});
test('storage denial falls back to memory; missing stock capped at 99 and missing price unavailable',()=>{
 const storage={getItem:()=>null,setItem:()=>{throw Error('denied')},removeItem:()=>{throw Error('denied')}};
 const cart=createCart(products,storage);cart.add('P001',1);assert.equal(cart.total(),189);assert.equal(cart.isPersistent(),false);
 const fixture=[{id:'A',name:'Example',currency:'GBP',price:0.10,inStock:true},{id:'B',name:'Missing price',inStock:true}];
 const second=createCart(fixture,null);second.add('A',99);assert.equal(second.total(),990);assert.throws(()=>second.add('A',1));assert.throws(()=>second.add('B',1));
});
