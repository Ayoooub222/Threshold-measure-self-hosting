"""Builds the oral script (.docx) from script_text.js (exported as JSON by node)."""
import json, subprocess, sys
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

OUT = sys.argv[1]
S = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./script_text.js')))"], text=True))
DARK, ORANGE, MUTED = RGBColor(0x22, 0x31, 0x3A), RGBColor(0xE8, 0x82, 0x1E), RGBColor(0x7A, 0x8B, 0x91)

def mmss(sec): return f"{sec // 60}:{sec % 60:02d}"
tot = {"A": sum(x["sec"] for x in S if x["speaker"] == "A"), "M": sum(x["sec"] for x in S if x["speaker"] == "M")}
words = sum(x["words"] for x in S)

doc = Document()
sec = doc.sections[0]
sec.left_margin = sec.right_margin = Cm(2.2); sec.top_margin = sec.bottom_margin = Cm(2)
st = doc.styles["Normal"]; st.font.name = "Calibri"; st.font.size = Pt(11.5)
st.element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
st.paragraph_format.space_after = Pt(6); st.paragraph_format.line_spacing = 1.2
for name, size in (("Title", 22), ("Heading 1", 16), ("Heading 2", 13)):
    h = doc.styles[name]; h.font.name = "Calibri"; h.font.size = Pt(size); h.font.color.rgb = DARK; h.font.bold = True
    rpr = h.element.get_or_add_rPr(); rf = rpr.find(qn("w:rFonts"))
    if rf is None: rf = OxmlElement("w:rFonts"); rpr.append(rf)
    for a in ("w:ascii", "w:hAnsi", "w:eastAsia", "w:cs"): rf.set(qn(a), "Calibri")

def para(text="", italic=False, color=None, size=None, bold=False, after=None):
    p = doc.add_paragraph(); r = p.add_run(text); r.italic = italic; r.bold = bold
    if color: r.font.color.rgb = color
    if size: r.font.size = Pt(size)
    if after is not None: p.paragraph_format.space_after = Pt(after)
    return p

doc.add_paragraph("Mini-project script: Self-hosting AI models or paying an API?", style="Title")
para(f"Durée visée : environ {round((tot['A'] + tot['M']) / 60)} min ({mmss(tot['A'] + tot['M'])} au total). "
     f"Ayoub {mmss(tot['A'])}, slides 1 à 11 · Mossab {mmss(tot['M'])}, slides 12 à 24. "
     f"Rythme : environ 130 mots par minute ({words} mots). Le texte à dire est en anglais. "
     "Les lignes en italique sont des indications, à ne pas lire.")

doc.add_heading("Pour l'enregistrement", level=1)
for t in [
    "Ouvrir slides_project_cloudllm.pdf en plein écran (ou slides_project_cloudllm.pptx en mode présentation). Le texte de chaque slide est aussi dans les notes du .pptx : en mode présentateur, il s'affiche sur votre écran sans apparaître dans la vidéo.",
    "Enregistrer l'écran et la voix (OBS, ou l'enregistreur de Windows : Win+Alt+R). Chacun peut enregistrer sa partie, puis on colle les deux morceaux.",
    "Si une partie dépasse son temps, ne pas accélérer : couper plutôt une phrase d'exemple. Les phrases de définition (inference, p95, SLO, utilization) sont celles à garder.",
    "Mettre la vidéo en ligne (YouTube en non répertorié, ou Drive) et vérifier que le lien s'ouvre sans être connecté.",
    "Mettre le lien de la vidéo dans le rendu, avec les slides, le rapport et le lien du dépôt.",
]:
    doc.add_paragraph(t, style="List Bullet")

doc.add_heading("Minutage", level=1)
tbl = doc.add_table(rows=1, cols=4); tbl.style = "Light List"; tbl.autofit = False
for i, h in enumerate(("Slide", "Titre", "Qui", "Durée")): tbl.rows[0].cells[i].text = h
for x in S:
    c = tbl.add_row().cells
    c[0].text = str(x["n"]); c[1].text = x["title"]; c[2].text = "Ayoub" if x["speaker"] == "A" else "Mossab"; c[3].text = x["time"]
WID = (Cm(1.4), Cm(10.5), Cm(2.4), Cm(1.8))
for i, w in enumerate(WID): tbl.columns[i].width = w
for row in tbl.rows:
    for i, w in enumerate(WID): row.cells[i].width = w
    for c in row.cells:
        for p in c.paragraphs: p.paragraph_format.space_after = Pt(0)

def part(title, who):
    doc.add_page_break()
    doc.add_heading(f"{title} ({mmss(tot[who])})", level=1)

part("Partie 1 : Ayoub, slides 1 à 11", "A")
for x in S:
    if x["n"] == 12: part("Partie 2 : Mossab, slides 12 à 24", "M")
    h = doc.add_heading(level=2); r = h.add_run(f"Slide {x['n']} · {x['title']} "); r2 = h.add_run(f"({x['time']})"); r2.font.color.rgb = ORANGE
    if x.get("dir"): para(x["dir"], italic=True, color=MUTED, size=10.5, after=3)
    para(x["text"], after=10)

doc.core_properties.title = "Script oral, mini-projet vidéo"
doc.core_properties.author = "ER RABHI Ayoub, JELLOULI Mossab"
doc.save(OUT); print("saved", OUT)
