"""Genera public/og-image.jpg (1200x630), la vista previa al compartir el sitio por WhatsApp o redes.

Uso: python scripts/make-og-image.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
W, H = 1200, 630
YELLOW, BLACK, WHITE, GREY = (255, 208, 0), (9, 9, 9), (240, 240, 240), (170, 174, 171)
FONTS = Path("C:/Windows/Fonts")


def font(names, size):
    for name in names:
        for folder in (FONTS, Path("/usr/share/fonts/truetype/dejavu"), Path("/Library/Fonts")):
            if (folder / name).exists():
                return ImageFont.truetype(str(folder / name), size)
    return ImageFont.load_default(size)


canvas = Image.new("RGB", (W, H), BLACK)
draw = ImageDraw.Draw(canvas)
# Franja diagonal amarilla detrás del logo, en el estilo del sitio.
draw.polygon([(760, 0), (900, 0), (560, H), (420, H)], fill=(28, 24, 6))
draw.polygon([(905, 0), (935, 0), (595, H), (565, H)], fill=YELLOW)

# Logo circular sin las esquinas blancas.
logo = Image.open(ROOT / "public/logo.jpg").convert("RGB").resize((500, 500), Image.LANCZOS)
mask = Image.new("L", logo.size, 0)
ImageDraw.Draw(mask).ellipse((6, 6, 494, 494), fill=255)
canvas.paste(logo, (660, 65), mask)

title = font(["impact.ttf", "DejaVuSans-Bold.ttf"], 74)
body = font(["arialbd.ttf", "DejaVuSans-Bold.ttf"], 30)
small = font(["arial.ttf", "DejaVuSans.ttf"], 26)

draw.rectangle((70, 92, 82, 104), fill=YELLOW)
draw.text((98, 84), "VIBRADOS LAGUNILLA · TALCA", font=small, fill=YELLOW)
draw.text((70, 140), "CIERRES DE", font=title, fill=WHITE)
draw.text((70, 222), "HORMIGÓN", font=title, fill=WHITE)
draw.text((70, 304), "VIBRADO", font=title, fill=YELLOW)
draw.text((70, 410), "Fabricación e instalación", font=body, fill=WHITE)
draw.text((70, 450), "Hogares · Parcelas · Empresas", font=small, fill=GREY)

# Llamado a la acción.
draw.rounded_rectangle((70, 515, 520, 575), radius=6, fill=YELLOW)
draw.text((295, 545), "COTIZA POR WHATSAPP", font=body, fill=BLACK, anchor="mm")

out = ROOT / "public/og-image.jpg"
canvas.save(out, "JPEG", quality=86, optimize=True, progressive=True)
print(out, out.stat().st_size // 1024, "KB")
