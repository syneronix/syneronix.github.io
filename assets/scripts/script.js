(() => {
    const root = new URL("../../", document.currentScript.src);
    const localFile = root.protocol === "file:";
    if (!document.head.querySelector('link[rel="icon"]')) {
        const icon = document.createElement("link");
        icon.rel = "icon";
        icon.href = new URL("favicon.ico", root);
        document.head.append(icon);
    }

    document.addEventListener("DOMContentLoaded", () => {
        const projects = [
            ["Syneronix", ""],
            ["AutoLog", "autolog/"],
            ["CryptoBook", "cryptobook/"],
        ];
        const currentPath = location.pathname.replace(/\/index\.html$/, "/").replace(/\/$/, "");
        document.getElementById("header").innerHTML = `
            <header class="site-header">
                <nav class="site-nav" aria-label="Main navigation">
                    ${projects.map(([name, path]) => {
                        const url = new URL(path + (localFile ? "index.html" : ""), root);
                        const route = new URL(path, root).pathname.replace(/\/$/, "");
                        const current = currentPath === route ? ' aria-current="page"' : "";
                        return `<a href="${url.href}"${current}>${name}</a>`;
                    }).join("")}
                </nav>
            </header>`;
        document.getElementById("footer").innerHTML = `
            <footer class="site-footer"><p>&copy; 2025 Syneronix. All rights reserved.</p></footer>`;
    });
})();
