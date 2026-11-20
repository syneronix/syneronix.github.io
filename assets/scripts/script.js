(() => {
    const root = new URL("../../", document.currentScript.src);
    const localFile = root.protocol === "file:";
    const pagePath = ({ pathname }) => pathname.replace(/\/index\.html$/, "/").replace(/\/$/, "");
    const currentPath = pagePath(location);
    const isHome = currentPath === pagePath(root);
    const themeKey = "syneronix-theme";
    const systemTheme = isHome ? matchMedia("(prefers-color-scheme: dark)") : null;
    const page = document.documentElement;

    if (isHome) {
        try {
            const savedTheme = localStorage.getItem(themeKey);
            if (savedTheme === "light" || savedTheme === "dark") page.dataset.theme = savedTheme;
        } catch {
            // The theme still works for this page when storage is unavailable.
        }
    }

    if (!document.head.querySelector('link[rel="icon"]')) {
        const icon = document.createElement("link");
        icon.rel = "icon";
        icon.href = new URL("favicon.ico", root);
        document.head.append(icon);
    }

    document.addEventListener("DOMContentLoaded", () => {
        const mainLinks = [
            ["Home", ""],
            ["AutoLog", "autolog/"],
            ["CryptoBook", "cryptobook/"],
        ];
        const appMenus = [
            {
                name: "AutoLog",
                links: [
                    ["Home", "autolog/"],
                    ["Gallery", "autolog/gallery/"],
                    ["Privacy Policy", "autolog/privacy-policy.html"],
                    ["Terms and Conditions", "autolog/terms-and-conditions.html"],
                    ["User Data Deletion Policy", "autolog/user-data-deletion-policy.html"],
                ],
            },
            {
                name: "CryptoBook",
                links: [
                    ["Home", "cryptobook/"],
                    ["Gallery", "cryptobook/gallery/"],
                    ["Privacy Policy", "pages/privacy/privacy.html"],
                    ["Terms and Conditions", "pages/terms/terms.html"],
                    ["User Data Deletion Policy", "pages/account/user-data-deletion-policy.html"],
                ],
            },
        ];
        const app = appMenus.find(({ links }) =>
            links.some(([, path]) => pagePath(new URL(path, root)) === currentPath)
        );
        const links = app ? app.links : mainLinks;
        const renderLink = ([name, path], atEnd = false) => {
            const url = new URL(path, root);
            const current = pagePath(url) === currentPath ? ' aria-current="page"' : "";
            const alignment = atEnd ? ' class="site-nav-end"' : "";
            if (localFile && url.pathname.endsWith("/")) url.pathname += "index.html";
            return `<a href="${url.href}"${current}${alignment}>${name}</a>`;
        };

        document.getElementById("header").innerHTML = `
            <header class="site-header">
                <nav class="site-nav" aria-label="${app ? app.name : "Syneronix"} navigation">
                    ${links.map(link => renderLink(link)).join("")}
                    ${app ? renderLink(["Syneronix", ""], true) : ""}
                    ${isHome ? '<button type="button" class="site-nav-end theme-toggle"></button>' : ""}
                </nav>
            </header>`;

        if (isHome) {
            const button = document.querySelector(".theme-toggle");
            const nextTheme = () => {
                const isDark = page.dataset.theme ? page.dataset.theme === "dark" : systemTheme.matches;
                return isDark ? "light" : "dark";
            };
            const updateButton = () => {
                button.textContent = nextTheme() === "dark" ? "Dark mode" : "Light mode";
            };
            button.addEventListener("click", () => {
                const theme = nextTheme();
                page.dataset.theme = theme;
                updateButton();
                try {
                    localStorage.setItem(themeKey, theme);
                } catch {
                    // Keep the current page theme when storage is unavailable.
                }
            });
            systemTheme.addEventListener("change", updateButton);
            updateButton();
        }

        document.getElementById("footer").innerHTML = `
            <footer class="site-footer"><p>&copy; 2025 Syneronix. All rights reserved.</p></footer>`;
    });
})();
