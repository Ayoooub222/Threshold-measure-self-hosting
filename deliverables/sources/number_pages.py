import sys, io
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
src, out = sys.argv[1], sys.argv[2]
r = PdfReader(src); w = PdfWriter()
for i, page in enumerate(r.pages):
    if i > 0:
        buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=A4)
        c.setFont("Helvetica", 8); c.setFillColorRGB(0.48, 0.55, 0.57)
        c.drawCentredString(A4[0] / 2, 10 * 2.835, str(i + 1)); c.save()
        buf.seek(0); page.merge_page(PdfReader(buf).pages[0])
    w.add_page(page)
w.add_metadata({"/Title": "Self-hosting AI models or paying an API: cost and security", "/Author": "ER RABHI Ayoub, JELLOULI Mossab"})
w.write(out); print(len(r.pages), "pages")
