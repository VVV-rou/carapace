"""Génère les icônes de l'application dans icones/.

Une écaille hexagonale cuivre sur fond sombre, comme l'accent de l'appli.
Usage : python3 outils/icones.py   (nécessite Pillow)
"""
import math
from pathlib import Path
from PIL import Image, ImageDraw

RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / "icones"
FOND = (14, 13, 12)
CUIVRE = (233, 150, 90)
SOMBRE = (120, 70, 36)


def hexagone(c, r):
    return [(c[0] + r * math.cos(math.radians(60 * i - 90)), c[1] + r * math.sin(math.radians(60 * i - 90))) for i in range(6)]


def icone(taille: int, echelle: float) -> Image.Image:
    s = taille * 4
    img = Image.new("RGB", (s, s), FOND)
    d = ImageDraw.Draw(img)
    c = (s / 2, s / 2)
    r = s * 0.5 * echelle
    # écaille : dégradé du cuivre sombre (bas) au cuivre clair (haut)
    pas = 120
    for i in range(pas, 0, -1):
        k = i / pas
        t = 1 - k
        col = tuple(int(SOMBRE[j] * (1 - t) + CUIVRE[j] * t) for j in range(3))
        d.polygon(hexagone((c[0], c[1] - r * 0.08 * t), r * k), fill=col)
    # trois plaques intérieures, comme les écailles d'une carapace
    w = max(3, int(s * 0.012))
    centre = hexagone(c, r * 0.42)
    d.polygon(centre, outline=FOND, width=w)
    for i in range(6):
        a = hexagone(c, r * 0.42)[i]
        b = hexagone(c, r)[i]
        d.line([a, b], fill=FOND, width=w)
    return img.resize((taille, taille), Image.LANCZOS)


def main():
    SORTIE.mkdir(exist_ok=True)
    for t in (192, 512, 1024):
        icone(t, 0.6).save(SORTIE / f"icone-{t}.png", optimize=True)
    icone(180, 0.6).save(SORTIE / "apple-touch-icon.png", optimize=True)
    icone(512, 0.46).save(SORTIE / "icone-maskable-512.png", optimize=True)
    print("icônes écrites dans", SORTIE)


if __name__ == "__main__":
    main()
