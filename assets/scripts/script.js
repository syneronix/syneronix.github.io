(() => {
    const root = new URL("../../", document.currentScript.src);
    const normalize = ({ pathname }) => pathname.replace(/\/index\.html$/, "/").replace(/\/$/, "");
    const currentPath = normalize(location);
    const fileMode = root.protocol === "file:";
    const siteIcon = new URL("assets/brand/syneronix-touch-icon.png", root).href;
    const themeKey = "syneronix-theme";
    const themes = ["light", "dark"];
    const page = document.documentElement;
    if (!document.head.querySelector('link[rel="icon"]')) {
        const icon = document.createElement("link");
        icon.rel = "icon";
        icon.href = new URL("favicon.ico", root);
        document.head.append(icon);
    }

    try {
        const savedTheme = localStorage.getItem(themeKey);
        if (themes.includes(savedTheme)) page.dataset.theme = savedTheme;
    } catch {
        // The current page can still switch themes.
    }

    const apps = [
        {
            name: "AutoLog",
            path: "autolog/",
            policies: ["autolog/privacy-policy.html", "autolog/terms-and-conditions.html",
                "autolog/user-data-deletion-policy.html"],
        },
        {
            name: "CryptoBook",
            path: "cryptobook/",
            policies: ["pages/privacy/privacy.html", "pages/terms/terms.html",
                "pages/account/user-data-deletion-policy.html"],
        },
    ];
    const labels = ["Privacy Policy", "Terms and Conditions", "User Data Deletion Policy"];
    const app = apps.find(({ path, policies }) => [path, path + "gallery/", ...policies]
        .some(route => normalize(new URL(route, root)) === currentPath));

    function renderLink(label, path, className = "") {
        const url = new URL(path, root);
        const current = normalize(url) === currentPath ? ' aria-current="page"' : "";
        if (fileMode && url.pathname.endsWith("/")) url.pathname += "index.html";
        return `<a href="${url.href}" class="${className}"${current}>${label}</a>`;
    }

    document.addEventListener("DOMContentLoaded", () => {
        if (app) document.body.dataset.app = app.path.slice(0, -1);

        const brand = renderLink(`<img src="${siteIcon}" alt="" width="34" height="34"> Syneronix`, "", "site-brand");
        document.getElementById("header").innerHTML = `
            <header class="site-header">
                <nav class="site-nav" aria-label="Site navigation">
                    ${brand}
                    <details class="apps-menu">
                        <summary>Apps</summary>
                        <div class="apps-menu-links">
                            ${renderLink("All apps", "")}
                            ${apps.map(({ name, path }) => renderLink(name, path)).join("")}
                        </div>
                    </details>
                    <button class="theme-switch" type="button" role="switch" aria-label="Dark mode">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="4"/>
                            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"/>
                        </svg>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M20.9 13.35A9 9 0 0 1 10.65 3.1a9 9 0 1 0 10.25 10.25Z"/>
                        </svg>
                    </button>
                </nav>
            </header>`;

        document.getElementById("footer").innerHTML = `
            <footer class="site-footer">
                ${brand}
                ${app ? `<nav aria-label="${app.name} policies">
                    ${app.policies.map((path, i) => renderLink(labels[i], path)).join("")}
                </nav>` : ""}
            </footer>`;

        const menu = document.querySelector(".apps-menu");
        document.addEventListener("click", event => {
            if (!menu.contains(event.target)) menu.open = false;
        });
        menu.addEventListener("keydown", event => {
            if (event.key === "Escape" && menu.open) {
                menu.open = false;
                menu.querySelector("summary").focus();
            }
        });

        const preference = matchMedia("(prefers-color-scheme: dark)");
        const themeSwitch = document.querySelector(".theme-switch");
        function isDarkMode() {
            return page.dataset.theme ? page.dataset.theme === "dark" : preference.matches;
        }
        function updateThemeSwitch() {
            themeSwitch.setAttribute("aria-checked", String(isDarkMode()));
            themeSwitch.title = isDarkMode() ? "Switch to light mode" : "Switch to dark mode";
        }
        themeSwitch.addEventListener("click", () => {
            page.dataset.theme = isDarkMode() ? "light" : "dark";
            updateThemeSwitch();
            try {
                localStorage.setItem(themeKey, page.dataset.theme);
            } catch {
                // Storage may be disabled in the browser.
            }
        });
        preference.addEventListener("change", updateThemeSwitch);
        updateThemeSwitch();
    });
})();
