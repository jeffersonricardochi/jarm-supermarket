/* PRODUCT DETAILS PAGE */

const productArticle = document.querySelector(".product-detail");
const productMessage = document.getElementById("product-message");

// Update the text of an HTML element using its ID
function setText(id, value) {
    document.getElementById(id).textContent = value;
}

// Make JSON values easier to read
function formatLabel(value) {
    const label = value.replaceAll("-", " ");
    return label.charAt(0).toUpperCase() + label.slice(1);
}

// Convert allergen arrays into readable text
function formatAllergens(items) {
    if (!Array.isArray(items)) {
        return "Information unavailable";
    }

    if (items.length === 0) {
        return "None listed";
    }

    return items.map(item => formatLabel(item)).join(", ");
}

// Display dietary information as a list
function displayDietary(dietary) {
    const dietaryList = document.getElementById("product-dietary");

    dietaryList.replaceChildren();

    if (!Array.isArray(dietary) || dietary.length === 0) {
        const item = document.createElement("li");
        item.textContent = "No dietary information listed";
        dietaryList.appendChild(item);
        return;
    }

    dietary.forEach(diet => {
        const item = document.createElement("li");
        item.textContent = formatLabel(diet);
        dietaryList.appendChild(item);
    });
}

// Display religious certification status
function certificationStatus(value) {
    if (value === true) {
        return "Certified";
    } else if (value === false) {
        return "Not certified";
    } else {
        return "Not verified";
    }
}

// Display nutritional measurements
function displayNutrition(id, value, unit) {
    if (Number.isFinite(value)) {
        setText(id, value + " " + unit);

    } else {
        setText(id, "Information unavailable");
    }
}

// Display information for the selected product
function displayProduct(product) {

    const productImage = document.getElementById("product-image");

    if (typeof product.image === "string" && product.image !== "") {
        productImage.src = "../../" + product.image.replace(/^\/+/, "");
        productImage.alt = product.name;
        productImage.hidden = false;
    } else {
        productImage.hidden = true;
    }

    setText("product-category", product.category);
    setText("product-name", product.name);
    setText("product-description", product.description || "Description unavailable");

    setText("product-size", product.size || "Information unavailable");

    if (Number.isFinite(product.price)) {
        const formattedPrice = new Intl.NumberFormat("en-GB", {
            style: "currency",
            currency: "GBP"
        }).format(product.price);
        setText("product-price", formattedPrice);
    } else {
        setText("product-price", "Price unavailable");
    }


    if (product.inStock === true) {
        setText("product-stock", "In stock");
    } else if (product.inStock === false) {
        setText("product-stock", "Out of stock");
    } else {
        setText("product-stock", "Availability unavailable");
    }


    setText("product-ingredients", product.ingredients || "Information unavailable");

    setText("product-allergens", formatAllergens(product.allergens));

    setText("product-may-contain", formatAllergens(product.mayContain));

    displayDietary(product.dietary);

    const certifications = product.religiousCertifications || {};

    setText("product-halal", certificationStatus(certifications.halal));

    setText("product-kosher",certificationStatus(certifications.kosher));

    const nutrition = product.nutrition || {};

    if (product.nutritionPer === "100g" || product.nutritionPer === "100ml") {

        setText("nutrition-basis", product.nutritionPer);
    } else {
        setText("nutrition-basis", "unit not specified");
    }

    displayNutrition("nutrition-energy", nutrition.energyKcal, "kcal");
    displayNutrition("nutrition-fat", nutrition.fatG, "g");
    displayNutrition("nutrition-saturates", nutrition.saturatesG, "g");
    displayNutrition("nutrition-carbohydrates", nutrition.carbohydratesG, "g");
    displayNutrition("nutrition-sugars", nutrition.sugarsG, "g");
    displayNutrition("nutrition-fibre", nutrition.fibreG, "g");
    displayNutrition("nutrition-protein", nutrition.proteinG, "g");
    displayNutrition("nutrition-salt", nutrition.saltG, "g");


    document.getElementById("product-cart-action").replaceChildren(createCartLink(product));

    document.title = product.name + " | JARM Supermarket";
}

// Load the product matching the ID in the URL
async function loadProduct() {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    if (!productId) {
        productMessage.textContent = "No product selected. Please choose a product from the catalogue.";
        return;
    }

    try {
        const response = await fetch("../../assets/data/products.json");
        if (!response.ok) {
            throw new Error("Unable to load product data");
        }

        const products = await response.json();

        if (!Array.isArray(products)) {
            throw new Error("Invalid product data");
        }
        const selectedProduct = products.find(product =>
            product.id === productId
        );

        if (!selectedProduct) {
            productMessage.textContent ="Product not found. Please return to the catalogue.";
            return;
        }

        displayProduct(selectedProduct);

        productMessage.hidden = true;
        productArticle.hidden = false;

    } catch (error) {
        console.error(error);
        productMessage.textContent = "Sorry, product information could not be loaded.";
    }
}

loadProduct();