import re
from pathlib import Path

tex = Path("main.tex").read_text(encoding="utf-8")

# Pronalazak literature
pattern = (
    r"\\begin\{thebibliography\}\{[^}]*\}"
    r"(.*?)"
    r"\\end\{thebibliography\}"
)

match = re.search(pattern, tex, re.DOTALL)

if match:
    bibliography = match.group(1)

    items = re.findall(
        r"\\bibitem\{([^}]+)\}(.*?)"
        r"(?=\\bibitem\{|$)",
        bibliography,
        re.DOTALL
    )

    references = {}
    entries = []

    for key, content in items:
        if key in references:
            continue

        number = len(references) + 1
        references[key] = number

        entries.append(
            rf"\hypertarget{{bib-{key}}}"
            rf"{{[{number}]}} "
            + content.strip()
        )

    # Izrada zasebnog poglavlja Literatura
    new_bibliography = (
        "\\chapter*{Literatura}\n\n"
        + "\n\n".join(entries)
        + "\n\n"
    )

    tex = (
        tex[:match.start()]
        + new_bibliography
        + tex[match.end():]
    )

    # Pretvaranje citata u klikabilne poveznice
    def replace_citation(match):
        keys = match.group(1).split(",")
        links = []

        for key in keys:
            key = key.strip()

            if key in references:
                number = references[key]
                links.append(
                    rf"\href{{#bib-{key}}}{{{number}}}"
                )
            else:
                links.append("?")
                print(f"Nepoznat izvor: {key}")

        return "[" + ", ".join(links) + "]"

    tex = re.sub(
        r"\\cite\{([^}]+)\}",
        replace_citation,
        tex
    )

Path("web.tex").write_text(tex, encoding="utf-8")
