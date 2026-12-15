"use strict";
(async function initialiseCart() {
    const get = id => document.getElementById(id);
    const controls = get("cart-controls"), productSelect = get("cart-product"), amount = get("cart-quantity");
    const status = get("cart-status"), list = get("cart-items");
    const money = pence => new Intl.NumberFormat("en-GB", {style: "currency", currency: "GBP"}).format(pence / 100);
    try {
        const response = await fetch("../../assets/data/products.json");
        if (!response.ok) throw new Error("Products unavailable");
        let storage;
        try { storage = window.localStorage; } catch { storage = null; }
        const cart = JarmCart.createCart(await response.json(), storage);
        let wasPersistent = cart.isPersistent();
        for (const product of cart.products()) {
            const option = document.createElement("option");
            option.value = product.id;
            option.disabled = cart.limit(product) === 0;
            option.textContent = `${product.name} — ${cart.pence(product) === null ? "Price unavailable" : money(cart.pence(product))} / ${product.size || "Pack size not specified"}${option.disabled ? " (unavailable)" : ""}`;
            productSelect.append(option);
        }
        function render(message = "") {
            list.replaceChildren();
            const lines = cart.lines();
            for (const {product, quantity, totalPence} of lines) {
                const item = document.createElement("li");
                const heading = document.createElement("h3"); heading.textContent = product.name;
                const price = document.createElement("p"); price.className = "cart-line-price";
                price.textContent = `${money(cart.pence(product))} per pack (${product.size || "size not specified"}) · Line total: ${money(totalPence)}`;
                const form = document.createElement("form"); form.noValidate = true;
                const label = document.createElement("label");
                const input = document.createElement("input");
                input.id = `quantity-${product.id}`; label.htmlFor = input.id; label.textContent = `Quantity for ${product.name}`;
                input.type = "number"; input.min = "1"; input.max = String(cart.limit(product)); input.step = "1"; input.value = quantity;
                const error = document.createElement("p"); error.id = `error-${product.id}`; error.className = "cart-error";
                input.setAttribute("aria-describedby", error.id);
                const update = document.createElement("button"); update.type = "submit"; update.textContent = "Update quantity"; update.setAttribute("aria-label", `Update quantity for ${product.name}`);
                const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "Remove"; remove.setAttribute("aria-label", `Remove ${product.name} from cart`);
                const actions = document.createElement("div"); actions.className = "cart-line-actions"; actions.append(input, update, remove);
                form.append(label, actions, error); item.append(heading, price, form); list.append(item);
                form.addEventListener("submit", event => {
                    event.preventDefault();
                    try {
                        cart.update(product.id, cart.quantity(input.value));
                        render(`${product.name} quantity updated. Subtotal ${money(cart.total())}.`);
                        get(input.id).focus();
                    } catch (problem) {
                        input.setAttribute("aria-invalid", "true"); error.textContent = problem.message; status.textContent = problem.message; input.focus();
                    }
                });
                remove.addEventListener("click", () => {
                    const index = cart.lines().findIndex(line => line.product.id === product.id);
                    cart.remove(product.id); render(`${product.name} removed. Subtotal ${money(cart.total())}.`);
                    const next = list.querySelectorAll("input");
                    (next[Math.min(index, next.length - 1)] || productSelect).focus();
                });
            }
            get("cart-empty").hidden = lines.length > 0;
            get("cart-summary").hidden = lines.length === 0;
            get("cart-total").textContent = money(cart.total());
            const persistent = cart.isPersistent();
            const persistenceLost = wasPersistent && !persistent;
            wasPersistent = persistent;
            get("cart-persistence").textContent = persistent ? "Your cart is saved in this browser. Clear it when finished on a shared device." : "Your cart is available for this visit only. Browser storage is unavailable; reloading may lose your selections.";
            get("cart-notice").textContent = cart.notices().join(" ");
            status.textContent = message || "Products loaded. Your cart is ready.";
            if (persistenceLost) status.textContent += " Browser storage is unavailable. Your cart is now available for this visit only; reloading may lose your selections.";
        }
        get("cart-add").addEventListener("submit", event => {
            event.preventDefault();
            get("add-error").textContent = "";
            productSelect.removeAttribute("aria-invalid"); amount.removeAttribute("aria-invalid");
            try {
                cart.add(productSelect.value, cart.quantity(amount.value));
                const name = cart.products().find(product => product.id === productSelect.value).name;
                render(`${name} added to cart. Subtotal ${money(cart.total())}.`);
            } catch (problem) {
                const input = productSelect.value ? amount : productSelect;
                input.setAttribute("aria-invalid", "true"); get("add-error").textContent = problem.message; status.textContent = problem.message; input.focus();
            }
        });
        get("cart-clear").addEventListener("click", () => {
            cart.clear(); render("All products cleared. Your cart is empty."); productSelect.focus();
        });
        window.addEventListener("storage", event => {
            if ((event.key === JarmCart.KEY || event.key === null) && cart.isPersistent()) {
                const hadFocus = list.contains(document.activeElement) || document.activeElement === get("cart-clear");
                cart.reload(); render("Your cart was updated in another tab. Review the items and subtotal.");
                if (hadFocus) productSelect.focus();
            }
        });
        controls.disabled = false;
        const incoming = new URL(window.location.href);
        const requests = incoming.searchParams.getAll("add");
        if (requests.length) {
            // Consume before changing state: reload/back must not repeat an add.
            incoming.searchParams.delete("add");
            window.history.replaceState(window.history.state, "", incoming.pathname + incoming.search + incoming.hash);
            try {
                if (requests.length !== 1 || !requests[0]) throw new Error("Choose one valid product to add.");
                cart.add(requests[0], 1);
                const product = cart.products().find(item => item.id === requests[0]);
                render(`${product.name} added to cart. Subtotal ${money(cart.total())}.`);
            } catch (problem) {
                render(`The requested product could not be added. ${problem.message}`);
            }
        } else render();
    } catch (error) {
        controls.disabled = true;
        get("cart-empty").textContent = "Cart contents cannot be shown until product information loads.";
        status.textContent = "Products could not be loaded. Reload this page to try again, or continue browsing below.";
        console.error("Unable to load cart:", error);
    }
})();
