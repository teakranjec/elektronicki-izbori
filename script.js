document.addEventListener("DOMContentLoaded", () => {
    const chapters = Array.from(
        document.querySelectorAll("h1")
    ).filter(h => !h.closest("header, nav, #TOC"));

    if (!chapters.length) return;

    const tabs = document.createElement("nav");
    tabs.className = "chapter-tabs";

    const container = document.createElement("div");
    container.className = "chapter-container";

    const panels = [];
    const buttons = [];

    chapters[0].before(tabs, container);

    chapters.forEach((heading, index) => {
        const panel = document.createElement("section");
        panel.className = "chapter-panel";

        const button = document.createElement("button");
        button.className = "chapter-tab";
        button.type = "button";

        button.textContent = heading.textContent
            .replace(/^\s*\d+(?:\.\d+)*\.?\s+/, "")
            .trim();

        button.addEventListener("click", () => {
            showChapter(index);
            tabs.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });

        tabs.appendChild(button);
        buttons.push(button);

        let node = heading;

        while (node) {
            const next = node.nextSibling;

            if (node !== heading &&
                node.nodeType === 1 &&
                node.tagName === "H1") {
                break;
            }

            panel.appendChild(node);
            node = next;
        }

        container.appendChild(panel);
        panels.push(panel);
    });

    document.querySelectorAll(".header-section-number")
        .forEach(el => el.remove());

    function showChapter(index) {
    panels.forEach((panel, i) => {
        panel.hidden = i !== index;
        buttons[i].classList.toggle("active", i === index);
        buttons[i].setAttribute(
            "aria-pressed", i === index
        );
    });

    if (window.MathJax && window.MathJax.typesetPromise) {
        window.MathJax.typesetPromise([panels[index]])
            .catch(err => console.log(err));
    }
}

    function openLinkedChapter() {
        if (!location.hash) return;

        let id;

        try {
            id = decodeURIComponent(location.hash.slice(1));
        } catch {
            return;
        }

        const target = document.getElementById(id);
        if (!target) return;

        const index = panels.findIndex(
            panel => panel.contains(target)
        );

        if (index !== -1) {
            showChapter(index);
            requestAnimationFrame(() => {
                target.scrollIntoView();
            });
        }
    }

    showChapter(0);
    openLinkedChapter();

    window.addEventListener(
        "hashchange", openLinkedChapter
    );
});
