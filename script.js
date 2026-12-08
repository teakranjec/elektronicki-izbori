document.addEventListener("DOMContentLoaded", () => {

    const toc = document.getElementById("TOC");
    const headings = [...document.querySelectorAll("h1")]
        .filter(h => !h.closest("header, nav, #TOC"));

    if (!headings.length) return;

    const tabs = document.createElement("nav");
    tabs.className = "chapter-tabs";
    tabs.setAttribute("aria-label", "Poglavlja rada");

    const container = document.createElement("main");
    container.className = "chapter-container";

    const panels = [];
    const buttons = [];

    headings[0].before(tabs, container);

    headings.forEach((heading, index) => {

        const panel = document.createElement("section");
        panel.className = "chapter-panel";

        const title = heading.textContent.trim();
        const nextHeading = headings[index + 1];

        let node = heading;

        while (node && node !== nextHeading) {
            const next = node.nextSibling;
            panel.appendChild(node);
            node = next;
        }

        container.appendChild(panel);
        panels.push(panel);

        const button = document.createElement("button");
        button.textContent = title;
        button.className = "chapter-tab";
        button.type = "button";

        button.addEventListener("click", () => {
            showChapter(index);
        });

        tabs.appendChild(button);
        buttons.push(button);
    });

    function showChapter(index) {

        panels.forEach((panel, i) => {
            panel.hidden = i !== index;
        });

        buttons.forEach((button, i) => {
            button.classList.toggle("active", i === index);
            button.setAttribute(
                "aria-pressed", String(i === index)
            );
        });

        if (window.MathJax?.typesetPromise) {
            window.MathJax.typesetPromise([panels[index]])
                .catch(console.error);
        }
    }

    function followLink() {
        const id = decodeURIComponent(location.hash.slice(1));
        const target = document.getElementById(id);

        if (!target) return;

        const index = panels.findIndex(
            panel => panel.contains(target)
        );

        if (index >= 0) {
            showChapter(index);
            target.scrollIntoView();
        }
    }

    window.addEventListener("hashchange", followLink);

    if (toc) toc.hidden = true;

    showChapter(0);
    followLink();
});
