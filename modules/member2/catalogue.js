const productGrid = document.getElementById("product-grid");
const productCount = document.getElementById("product-count");
const categoryButtons = document.querySelectorAll(".category-button");

let allProducts = [];
let selectedCategory = "all";

/* Sidebar filter elements */
const filterForm = document.getElementById("sidebar-filters");
const maxPriceSelect = document.getElementById("max-price");
const stockOnlyCheckbox = document.getElementById("in-stock-only");
const clearFiltersButton = document.getElementById("clear-all-filters");
const noResults = document.getElementById("no-results");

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

        categoryButtons.forEach(categoryButton => {

            const isSelected = categoryButton === button;

            categoryButton.setAttribute(
                "aria-pressed",
                String(isSelected)
            );
        });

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

clearFiltersButton.addEventListener("click", () => {

    filterForm.reset();
    selectedCategory = "all";

    categoryButtons.forEach(button => {
        const isSelected = button.dataset.category === "all";

        button.setAttribute(
            "aria-pressed",
            String(isSelected)
        );
    });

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
        image.alt = product.name;
        image.loading = "lazy";
        image.className = "product-image";

        const category = document.createElement("p");
        category.className = "product-category";
        category.textContent = product.category;

        const name = document.createElement("h2");
        name.textContent = product.name;

        const size = document.createElement("p");
        size.textContent = product.size;

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = new Intl.NumberFormat("en-GB", {
            style: "currency",
            currency: "GBP"
        }).format(product.price);

        const stock = document.createElement("p");
        stock.className = "product-stock";
        stock.textContent = product.inStock ? "In stock" : "Out of stock";

        link.append(image, category, name, size, price, stock);

        article.appendChild(link);
        item.appendChild(article);
        productGrid.appendChild(item);
    });

    productCount.textContent = `Showing ${products.length} products`;
}

loadProducts();