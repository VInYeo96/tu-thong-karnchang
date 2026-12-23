"""Build a portable preview. The website itself needs no build step."""
import base64
import html
import json
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parent
assets = root / "assets"
preview = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "dist" / (root.name + ".html")


def uri(path):
    mime = {".woff2": "font/woff2", ".webp": "image/webp", ".svg": "image/svg+xml"}[path.suffix]
    return "data:" + mime + ";base64," + base64.b64encode(path.read_bytes()).decode("ascii")


page = (root / "index.html").read_text(encoding="utf-8")
for name in ("fonts", "shop", "brand"):
    css = (assets / (name + ".css")).read_text(encoding="utf-8")
    css = re.sub(r"""url\(["']?(fonts/[^'")]+)["']?\)""", lambda m: "url(" + uri(assets / m[1]) + ")", css)
    page, n = re.subn(r'<link rel="stylesheet" href="assets/' + name + r'\.css"\s*/?>',
                      lambda m: "<style>\n" + css + "\n</style>", page)
    assert n == 1, "Check stylesheet link for " + name
for name in ("mark.svg", "cover.webp"):
    page = page.replace("assets/" + name, uri(assets / name))

catalogue = (assets / "catalog.js").read_text(encoding="utf-8")
store = json.loads(catalogue.split("=", 1)[1].strip().rstrip(";"))
for item in store["products"]:
    item["image"] = uri(assets / (str(item["id"]) + ".webp"))
script = "const store = " + json.dumps(store, ensure_ascii=False) + ";\n"
script += (assets / "shop.js").read_text(encoding="utf-8")
page, n = re.subn(r'<script defer src="assets/(?:catalog|shop)\.js"></script>', "", page)
assert n == 2, "Check script tags"
licenses = "\n\n".join(p.name + "\n" + p.read_text(encoding="utf-8")
                       for p in sorted((assets / "fonts").glob("*-LICENSE.txt")))
inline = "<template id=\"font-licenses\">" + html.escape(licenses) + "</template>\n"
inline += "<script>\n" + script.replace("</script", r"<\/script") + "\n</script>\n"
page = page.replace("</body>", inline + "</body>")
if preview.resolve() == (root / "index.html").resolve():
    raise ValueError("Choose a separate output file")
preview.parent.mkdir(parents=True, exist_ok=True)
preview.write_text(page, encoding="utf-8")
print(preview)
