"use strict";

// Shared state interface for future catalogue integration. No DOM dependency.
(function (root) {
    const KEY = "jarmCart:v1";
    function createCart(products, storage) {
        if (!Array.isArray(products) || !products.length) throw new Error("Product data is unavailable.");
        const catalogue = new Map();
        for (const product of products) {
            if (!product || typeof product.id !== "string" || !product.id.trim() || typeof product.name !== "string" || !product.name.trim() || catalogue.has(product.id)) {
                throw new Error("Product data is invalid.");
            }
            catalogue.set(product.id, product);
        }
        let items = new Map();
        let persistent = Boolean(storage);
        const issues = [];
        const pence = product => product?.currency === "GBP" && Number.isFinite(product.price) && product.price >= 0 && Number.isSafeInteger(Math.round(product.price * 100)) && product.price <= 100000
            ? Math.round(product.price * 100) : null;
        function limit(product) {
            if (!product || product.inStock !== true || pence(product) === null) return 0;
            return Number.isSafeInteger(product.stockQuantity) && product.stockQuantity >= 0 ? Math.min(product.stockQuantity, 99) : 99;
        }
        function validate(id, quantity) {
            const product = catalogue.get(id);
            if (!product) throw new Error("Choose a valid product.");
            const maximum = limit(product);
            if (!maximum) throw new Error(`${product.name} is unavailable and cannot be added.`);
            if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > maximum) throw new Error(`Enter a whole number from 1 to ${maximum} for ${product.name}.`);
            return product;
        }
        function quantity(raw) {
            // Do not accept empty strings, fractions, exponential notation or trailing text.
            return typeof raw === "string" && /^\d+$/.test(raw.trim()) ? Number(raw.trim()) : NaN;
        }
        function save() {
            if (!persistent) return;
            try {
                if (!items.size) storage.removeItem(KEY);
                else storage.setItem(KEY, JSON.stringify({version: 1, items: Array.from(items, ([productId, quantity]) => ({productId, quantity}))}));
            } catch { persistent = false; }
        }
        function restore() {
            if (!persistent) return;
            let raw;
            try { raw = storage.getItem(KEY); } catch { persistent = false; return; }
            items = new Map();
            if (raw === null) return;
            try {
                const saved = JSON.parse(raw);
                if (!saved || saved.version !== 1 || !Array.isArray(saved.items)) throw new Error("Invalid saved cart");
                for (const item of saved.items) {
                    try {
                        if (!item || items.has(item.productId)) throw new Error("Invalid saved item");
                        validate(item.productId, item.quantity);
                        items.set(item.productId, item.quantity);
                    } catch { issues.push("Some saved items were removed because their data, stock or quantity is no longer valid. Review your cart."); }
                }
            } catch { issues.push("The saved cart could not be read. A new empty cart has been started."); }
            save();
        }
        restore();
        return {
            products: () => Array.from(catalogue.values()),
            limit, pence, quantity,
            add(id, amount) { validate(id, amount); const next = (items.get(id) || 0) + amount; validate(id, next); items.set(id, next); save(); },
            update(id, amount) { if (!items.has(id)) throw new Error("This product is no longer in your cart."); validate(id, amount); items.set(id, amount); save(); },
            remove(id) { items.delete(id); save(); },
            clear() { items.clear(); save(); },
            lines: () => Array.from(items, ([id, quantity]) => ({product: catalogue.get(id), quantity, totalPence: pence(catalogue.get(id)) * quantity})),
            total: () => Array.from(items).reduce((sum, [id, amount]) => sum + pence(catalogue.get(id)) * amount, 0),
            isPersistent: () => persistent,
            notices() { return Array.from(new Set(issues.splice(0))); },
            reload: restore
        };
    }
    const api = {KEY, createCart};
    if (typeof module !== "undefined" && module.exports) module.exports = api;
    else root.JarmCart = api;
})(typeof window !== "undefined" ? window : globalThis);
