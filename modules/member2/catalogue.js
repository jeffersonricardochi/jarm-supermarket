const productGrid = document.getElementById("product-grid");
const productCount = document.getElementById("product-count");
const categoryButtons = document.querySelectorAll(".category-button");

let allProducts = [];
let selectedCategory = "all";

const filterForm = document.getElementById("sidebar-filters");
const maxPriceSelect = document.getElementById("max-price");
const stockOnlyCheckbox = document.getElementById("in-stock-only");
const clearFiltersButton = document.getElementById("clear-all-filters");
const noResults = document.getElementById("no-results");
const activeFilters = document.getElementById("active-filters");
const rememberFiltersCheckbox = document.getElementById("remember-filters");
const filterInputs = filterForm.querySelectorAll('input[type="checkbox"]:not(#remember-filters)');

// Display currently selected filters
function displayActiveFilters() {
    const labels = [];

    if (selectedCategory !== "all") {
        labels.push(selectedCategory);
    }
    const checkedInputs = filterForm.querySelectorAll('input[type="checkbox"]:checked:not(#remember-filters)');

    checkedInputs.forEach(input => {

        const label = input.closest("label").querySelector("span").textContent.trim();

        if (input.name === "exclude-allergen") {
            labels.push("Exclude: " + label);
        } else {
            labels.push(label);
        }
    });

    if (maxPriceSelect.value !== "") {
        labels.push(maxPriceSelect.selectedOptions[0].textContent.trim());
    }

    if (labels.length > 0) {
        activeFilters.textContent = "Active filters: " + labels.join(" · ");
        activeFilters.hidden = false;
    } else {
        activeFilters.textContent = "";
        activeFilters.hidden = true;
    }
}


// Remember filters only when the user has opted in
function rememberFilters() {
    try {
        if (!rememberFiltersCheckbox.checked) {
            sessionStorage.removeItem("catalogueFilters");
            return;
        }

        const state = {
            remember: true,
            category: selectedCategory,
            checked: Array.from(filterInputs).filter(input => input.checked).map(input => [input.name, input.value]),
            maxPrice: maxPriceSelect.value,
            sections: Array.from(filterForm.querySelectorAll("details"),section => section.open
            )
        };

        sessionStorage.setItem( "catalogueFilters", JSON.stringify(state));

    } catch (error) {
        rememberFiltersCheckbox.checked = false;
        console.warn("Filter preferences could not be saved.");
    }
}

// Update visual and accessible category selection
function updateCategorySelection() {
    categoryButtons.forEach(button => {
        const selected = button.dataset.category === selectedCategory;
        button.setAttribute("aria-pressed", String(selected));
    });
}


// Restore previous catalogue filters
function restoreFilters() {
    const state = JSON.parse(sessionStorage.getItem("catalogueFilters"));

    if (!state || state.remember !== true) return;

    rememberFiltersCheckbox.checked = true;
    selectedCategory = state.category;
    filterInputs.forEach(input => {
        input.checked = state.checked.some(([name, value]) =>
            input.name === name &&input.value === value
        );
    });

    maxPriceSelect.value = state.maxPrice;

    filterForm.querySelectorAll("details").forEach((section, index) => {
        section.open = Boolean(state.sections[index]);
    });

    updateCategorySelection();
}

// Load product data from the JSON file
async function loadProducts() {
    try {
        const response = await fetch("../../assets/data/products.json");

        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        allProducts = await response.json();

        applyFilters();

    } catch (error) {
        console.error(error);
        productCount.textContent = "Sorry, products could not be loaded.";
    }
}

// Display products matching the selected category
function applyFilters() {
    const selectedDiets = Array.from(
        filterForm.querySelectorAll('input[name="dietary"]:checked')
    ).map(input => input.value);

    const selectedNutrition = Array.from(
        filterForm.querySelectorAll('input[name="nutrition"]:checked')
    ).map(input => input.value);

    const excludedAllergens = Array.from(
        filterForm.querySelectorAll('input[name="exclude-allergen"]:checked')
    ).map(input => input.value);

    const selectedReligious = Array.from(
        filterForm.querySelectorAll('input[name="religious"]:checked')
    ).map(input => input.value);

    let maxPrice;

    if (maxPriceSelect.value === "") {
        maxPrice = null;
    } else {
        maxPrice = Number(maxPriceSelect.value);
    }

    const inStockOnly = stockOnlyCheckbox.checked;

    const filteredProducts = allProducts.filter(product => {

        if (selectedCategory !== "all" && product.category !== selectedCategory) {
            return false;
        }

        if (selectedDiets.length > 0) {

            if (!Array.isArray(product.dietary)) {
                return false;
            }

            const matchesDiet = selectedDiets.every(diet =>
                product.dietary.includes(diet)
            );

            if (!matchesDiet) {
                return false;
            }
        }

        if (selectedNutrition.length > 0) {

            const nutrition = product.nutrition;
            const nutritionPer = product.nutritionPer;

            if (!nutrition || (nutritionPer !== "100g" && nutritionPer !== "100ml")) {
                return false;
            }

            for (const filter of selectedNutrition) {

                if (filter === "sugar") {

                    let sugarLimit;
                    if (nutritionPer === "100ml") {
                        sugarLimit = 2.5;
                    } else {
                        sugarLimit = 5;
                    }

                    if (!Number.isFinite(nutrition.sugarsG) || nutrition.sugarsG > sugarLimit) {
                        return false;
                    }
                }

                if (filter === "salt") {
                    if (!Number.isFinite(nutrition.saltG) || nutrition.saltG > 0.3) {
                        return false;
                    }
                }

                if (filter === "protein") {
                    if (!Number.isFinite(nutrition.proteinG) || nutrition.proteinG < 10) {
                        return false;
                    }
                }

                if (filter === "fibre") {

                    if (!Number.isFinite(nutrition.fibreG) || nutrition.fibreG < 3) {
                        return false;
                    }
                }
            }
        }

        if (excludedAllergens.length > 0) {

            if (!Array.isArray(product.allergens) || !Array.isArray(product.mayContain)) {
                return false;
            }

            const listedAllergens = product.allergens.concat(product.mayContain);
            console.log(listedAllergens);

            const containsExcludedAllergen = excludedAllergens.some(allergen =>
                    listedAllergens.includes(allergen)
                );

            if (containsExcludedAllergen) {
                return false;
            }
        }

       // Religious certification filtering
        if (selectedReligious.length > 0) {

            if (!product.religiousCertifications) {
                return false;
            }

            const matchesReligious = selectedReligious.every(certification =>
                product.religiousCertifications[certification] === true
            );

            if (!matchesReligious) {
                return false;
            }
        }

        if (maxPrice !== null) {

            if (!Number.isFinite(product.price) || product.price > maxPrice) {
                return false;
            }
        }

        if (inStockOnly && product.inStock !== true) {
            return false;
        }
        return true;
    });

    displayProducts(filteredProducts);
    displayActiveFilters();
    rememberFilters();

    if (filteredProducts.length > 0) {
        noResults.hidden = true;
    } else {
        noResults.hidden = false;
    }
}

// Handle category button selection
categoryButtons.forEach(function(button) {

    button.addEventListener("click", () => {

        if (allProducts.length === 0) return;

        selectedCategory = button.dataset.category;

        updateCategorySelection();

        applyFilters();
    });
});

// Prevent the form from reloading the page
filterForm.addEventListener("submit", event => {
    event.preventDefault();
});


filterForm.addEventListener("change", () => {
    applyFilters();
});
rememberFiltersCheckbox.addEventListener("change", () => {
    rememberFilters();
});

clearFiltersButton.addEventListener("click", () => {
    filterForm.reset();
    rememberFiltersCheckbox.checked = false;
    sessionStorage.removeItem("catalogueFilters");
    selectedCategory = "all";
    updateCategorySelection();
    applyFilters();
});

// Display products in the catalogue
function displayProducts(products) {
    productGrid.replaceChildren();

    products.forEach(product => {
        const item = document.createElement("li");
        item.className = "product-card";

        const article = document.createElement("article");

        const link = document.createElement("a");
        link.className = "product-card-link";
        link.href = "product.html?id=" + encodeURIComponent(product.id);

        const image = document.createElement("img");
        image.src = "../../" + product.image.replace(/^\/+/, "");
        image.alt = "";
        image.addEventListener("error", () => {
            image.alt = product.name + " image unavailable";
        });
        image.loading = "lazy";
        image.className = "product-image";

        const category = document.createElement("p");
        category.className = "product-category";
        category.textContent = product.category;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const size = document.createElement("p");
        size.textContent = product.size;

        const price = document.createElement("span");
        price.className = "product-price";
        price.textContent = new Intl.NumberFormat("en-GB", {
            style: "currency",
            currency: "GBP"
        }).format(product.price);

        // Display dietary information on the product card
        const dietary = document.createElement("ul");
        dietary.className = "product-dietary-tags";
        dietary.setAttribute("aria-label", "Dietary information");

        if (Array.isArray(product.dietary)) {
            product.dietary.forEach(diet => {
                const tag = document.createElement("li");
                const label = diet.replaceAll("-", " ");

                tag.textContent = label.charAt(0).toUpperCase() + label.slice(1);

                dietary.appendChild(tag);
            });
        }

        const stock = document.createElement("p");
        stock.className = "product-stock";
        stock.textContent = product.inStock ? "In stock" : "Out of stock";

        const action = document.createElement("span");

        action.className = "product-card-action";
        action.textContent = "View product details →";

        link.append(image, category, name, size, price);

        if (dietary.children.length > 0) {
            link.appendChild(dietary);
        }

        link.append(stock, action);

        // Remember filters before leaving the catalogue
        link.addEventListener("click", rememberFilters);

        article.appendChild(link);
        article.appendChild(createCartLink(product));
        item.appendChild(article);
        productGrid.appendChild(item);
    });

    productCount.textContent = `Showing ${products.length} products`;
}

restoreFilters();
loadProducts();