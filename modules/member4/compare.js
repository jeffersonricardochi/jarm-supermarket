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

// Create a table cell that holds plain text
function textCell(text) {
    const cell = document.createElement("td");
    cell.textContent = text;
    return cell;
}

// Add a "Better choice" badge to a cell
function addBetterBadge(cell) {
    const badge = document.createElement("strong");
    badge.className = "better-badge";
    badge.textContent = "Better choice";
    cell.append(" ", badge);
}

// Add one table row. Values can be text or ready-made cells.
function addRow(tbody, heading, valueA, valueB) {
    const row = document.createElement("tr");
    const header = document.createElement("th");
    header.scope = "row";
    header.textContent = heading;

    const cellA = valueA instanceof HTMLElement ? valueA : textCell(valueA);
    const cellB = valueB instanceof HTMLElement ? valueB : textCell(valueB);

    row.append(header, cellA, cellB);
    tbody.appendChild(row);
    return row;
}

// Add a number row and mark the better value.
// lowerIsBetter is true for price, energy, fat, sugars and salt.
function addNumberRow(tbody, heading, numberA, numberB, textA, textB, lowerIsBetter) {
    const cellA = textCell(textA);
    const cellB = textCell(textB);

    if (numberA !== numberB) {
        const aWins = lowerIsBetter ? numberA < numberB : numberA > numberB;
        addBetterBadge(aWins ? cellA : cellB);
    }

    addRow(tbody, heading, cellA, cellB);
}

// Build a cell that shows the amount and its traffic light
function trafficCell(product, nutrient) {
    const cell = document.createElement("td");
    const level = getTrafficLight(product, nutrient);
    const light = document.createElement("span");

    light.className = "traffic-light traffic-light--" + level.toLowerCase();
    light.textContent = level;

    cell.append(product.nutrition[nutrient] + " g ", light);
    return cell;
}

// Add a traffic light row and mark the lower value as the better choice
function addTrafficRow(tbody, heading, productA, productB, nutrient) {
    const cellA = trafficCell(productA, nutrient);
    const cellB = trafficCell(productB, nutrient);
    const amountA = productA.nutrition[nutrient];
    const amountB = productB.nutrition[nutrient];

    if (amountA !== amountB) {
        addBetterBadge(amountA < amountB ? cellA : cellB);
    }

    addRow(tbody, heading, cellA, cellB);
}

// Build the column heading for one product: picture, name and link
function productHeading(product) {
    const header = document.createElement("th");
    header.scope = "col";

    const image = document.createElement("img");
    image.src = "../../" + product.image.replace(/^\/+/, "");
    image.alt = "";
    image.className = "compare-image";

    const link = document.createElement("a");
    link.href = "../member2/product.html?id=" + encodeURIComponent(product.id);
    link.textContent = product.name;

    header.append(image, link);
    return header;
}

// Turn a list of allergens into readable text
function allergenText(items) {
    if (!Array.isArray(items) || items.length === 0) {
        return "None listed";
    }
    return items.map(item => formatLabel(item)).join(", ");
}

// Turn a halal or kosher value into readable text
function certificationText(value) {
    if (value === true) {
        return "Certified";
    } else if (value === false) {
        return "Not certified";
    }
    return "Not verified";
}

// Build and show the full comparison table
function showComparison(productA, productB) {
    resultArea.replaceChildren();

    const heading = document.createElement("h2");
    heading.id = "result-heading";
    heading.tabIndex = -1;
    heading.textContent = productA.name + " compared with " + productB.name;

    // Warn the user if one product is measured per 100g and the other per 100ml
    const basisNote = document.createElement("p");
    basisNote.className = "compare-note";
    if (productA.nutritionPer === productB.nutritionPer) {
        basisNote.textContent = "Nutrition values are per " + productA.nutritionPer + ".";
    } else {
        basisNote.textContent = "Note: " + productA.name + " is measured per " + productA.nutritionPer +
            " and " + productB.name + " per " + productB.nutritionPer + ", so compare nutrition with care.";
    }

    // Scrollable box so the table also works on small screens
    const tableWrap = document.createElement("div");
    tableWrap.className = "table-wrap";
    tableWrap.tabIndex = 0;
    tableWrap.setAttribute("role", "region");
    tableWrap.setAttribute("aria-label", "Comparison table, scroll sideways on small screens");

    const table = document.createElement("table");
    table.className = "compare-table";

    const caption = document.createElement("caption");
    caption.textContent = "Side-by-side comparison of " + productA.name + " and " + productB.name;

    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    const featureHeading = document.createElement("th");
    featureHeading.scope = "col";
    featureHeading.textContent = "Feature";
    headRow.append(featureHeading, productHeading(productA), productHeading(productB));
    thead.appendChild(headRow);

    const tbody = document.createElement("tbody");
    const nutritionA = productA.nutrition;
    const nutritionB = productB.nutrition;

    addRow(tbody, "Category", productA.category, productB.category);
    addRow(tbody, "Pack size", productA.size, productB.size);
    addNumberRow(tbody, "Price", productA.price, productB.price,
        formatPrice(productA.price), formatPrice(productB.price), true);
    addRow(tbody, "Availability",
        productA.inStock ? "In stock" : "Out of stock",
        productB.inStock ? "In stock" : "Out of stock");
    addNumberRow(tbody, "Energy", nutritionA.energyKcal, nutritionB.energyKcal,
        nutritionA.energyKcal + " kcal", nutritionB.energyKcal + " kcal", true);
    addTrafficRow(tbody, "Fat", productA, productB, "fatG");
    addTrafficRow(tbody, "Of which saturates", productA, productB, "saturatesG");
    addTrafficRow(tbody, "Sugars", productA, productB, "sugarsG");
    addTrafficRow(tbody, "Salt", productA, productB, "saltG");
    addNumberRow(tbody, "Fibre", nutritionA.fibreG, nutritionB.fibreG,
        nutritionA.fibreG + " g", nutritionB.fibreG + " g", false);
    addNumberRow(tbody, "Protein", nutritionA.proteinG, nutritionB.proteinG,
        nutritionA.proteinG + " g", nutritionB.proteinG + " g", false);
    addRow(tbody, "Suitable for",
        productA.dietary.map(formatLabel).join(", ") || "No dietary labels",
        productB.dietary.map(formatLabel).join(", ") || "No dietary labels");
    addRow(tbody, "Allergens", allergenText(productA.allergens), allergenText(productB.allergens));
    addRow(tbody, "May contain", allergenText(productA.mayContain), allergenText(productB.mayContain));
    addRow(tbody, "Halal",
        certificationText(productA.religiousCertifications.halal),
        certificationText(productB.religiousCertifications.halal));
    addRow(tbody, "Kosher",
        certificationText(productA.religiousCertifications.kosher),
        certificationText(productB.religiousCertifications.kosher));
    addRow(tbody, "Ethical impact",
        ethicalInfo[productA.id] || "No information",
        ethicalInfo[productB.id] || "No information");

    table.append(caption, thead, tbody);
    tableWrap.appendChild(table);

    const hint = document.createElement("p");
    hint.className = "compare-note";
    hint.textContent = "\"Better choice\" marks the lower price, energy, fat, saturates, sugars and salt, " +
        "and the higher fibre and protein. Always check the product packaging for allergens.";

    resultArea.append(heading, basisNote, tableWrap, hint);
    resultArea.hidden = false;

    // Update the address bar so the comparison can be bookmarked or shared
    history.replaceState(null, "", "compare.html?a=" + encodeURIComponent(productA.id) +
        "&b=" + encodeURIComponent(productB.id));
}

// Remove all error messages from the form
function clearErrors() {
    [selectA, selectB].forEach(select => {
        select.removeAttribute("aria-invalid");
        document.getElementById(select.id + "-error").textContent = "";
    });
    errorList.replaceChildren();
    errorSummary.hidden = true;
}

// Show errors next to each field and in a summary at the top
function showErrors(errors) {
    errors.forEach(error => {
        const select = document.getElementById(error.id);
        select.setAttribute("aria-invalid", "true");
        document.getElementById(error.id + "-error").textContent = error.message;

        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = "#" + error.id;
        link.textContent = error.message;
        item.appendChild(link);
        errorList.appendChild(item);
    });

    errorSummary.hidden = false;
    errorSummary.focus();
}

// Check the form, then compare the two products
compareForm.addEventListener("submit", event => {
    event.preventDefault();
    clearErrors();

    const errors = [];
    if (selectA.value === "") {
        errors.push({ id: "product-a", message: "Select the first product" });
    }
    if (selectB.value === "") {
        errors.push({ id: "product-b", message: "Select the second product" });
    }
    if (errors.length === 0 && selectA.value === selectB.value) {
        errors.push({ id: "product-b", message: "Select a different second product" });
    }

    if (errors.length > 0) {
        resultArea.hidden = true;
        showErrors(errors);
        return;
    }

    showComparison(findProduct(selectA.value), findProduct(selectB.value));
    document.getElementById("result-heading").focus();
});

// Swap the two products, and update the table if it is showing
swapButton.addEventListener("click", () => {
    const firstValue = selectA.value;
    selectA.value = selectB.value;
    selectB.value = firstValue;
    announce("Products swapped.");

    if (!resultArea.hidden && selectA.value !== "" && selectB.value !== "") {
        showComparison(findProduct(selectA.value), findProduct(selectB.value));
    }
});

// Reset the form and hide the table
clearButton.addEventListener("click", () => {
    compareForm.reset();
    clearErrors();
    resultArea.hidden = true;
    resultArea.replaceChildren();
    history.replaceState(null, "", "compare.html");
    announce("Comparison cleared.");
    selectA.focus();
});

// Load products and ethical information, then set up the page
async function loadComparator() {
    try {
        const response = await fetch("../../assets/data/products.json");
        if (!response.ok) {
            throw new Error("Unable to load products");
        }
        allProducts = await response.json();
    } catch (error) {
        console.error(error);
        announce("Sorry, products could not be loaded.");
        compareForm.hidden = true;
        resultArea.hidden = false;
        resultArea.textContent = "Sorry, products could not be loaded. Please try again later.";
        return;
    }

    // Ethical information is extra, so the page still works if it fails to load
    try {
        const response = await fetch("ethical.json");
        if (response.ok) {
            ethicalInfo = await response.json();
        }
    } catch (error) {
        console.warn("Ethical information could not be loaded.");
    }

    fillDropdown(selectA);
    fillDropdown(selectB);

    // Links like compare.html?a=P010&b=P009 open a ready-made comparison.
    // A product page can send only ?a=P010 to pre-select the first product.
    const params = new URLSearchParams(window.location.search);
    const productA = findProduct(params.get("a"));
    const productB = findProduct(params.get("b"));

    if (productA) {
        selectA.value = productA.id;
    }
    if (productB) {
        selectB.value = productB.id;
    }
    if (productA && productB && productA.id !== productB.id) {
        showComparison(productA, productB);
    }
}

loadComparator();
