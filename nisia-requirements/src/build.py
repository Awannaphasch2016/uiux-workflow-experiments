"""Build self-contained HTML (fonts + logo inlined) and render A4 PDF."""
import base64, pathlib, subprocess
root = pathlib.Path(__file__).resolve().parent.parent
src = root / "src"
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
faces = []
for w in (400, 600, 700):
    for sub, rng in (("thai", "U+0E01-0E5B,U+200C-200D,U+25CC"), ("latin", "U+0000-00FF,U+2000-206F,U+20AC,U+2212")):
        f = src / "fonts" / f"ibm-plex-sans-thai-{sub}-{w}-normal.woff2"
        faces.append(f"@font-face{{font-family:'IBM Plex Sans Thai';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b64(f)}) format('woff2');unicode-range:{rng}}}")
html = (src / "requirements.src.html").read_text()
html = html.replace("/*FONTS*/", "\n".join(faces)).replace('src="logo.png"', f'src="data:image/png;base64,{b64(root / "logo.png")}"')
out = root / "requirements-bank-studio-luminos.html"
out.write_text(html)
subprocess.run(["node", "-e", f"""
const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://{out}');await p.evaluate(()=>document.fonts.ready);
await p.pdf({{path:'{root}/requirements-bank-studio-luminos.pdf',format:'A4',printBackground:true,preferCSSPageSize:true}});await b.close();}})();"""], check=True)
print("built", out)
