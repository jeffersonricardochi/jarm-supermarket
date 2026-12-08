// Shared header and navigation for all pages.
// Run the website through a local HTTP server.

async function loadComponent(id, file) {
    const container = document.getElementById(id);
    if (!container) return;
    try {
        const response = await fetch(file);
        if (!response.ok) {
            throw new Error("Unable to load " + file);
        }
        container.innerHTML = await response.text();
    } catch (error) {
        console.error(error);
        container.textContent = "Unable to load this section. Run the site using a local HTTP server.";
    }
}

async function initialiseLayout(selector, filePath) {
    await loadComponent(selector, filePath);

    // Only update navigation inside the header
    if (selector !== "header") return;

    const currentPage = window.location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll("#header nav a").forEach(link => {
        const linkPage = link.getAttribute("href").split("/").pop();

        if (linkPage === currentPage) {

            link.setAttribute("aria-current", "page");

            const indicator = document.createElement("span");
            indicator.className = "nav-current";
            indicator.textContent = "(Current page)";
            indicator.setAttribute("aria-hidden", "true");

            link.appendChild(indicator);
        }
    });
}

initialiseLayout("header", "/components/header.html");
initialiseLayout("footer", "/components/footer.html");