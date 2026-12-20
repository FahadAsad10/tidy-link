"""Draw the Tidy Link icon at 512px and export the sizes Chrome needs."""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "extension" / "icons"
S = 512


def draw_icon(size=S):
    bg = Image.new("RGBA", (size, size), (236, 106, 60, 255))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.12), fill=255)
    icon = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    icon.paste(bg, (0, 0), mask)

    # Two chain links, drawn upright on their own layer, then rotated 45 degrees.
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    w = int(size * 0.085)  # stroke width
    lw, lh = int(size * 0.30), int(size * 0.46)
    cx = size // 2
    gap = int(size * 0.13)
    top = [cx - lw // 2, size // 2 - lh + gap // 2 - int(size * 0.02), cx + lw // 2, size // 2 + gap // 2 - int(size * 0.02)]
    bot = [cx - lw // 2, size // 2 - gap // 2 + int(size * 0.02), cx + lw // 2, size // 2 + lh - gap // 2 + int(size * 0.02)]
    for box in (top, bot):
        d.rounded_rectangle(box, radius=lw // 2, outline=(251, 246, 236, 255), width=w)
    layer = layer.rotate(-45, resample=Image.BICUBIC, center=(cx, size // 2))
    icon.alpha_composite(layer)

    return icon


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    big = draw_icon()
    big.save(OUT / "icon512.png")
    for n in (16, 32, 48):
        big.resize((n, n), Image.LANCZOS).save(OUT / f"icon{n}.png")
    # Chrome Web Store guidance: 128px icon = 96px artwork + 16px transparent padding.
    padded = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    padded.alpha_composite(big.resize((96, 96), Image.LANCZOS), (16, 16))
    padded.save(OUT / "icon128.png")


if __name__ == "__main__":
    main()
