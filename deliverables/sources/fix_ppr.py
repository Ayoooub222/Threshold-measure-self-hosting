"""Post-process the pptxgenjs output: one <a:pPr> per paragraph (pptxgenjs writes one per run),
and orange square bullets."""
import re, sys, zipfile, shutil
src = sys.argv[1]; tmp = src + ".tmp"
PPR = re.compile(r'<a:pPr\b[^>]*/>|<a:pPr\b[^>]*>.*?</a:pPr>', re.S)
def fix_par(m):
    body = m.group(1); seen = [False]
    def keep_first(pm):
        if not seen[0]: seen[0] = True; return pm.group(0)
        return ""
    return "<a:p>" + PPR.sub(keep_first, body) + "</a:p>"
with zipfile.ZipFile(src) as zin, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item.filename)
        if re.match(r"ppt/slides/slide\d+\.xml$", item.filename):
            x = data.decode("utf-8")
            x = re.sub(r"<a:p>(.*?)</a:p>", fix_par, x, flags=re.S)
            for ch in ("&#x25A0;", "■"):
                x = x.replace(f'<a:buSzPct val="100000"/><a:buChar char="{ch}"/>',
                              f'<a:buClr><a:srgbClr val="E8821E"/></a:buClr><a:buSzPct val="75000"/><a:buChar char="{ch}"/>')
            data = x.encode("utf-8")
        zout.writestr(item, data)
shutil.move(tmp, src)
print("fixed", src)
