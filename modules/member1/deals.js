let allDeals = [];

/** Initialize page after DOM is loaded */
document.addEventListener("DOMContentLoaded", () => {
    loadDeals();

    const filterForm = document.getElementById("deals-filter-form");
    if (filterForm) {
        filterForm.addEventListener("change", applyFilters);
    }

    const resetBtn = document.getElementById("reset-filters-btn");
    if (resetBtn) {
        resetBtn.addEventListener("click", resetFilters);
    }
});

async function loadDeals() {
    updateCartSummary();
    const grid = document.getElementById("deals-grid");
    if (!grid) return;

    try {
        const response = await fetch("../../assets/data/products.json");
        if (!response.ok) throw new Error("Unable to load deals");

        const products = await response.json();

        allDeals = products.filter(product => product.dealType);

        renderDeals(allDeals);
    } catch (error) {
        grid.innerHTML = "";
        const msg = document.createElement("p");
        msg.textContent = "Unable to load deals right now. Please try again later.";
        grid.appendChild(msg);
    }
}

function renderDeals(dealsList) {
    const grid = document.getElementById("deals-grid");

    grid.innerHTML = "";

    if (dealsList.length === 0) {
        const emptyBox = document.createElement("div");
        const msg = document.createElement("p");
        msg.textContent = "No deals matched your selected filters.";

        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.textContent = "Reset Filters";
        resetBtn.addEventListener("click", resetFilters);

        emptyBox.append(msg, resetBtn);
        grid.appendChild(emptyBox);
        return;
    }

    dealsList.forEach(product => {
        const article = document.createElement("article");
        article.className = "deal-card";

        // Image and caption
        const figure = document.createElement("figure");
        const img = document.createElement("img");
        img.src = product.image;
        img.alt = product.name;

        const caption = document.createElement("figcaption");
        figure.append(img, caption);

        // Product title
        const title = document.createElement("h3");
        title.textContent = product.name;

        // Prices according to deal type
        const priceContainer = document.createElement("div");
        priceContainer.className = "price-box";

        let finalPrice = product.price;

    
        if (product.dealType === "50-off") {
            caption.textContent = "50% OFF";
            finalPrice = product.price / 2;

            // replace the old price with the new one
            const oldPrice = document.createElement("p");
            oldPrice.className = "old-price";
            oldPrice.textContent = `£${product.price.toFixed(2)}`;

            const dealPrice = document.createElement("p");
            dealPrice.className = "deal-price";
            dealPrice.textContent = `£${finalPrice.toFixed(2)}`;

            priceContainer.append(oldPrice, dealPrice);

        } else if (product.dealType === "2x1") {
            caption.textContent = "2x1 DEAL";

            // Add aclaration of the deal and the price for one unit
            const dealPrice = document.createElement("p");
            dealPrice.className = "deal-price";
            dealPrice.textContent = `£${product.price.toFixed(2)}`;

            const promoNote = document.createElement("p");
            promoNote.className = "promo-note";
            promoNote.textContent = "Get 2 for the price of 1";

            priceContainer.append(dealPrice, promoNote);

        } else if (product.dealType === "free-shipping") {
            caption.textContent = "FREE SHIPPING";

            // Aclaration same price but with free shipping included
            const dealPrice = document.createElement("p");
            dealPrice.className = "deal-price";
            dealPrice.textContent = `£${product.price.toFixed(2)}`;

            const promoNote = document.createElement("p");
            promoNote.className = "promo-note";
            promoNote.textContent = "Free delivery included";

            priceContainer.append(dealPrice, promoNote);
        }

        // Add to Cart button
        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.textContent = "Add to Cart";
        addBtn.addEventListener("click", () => addToCart(product, finalPrice, addBtn));

        article.append(figure, title, priceContainer, addBtn);
        grid.appendChild(article);
    });
}

function applyFilters() {
    const checkedDiscounts = Array.from(
        document.querySelectorAll('input[name="discount"]:checked')
    ).map(cb => cb.value);

    const checkedPrices = Array.from(
        document.querySelectorAll('input[name="price"]:checked')
    ).map(cb => cb.value);

    const filtered = allDeals.filter(product => {
        const matchesDiscount =
            checkedDiscounts.length === 0 || checkedDiscounts.includes(product.dealType);

        // giving the effective price according to the deal type, for price filtering
        const effectivePrice = product.dealType === "50-off" ? product.price / 2 : product.price;

        let matchesPrice = checkedPrices.length === 0;
        if (checkedPrices.includes("under-1") && effectivePrice < 1) matchesPrice = true;
        if (checkedPrices.includes("1-to-5") && effectivePrice >= 1 && effectivePrice <= 5) matchesPrice = true;
        if (checkedPrices.includes("over-5") && effectivePrice > 5) matchesPrice = true;

        return matchesDiscount && matchesPrice;
    });

    renderDeals(filtered);
}

function resetFilters() {
    const form = document.getElementById("deals-filter-form");
    if (form) form.reset();
    renderDeals(allDeals);
}

function addToCart(product, finalPrice, button) {
    const cart = JSON.parse(localStorage.getItem("jarm_cart")) || [];
    const existing = cart.find(item => item.id === product.id);

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: Number(finalPrice.toFixed(2)),
            deal: product.dealType,
            image: product.image,
            quantity: 1
        });
    }

    localStorage.setItem("jarm_cart", JSON.stringify(cart));

    updateCartSummary();

    const originalText = button.textContent;
    button.textContent = "Added!";
    setTimeout(() => {
        button.textContent = originalText;
    }, 1000);
}

function updateCartSummary() {
    const list = document.getElementById("deals-cart-list");
    const countBadge = document.getElementById("deals-cart-count");
    if (!list || !countBadge) return;

    const cart = JSON.parse(localStorage.getItem("jarm_cart")) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    countBadge.textContent = totalItems;

    list.innerHTML = "";

    if (cart.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.textContent = "No items added yet.";
        list.appendChild(emptyLi);
        return;
    }

    cart.forEach(item => {
        const li = document.createElement("li");
        li.className = "basket-item";

        const text = document.createElement("span");
        text.textContent = `${item.quantity}x ${item.name} (£${(item.price * item.quantity).toFixed(2)})`;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "remove-item-button";
        removeBtn.textContent = "✕";
        removeBtn.setAttribute("aria-label", `Remove ${item.name} from basket`);
        removeBtn.addEventListener("click", () => removeFromCart(item.id));

        li.append(text, removeBtn);
        list.appendChild(li);
    });
}

function removeFromCart(productId) {
    let cart = JSON.parse(localStorage.getItem("jarm_cart")) || [];
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem("jarm_cart", JSON.stringify(cart));
    updateCartSummary();
}
