"""Archived 2026-12-01: its input (Player Edition v2) and output (v3) were moved out of the repo to the owner's
'Everbound/Archive/Lineage book drafts' folder. The finished book is presentation/docs/Everbound_Races_and_Lineages_Player_Edition.pdf.

Build the 72-page player edition using Claude's checked v2 lineage pages."""
import io
import re
import zipfile
from pathlib import Path

from PIL import Image
from pypdf import PdfReader, PdfWriter
from pypdf.annotations import Link
from pypdf.generic import DecodedStreamObject, NameObject
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"
FONT = Path("C:/Windows/Fonts")
for family, file in [("Body", "georgia"), ("Title", "georgiab"), ("Italic", "georgiai")]:
    pdfmetrics.registerFont(TTFont(family, str(FONT / (file + ".ttf"))))

def draw_intro(race, overview, rules, roster, start, archive):
    stream = io.BytesIO()
    c = Canvas(stream, pagesize=(324, 468))
    c.setFillColor(HexColor("#faf5ea"))
    c.rect(0, 0, 324, 468, stroke=0, fill=1)
    c.setFillColor(HexColor("#45584b"))
    c.setFont("Body", 7)
    c.drawCentredString(162, 434, race.upper() + "   /   RACE OVERVIEW")
    c.setFont("Title", 30)
    c.setFillColor(HexColor("#49362f"))
    c.drawCentredString(162, 397, race)
    for j, (name, _) in enumerate(roster):
        gender = "Female" if j % 2 else "Male"
        path = f"Cutouts/{race}/{name.replace(' ', '_')}_{gender}.png"
        im = Image.open(io.BytesIO(archive.read(path))).convert("RGBA")
        im = im.crop(im.getchannel("A").getbbox())
        scale = min(56 / im.width, 73 / im.height)
        width, height = im.width * scale, im.height * scale
        c.drawImage(ImageReader(im), 46 + 58*j - width/2, 312, width, height, mask="auto")

    def heading(y, title):
        c.setFillColor(HexColor("#45584b"))
        c.setFont("Title", 7.4)
        c.drawString(28, y, title)
        x = 36 + pdfmetrics.stringWidth(title, "Title", 7.4)
        c.setStrokeColor(HexColor("#b59a70"))
        c.line(x, y+2, 296, y+2)

    def paragraph(y, text, font, size, leading):
        c.setFont(font, size)
        c.setFillColor(HexColor("#332c28"))
        for line in simpleSplit(text, font, size, 268):
            c.drawString(28, y, line)
            y -= leading
        return y

    heading(296, "OVERVIEW")
    y = paragraph(282, overview, "Body", 9.1, 10.3) - 5
    heading(y, "AT A GLANCE")
    y = paragraph(y-13, rules, "Italic", 8.8, 10.5) - 5
    heading(y, "THE FIVE LINEAGES")
    y -= 16
    links = []
    for j, (name, description) in enumerate(roster):
        top = y + 9
        c.setFillColor(HexColor("#45584b"))
        c.setFont("Title", 8.8)
        c.drawString(28, y, name)
        c.drawRightString(296, y, str(start+j+1))
        y = paragraph(y-10, description, "Body", 8.2, 9.1)
        links.append(((27, y+1, 297, top), start+j))
        y -= 2
    assert y >= 15, (race, y)
    c.setStrokeColor(HexColor("#b59a70"))
    c.line(28, 21, 296, 21)
    c.setFont("Italic", 6.9)
    c.drawString(28, 12, "Everbound  /  Player Edition")
    c.drawRightString(296, 12, f"{start:02}")
    c.save()
    return PdfReader(io.BytesIO(stream.getvalue())).pages[0], links

def revise_labels(page, old, new):
    data = page.get_contents().get_data()
    before = b"LINEAGE HISTORIES".hex().encode()
    assert data.lower().count(before) == 1
    data = re.sub(before, b"LINEAGE OVERVIEW".hex().encode(), data, flags=re.I)
    assert data.count(b"(HERITAGE)Tj") == 1
    data = data.replace(b"(HERITAGE)Tj", b"(OVERVIEW)Tj")
    marker = f"12 TD ({old:02})Tj".encode()
    assert data.count(marker) == 1
    data = data.replace(marker, f"12 TD ({new:02})Tj".encode())
    stream = DecodedStreamObject()
    stream.set_data(data)
    page[NameObject("/Contents")] = stream.flate_encode()

def normalize(text):
    return "".join(text.split())

source = PdfReader(DOCS / "Everbound_Lineages_Player_Edition_v2.pdf")
intro = (DOCS / "Everbound_Race_Intro_Pages_v0.1_draft.md").read_text("utf-8")
bios = dict(re.findall(r"^\*\*(.+?)\*\* \(page \d+\)\. (.+)$",
    (DOCS / "Everbound_Lineage_Bios_v0.1_draft.md").read_text("utf-8"), re.M))
races = re.findall(r"^## (\w+)\n(.*?)(?=^## |\Z)", intro, re.M | re.S)
assert len(races) == 12 and len(bios) == 60
writer = PdfWriter()
navigation = []
expected = []
with zipfile.ZipFile(DOCS / "Everbound_Lineage_Plates.zip") as archive:
    for idx, (race, body) in enumerate(races):
        overview = re.search(r"\*\*Overview\.\*\* (.+)", body)[1]
        rules = re.search(r"\*\*At a glance\.\*\* \*(.+)\*", body)[1]
        roster = re.findall(r"^- \*\*(.+?):\*\* (.+)", body, re.M)
        assert len(roster) == 5
        start = idx*6 + 1
        page, links = draw_intro(race, overview, rules, roster, start, archive)
        page.trimbox = source.pages[0].trimbox
        page.bleedbox = source.pages[0].bleedbox
        writer.add_page(page)
        expected.append([overview, rules, *[description for _, description in roster]])
        navigation.extend((start-1, rect, dest) for rect, dest in links)
        parent = writer.add_outline_item(race, start-1, is_open=False)
        for j, (name, _) in enumerate(roster):
            old = idx*5+j+1
            new = start+j+1
            page = source.pages[old-1]
            previous = page.extract_text()
            revise_labels(page, old, new)
            expected.append([bios[name], previous.replace("LINEAGE HISTORIES","LINEAGE OVERVIEW")
                .replace("HERITAGE","OVERVIEW").replace(f"another. {old:02}",f"another. {new:02}")])
            writer.add_page(page)
            writer.add_outline_item(name, new-1, parent=parent)
for page, rect, target in navigation:
    writer.add_annotation(page, Link(rect=rect, target_page_index=target))
writer.add_metadata({"/Title":"Everbound | Races and Lineages | Player Edition"})
out = DOCS / "Everbound_Lineages_Player_Edition_v3.pdf"
writer.compress_identical_objects()
writer.write(out)
result = PdfReader(out)
assert len(result.pages) == 72
for i, (page, strings) in enumerate(zip(result.pages, expected)):
    text = normalize(page.extract_text())
    assert all(normalize(s) in text for s in strings), i+1
    if i % 6 == 0:
        for j, ref in enumerate(page["/Annots"]):
            assert ref.get_object()["/Dest"][0] == result.pages[i+j+1].indirect_reference
    assert page.trimbox == source.pages[0].trimbox
print(out, out.stat().st_size)
