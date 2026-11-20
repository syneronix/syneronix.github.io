const gallery = document.querySelector(".gallery-grid");
const preview = document.querySelector(".gallery-dialog");
const previewImage = preview.querySelector("img");

gallery.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    previewImage.src = link.href;
    previewImage.alt = link.querySelector("img").alt;
    preview.showModal();
});

preview.addEventListener("click", event => {
    if (event.target === preview || event.target.closest("button")) preview.close();
});

preview.addEventListener("close", () => {
    previewImage.removeAttribute("src");
});
