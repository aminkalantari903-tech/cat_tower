#!/usr/bin/env python3
"""Split the legacy single-file build into index.html, styles.css and src/main.js."""
import os
import re

SRC = "pishi-ro-pishi-3d (2).html"


def find_matching_brace(s, start):
    depth, j, in_str, esc = 0, start, False, False
    while j < len(s):
        ch = s[j]
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
        elif ch == '"':
            in_str = True
        elif ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return j
        j += 1
    raise ValueError("unbalanced")


def main():
    with open(SRC, encoding="utf-8") as f:
        s = f.read()

    head_end = s.index("</head>")
    head = s[:head_end]
    style_start = head.index("<style>")
    style_end = head.index("</style>")
    css = head[style_start + len("<style>"):style_end].strip() + "\n"

    # Head: drop remote fonts, inline style -> local stylesheet.
    head = "\n".join(
        line for line in head.split("\n")
        if "fonts.googleapis.com" not in line and "fonts.gstatic.com" not in line
    )
    head = head[:head.index("<style>")] + (
        '<link rel="manifest" href="manifest.webmanifest">\n'
        '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">\n'
        '<meta name="apple-mobile-web-app-capable" content="yes">\n'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
        '<link rel="stylesheet" href="fonts/fonts.css">\n<link rel="stylesheet" href="styles.css">\n'
    )

    body_start = s.index("<body>")
    assets_start = s.index("<script>window.__ASSETS=")
    module_start = s.index('<script type="module">')
    module_end = s.index("</script>", module_start)
    body_before = s[body_start:assets_start]
    tail = s[module_end + len("</script>"):]
    body = (
        body_before
        + '<script type="module" src="src/main.js"></script>\n'
        + tail
    )
    page = head + "</head>\n" + body

    os.makedirs("styles", exist_ok=True)
    with open("styles.css", "w", encoding="utf-8") as f:
        f.write(css)
    with open("index.html", "w", encoding="utf-8") as f:
        f.write(page)

    module = s[module_start + len('<script type="module">'):module_end]
    module = module.replace(
        "const A=window.__ASSETS, BGM=window.__BGMETA, CMETA=window.__CATMETA;",
        "const A=ASSETS, BGM=BGMETA, CMETA=CATMETA;",
    )
    module = module.replace("window.__CATANCH[c.id]", "CATANCH[c.id]")

    # three.js: replace the CDN loader with a local import.
    loader_start = module.index("let THREE;")
    loader_fn = module.index("async function loadThree()", loader_start)
    loader_body = module.index("{", loader_fn)
    loader_end = find_matching_brace(module, loader_body)
    loader_end = module.index("\n", loader_end)
    module = (
        module[:loader_start]
        + "const THREE = THREE_NS;\n"
        + module[loader_end + 1:]
    )

    # boot(): no network engine failure path any more.
    fail_start = module.index(" try{THREE=await loadThree()}catch(e){")
    fail_end = module.index("</div>';return}", fail_start) + len("</div>';return}")
    module = module[:fail_start] + module[fail_end:]

    # Register the offline cache once the game is up (inside boot, not inside loop).
    boot_end = (
        " $('loading').style.transition='opacity .5s';"
        "$('loading').style.opacity=0;setTimeout(()=>$('loading').style.display='none',500);\n"
        " requestAnimationFrame(loop);\n}"
    )
    assert module.count(boot_end) == 1, "boot anchor not unique"
    module = module.replace(
        boot_end,
        boot_end[:-2]
        + " if('serviceWorker' in navigator&&location.protocol!=='file:'){\n"
        "  navigator.serviceWorker.register('./sw.js').catch(()=>{});\n }\n}",
    )

    # src/main.js is now edited by hand (phases 2 and up). Only rebuild it on demand.
    if os.path.isfile(os.path.join("src", "main.js")) and not os.environ.get("FORCE_PAGE"):
        print("src/main.js exists; left untouched (set FORCE_PAGE=1 to regenerate)")
        return

    header = (
        "// Game bootstrap. Generated from the legacy single-file build by tools/build-page.py.\n"
        "import * as THREE_NS from '../vendor/three.module.js';\n"
        "import { ASSETS, BGMETA, CATMETA, CATANCH } from './assets.js';\n"
    )
    os.makedirs("src", exist_ok=True)
    with open("src/main.js", "w", encoding="utf-8") as f:
        f.write(header + module.lstrip("\n"))
    print("wrote index.html, styles.css, src/main.js")


if __name__ == "__main__":
    main()
