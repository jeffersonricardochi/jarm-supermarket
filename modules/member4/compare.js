/* PRODUCT COMPARATOR - Member 4 (Task 4b) */

const compareForm = document.getElementById("compare-form");
const selectA = document.getElementById("product-a");
const selectB = document.getElementById("product-b");
const swapButton = document.getElementById("swap-button");
const clearButton = document.getElementById("clear-button");
const resultArea = document.getElementById("compare-result");
const errorSummary = document.getElementById("error-summary");
const errorList = document.getElementById("error-list");
const statusMessage = document.getElementById("compare-status");

let allProducts = [];
let ethicalInfo = {};

// UK front-of-pack traffic light limits (per 100g of food or 100ml of drink)
const trafficLimits = {
    food: {
        fatG: { low: 3, high: 17.5 },
        saturatesG: { low: 1.5, high: 5 },
        sugarsG: { low: 5, high: 22.5 },
        saltG: { low: 0.3, high: 1.5 }
    },
    drink: {
        fatG: { low: 1.5, high: 8.75 },
        saturatesG: { low: 0.75, high: 2.5 },
        sugarsG: { low: 2.5, high: 11.25 },
        saltG: { low: 0.3, high: 0.75 }
    }
};

// Tell screen reader users what has changed
function announce(message) {
    statusMessage.textContent = "";
    setTimeout(() => {
        statusMessage.textContent = message;
    }, 100);
}

// Make JSON values easier to read, e.g. "gluten-free" becomes "Gluten free"
function formatLabel(value) {
    const label = value.replaceAll("-", " ");
    return label.charAt(0).toUpperCase() + label.slice(1);
}

// Show a price in pounds, e.g. 1.5 becomes £1.50
function formatPrice(price) {
    return new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: "GBP"
    }).format(price);
}

// Find one product using its ID, e.g. "P001"
function findProduct(id) {
    return allProducts.find(product => product.id === id);
}

// Work out if a nutrient is Low, Medium or High
function getTrafficLight(product, nutrient) {
    const type = product.nutritionPer === "100ml" ? "drink" : "food";
    const limits = trafficLimits[type][nutrient];
    const amount = product.nutrition[nutrient];

    if (amount <= limits.low) {
        return "Low";
    } else if (amount > limits.high) {
        return "High";
    }
    return "Medium";
}

// Fill a dropdown with every product, grouped by category
function fillDropdown(select) {
    const categories = [];

    allProducts.forEach(product => {
        if (!categories.includes(product.category)) {
            categories.push(product.category);
        }
    });

    categories.forEach(category => {
        const group = document.createElement("optgroup");
        group.label = category;

        allProducts
            .filter(product => product.category === category)
            .forEach(product => {
                const option = document.createElement("option");
                option.value = product.id;
                option.textContent = product.name + " (" + formatPrice(product.price) + ")";
                group.appendChild(option);
            });

        select.appendChild(group);
    });
}
