for (const card of document.querySelectorAll(".feature-card")) {
    const toggle = card.querySelector(".feature-toggle");
    const summary = card.querySelector(".feature-summary");
    const details = card.querySelector(".feature-details");

    details.inert = true;
    card.classList.add("feature-interactive");
    toggle.hidden = false;

    toggle.addEventListener("click", () => {
        const expanded = toggle.getAttribute("aria-expanded") === "false";
        toggle.setAttribute("aria-expanded", String(expanded));
        summary.inert = expanded;
        details.inert = !expanded;
    });
}
