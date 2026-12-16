"use strict";

// A navigation handoff keeps one cart instance responsible for updates, even
// when storage is blocked. The receiving page consumes the request once.
window.createCartLink = function createCartLink(product) {
    const eligible = JarmCart.createCart([product], null).limit(product) > 0;
    const element = document.createElement(eligible ? "a" : "span");
    element.className = "cart-entry-link";
    if (eligible) {
        element.href = "../member3/cart.html?add=" + encodeURIComponent(product.id);
        element.textContent = "Add to cart";
        element.setAttribute("aria-label", `Add to cart: ${product.name} (adds one pack and opens your cart)`);
    } else {
        element.textContent = "Unavailable to add";
    }
    return element;
};
