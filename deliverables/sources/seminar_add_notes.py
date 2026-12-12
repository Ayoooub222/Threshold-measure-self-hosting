"""Put the seminar script into the speaker notes of each slide (keeps the existing 'Who · time' line)."""
import re, subprocess, sys
from pptx import Presentation
pdf, src, out = sys.argv[1:4]
raw = subprocess.check_output(["pdftotext", pdf, "-"], text=True).replace("\f", "")
# cut the script part (before the Q&A table)
raw = raw.split("Questions probables")[0]
parts = re.split(r"^Slide (\d+) · .*$", raw, flags=re.M)
scripts = {}
for i in range(1, len(parts), 2):
    n = int(parts[i]); body = parts[i + 1]
    body = re.split(r"^Part \d+ · ", body, flags=re.M)[0]
    lines = [l.rstrip() for l in body.strip().splitlines()]
    paras, cur = [], ""
    for l in lines:
        if not l.strip():
            if cur and re.search(r"[.?!:]$", cur): paras.append(cur); cur = ""
            continue
        cur = (cur + " " + l.strip()).strip()
        if re.search(r"[.?!:]$", l) and len(l) < 82:
            paras.append(cur); cur = ""
    if cur: paras.append(cur)
    scripts[n] = paras
prs = Presentation(src)
for idx, slide in enumerate(prs.slides, start=1):
    if idx not in scripts: continue
    tf = slide.notes_slide.notes_text_frame
    head = tf.text.strip()
    # rebuild: keep the first paragraph's formatting by writing runs, not text_frame.text
    first = tf.paragraphs[0]
    for p in list(tf.paragraphs)[1:]:
        p._p.getparent().remove(p._p)
    if first.runs:
        first.runs[0].text = head
        for r in first.runs[1:]: r._r.getparent().remove(r._r)
    else:
        first.add_run().text = head
    tf.add_paragraph()
    for para in scripts[idx]:
        tf.add_paragraph().add_run().text = para
    print(idx, head, "|", sum(len(p.split()) for p in scripts[idx]), "words")
prs.save(out); print("saved", out)
