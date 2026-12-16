// Function to move the cards
function moveCards(direction) {
    const track = document.getElementById("cardsMove");

    const scrollAmount = 240;// Width of one card plus margin
    track.scrollBy({
        left: direction * scrollAmount,
        behavior: "smooth"
    });
}

// Load products from JSON and display them
async function loadDailyProducts() {
    const track = document.getElementById("cardsMove");

    try {
        const response = await fetch("../../assets/data/products.json");
        if (!response.ok) {
            throw new Error("Unable to load products");
        }

        const products = await response.json();

        // Filter products to show only those with a dealType
        const itemsToShow = products.filter(p => p.dealType);

        // Clear existing products before adding new ones
        track.innerHTML = "";

        itemsToShow.forEach(product => {
            const article = document.createElement("article");
            article.className = "product-card";

            const imgWrapper = document.createElement("div");
            imgWrapper.className = "product-card-img";

            const img = document.createElement("img");
            img.src = product.image;
            img.alt = product.name;
            imgWrapper.appendChild(img);

            const cover = document.createElement("div");
            cover.className = "product-card-cover";

            const title = document.createElement("h3");
            title.textContent = product.name;

            const desc = document.createElement("p");
            desc.textContent = product.description;

            cover.appendChild(title);
            cover.appendChild(desc);

            article.appendChild(imgWrapper);
            article.appendChild(cover);
            track.appendChild(article);
        });
    } catch (error) {
        console.error(error);
    }
}

// Load recipes from JSON and display them
async function loadRecipes() {
    const grid = document.getElementById("recipesGrid");
    const modalsContainer = document.getElementById("recipesModalsContainer");

    try {
        const response = await fetch("../../assets/data/recipes.json");
        if (!response.ok) {
            throw new Error("Unable to load recipes");
        }

        const recipes = await response.json();
        grid.innerHTML = "";
        modalsContainer.innerHTML = "";

        recipes.forEach(recipe => {
            //Creating recipe cards
            const card = document.createElement("article");
            card.className = "recipe-card";

            const img = document.createElement("img");
            img.src = recipe.image;
            img.alt = recipe.title;

            const body = document.createElement("div");
            body.className = "recipe-card-body";

            const title = document.createElement("h3");
            title.textContent = recipe.title;

            const tags = document.createElement("div");
            tags.className = "recipe-tags";

            const catBadge = document.createElement("span");
            catBadge.className = "badge";
            catBadge.textContent = recipe.category;

            const timeBadge = document.createElement("span");
            timeBadge.className = "badge";
            timeBadge.textContent = recipe.time;

            tags.appendChild(catBadge);
            tags.appendChild(timeBadge);
            body.appendChild(title);
            body.appendChild(tags);
            card.appendChild(img);
            card.appendChild(body);

            // Creating dialogs
            const dialog = document.createElement("dialog");
            dialog.id = recipe.id;
            dialog.className = "recipe-modal";

            const modalContent = document.createElement("div");
            modalContent.className = "modal-content";

            const modalTitle = document.createElement("h3");
            modalTitle.textContent = `${recipe.title} - ${recipe.category}`;

            const ingHeading = document.createElement("h4");
            ingHeading.textContent = "Ingredients:";

            const ingList = document.createElement("ul");
            recipe.ingredients.forEach(item => {
                const li = document.createElement("li");
                li.textContent = item;
                ingList.appendChild(li);
            });

            const stepsHeading = document.createElement("h4");
            stepsHeading.textContent = "Steps:";

            const stepsList = document.createElement("ol");
            recipe.steps.forEach(step => {
                const li = document.createElement("li");
                li.textContent = step;
                stepsList.appendChild(li);
            });

            const closeBtn = document.createElement("button");
            closeBtn.type = "button";
            closeBtn.className = "close-modal-btn";
            closeBtn.textContent = "Close";
            closeBtn.addEventListener("click", () => dialog.close());

            modalContent.append(modalTitle, ingHeading, ingList, stepsHeading, stepsList, closeBtn);
            dialog.appendChild(modalContent);

            card.addEventListener("click", () => dialog.showModal());

            grid.appendChild(card);
            modalsContainer.appendChild(dialog);
        });
    } catch (error) {
        console.error(error);
    }
}

loadRecipes();
loadDailyProducts();