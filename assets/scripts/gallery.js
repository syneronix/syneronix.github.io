const gallery = document.querySelector(".gallery-grid");
const preview = document.querySelector(".gallery-dialog");
const previewImage = preview.querySelector("img");
const caption = preview.querySelector(".gallery-controls p");
const links = [...gallery.querySelectorAll("a")];
const stepButtons = [...preview.querySelectorAll("[data-step]")];
let active = 0;
let trigger;
let imageFade;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function showScreenshot(index) {
    active = (index + links.length) % links.length;
    const link = links[active];
    const label = link.textContent.trim();
    const title = label.charAt(0).toUpperCase() + label.slice(1);
    previewImage.src = link.href;
    previewImage.alt = title;
    caption.textContent = `${title} · ${active + 1} / ${links.length}`;
}

previewImage.addEventListener("load", () => {
    imageFade?.cancel();
    if (preview.open && !reducedMotion.matches) {
        imageFade = previewImage.animate?.([{ opacity: .35 }, { opacity: 1 }], {
            duration: 150,
            easing: "ease-out",
        });
    }
});

gallery.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !preview.showModal) return;

    event.preventDefault();
    trigger = link;
    showScreenshot(links.indexOf(link));
    preview.showModal();
});

stepButtons.forEach(button => {
    button.addEventListener("click", () => showScreenshot(active + Number(button.dataset.step)));
});

preview.addEventListener("keydown", event => {
    if (links.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    showScreenshot(active + (event.key === "ArrowRight" ? 1 : -1));
});

preview.addEventListener("click", event => {
    if (event.target === preview || event.target.closest(".gallery-close")) preview.close();
});

preview.addEventListener("close", () => {
    imageFade?.cancel();
    previewImage.removeAttribute("src");
    trigger?.focus();
});

const status = document.querySelector(".gallery-empty");
const isLocalServer = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
const imageExtension = /\.(avif|gif|jpe?g|png|webp)$/i;

async function readLocalFolder(folder) {
    const response = await fetch(folder);
    if (!response.ok) throw new Error("Could not read the images folder");
    const listing = new DOMParser().parseFromString(await response.text(), "text/html");
    const children = [...listing.querySelectorAll("li > a[href]")]
        .map(link => link.getAttribute("href"))
        .filter(href => href && !/^[./]/.test(href) && !/[:?#]/.test(href) &&
            href.replace(/\/$/, "").split("/").length === 1);

    const files = await Promise.all(children.map(async href => {
        if (href.endsWith("/")) return readLocalFolder(new URL(href, folder));
        const name = decodeURIComponent(href);
        return imageExtension.test(name) ? [new URL(href, folder)] : [];
    }));
    return files.flat();
}

async function screenshotPaths() {
    const folder = new URL("images/", location.href);
    if (isLocalServer) {
        try {
            const urls = await readLocalFolder(folder);
            return urls.map(url => decodeURIComponent(url.href.slice(folder.href.length)));
        } catch {
            // A local Jekyll server can provide the manifest instead of directory listings.
        }
    }

    const response = await fetch("screenshots.json");
    if (!response.ok) throw new Error("Could not load the screenshot manifest");
    const files = await response.json();
    if (!Array.isArray(files)) throw new Error("Invalid screenshot manifest");
    return files;
}

async function populateGallery() {
    try {
        if (links.length === 0) {
            const files = await screenshotPaths();
            files.sort((first, second) => String(first).localeCompare(String(second), "en", { numeric: true }));

            for (const file of files) {
                if (typeof file !== "string" || !imageExtension.test(file)) continue;
                const segments = file.split("/");
                if (segments.some(segment => !segment || segment === "." || segment === "..")) continue;

                const link = document.createElement("a");
                link.href = "images/" + segments.map(encodeURIComponent).join("/");
                const image = document.createElement("img");
                image.src = link.href;
                image.alt = "";
                image.loading = "lazy";
                image.decoding = "async";
                const label = document.createElement("span");
                label.className = "gallery-caption";
                label.textContent = segments.at(-1).replace(imageExtension, "").replace(/[_-]/g, " ");
                link.append(image, label);
                gallery.append(link);
                links.push(link);
            }
        }
        status.textContent = "No screenshots yet.";
    } catch (error) {
        status.textContent = "Screenshots are temporarily unavailable.";
        console.error(error);
    } finally {
        stepButtons.forEach(button => { button.disabled = links.length < 2; });
        gallery.removeAttribute("aria-busy");
    }
}

populateGallery();
