import pymupdf, json, sys
from bios import LINE2
SRC='/mnt/user-data/uploads/Everbound_Lineages_Player_Edition.pdf'; OUT=sys.argv[1]
FONT='/usr/share/fonts/truetype/google-fonts/ofl/gelasio/Gelasio[wght].ttf'
rows=json.load(open('rows.json')); spans=json.load(open('spans.json'))
doc=pymupdf.open(SRC); report=[]
for r in rows:
    pg=doc[r['p']-1]; sp=spans[r['p']-1]
    body=[s for s in sp if s['font']=='Georgia' and 305<s['bbox'][1]<445 and s['size']>7.5]
    y0=min(s['bbox'][1] for s in body); y1=max(s['bbox'][3] for s in body)
    pg.add_redact_annot(pymupdf.Rect(29,y0-0.3,300,y1+0.3))
    pg.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
    text=LINE2[r['name']]
    box=pymupdf.Rect(32, y0-1.2, 293.5, r['ital_top']-3.2)
    size=9.7
    while size>=8.4:
        rc=pg.insert_textbox(box, text, fontsize=size, fontname='gelasio', fontfile=FONT, color=(0x33/255,0x2c/255,0x28/255), align=0, lineheight=1.11)
        if rc>=0: break
        size=round(size-0.1,2)
    report.append((r['p'],r['name'],size,len(text.split()),round(rc,1)))
    if rc<0: print('DID NOT FIT',r['p'],r['name'])
doc.save(OUT, garbage=3, deflate=True)
for x in report: print(*x)
