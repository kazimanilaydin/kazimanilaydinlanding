"""One-off: subsets the fonts the blueprint sheet embeds and records their glyph widths.

The SVGs are shown through <img> on GitHub, where no external font can load,
so every face is embedded as a small woff2. The generator also needs glyph
widths to lay text out (it has no browser), which is what metrics.json holds.

    npm pack @expo-google-fonts/barlow-condensed @expo-google-fonts/dm-mono @expo-google-fonts/caveat
    (unpack each), pip install fonttools brotli
    python3 scripts/build-fonts.py <dir with the unpacked packages> assets/fonts
"""
import glob, json, os, sys
from fontTools import subset
from fontTools.ttLib import TTFont

src, out = sys.argv[1], sys.argv[2]
# Basic Latin, a few signs, Turkish letters and the accented vowels Spanish needs.
UNICODES = ("U+0020-007E,U+00B0,U+00B7,U+00D7,U+2013,U+2014,U+2019,U+2022,"
            "U+00C7,U+00E7,U+011E,U+011F,U+0130,U+0131,U+00D6,U+00F6,U+015E,U+015F,U+00DC,U+00FC,"
            "U+00C1,U+00E1,U+00C9,U+00E9,U+00CD,U+00ED,U+00D3,U+00F3,U+00DA,U+00FA,U+00D1,U+00F1")
FACES = {
    "barlow-condensed-500": "BarlowCondensed_500Medium.ttf",
    "barlow-condensed-600": "BarlowCondensed_600SemiBold.ttf",
    "barlow-condensed-700": "BarlowCondensed_700Bold.ttf",
    "dm-mono-400": "DMMono_400Regular.ttf",
    "dm-mono-500": "DMMono_500Medium.ttf",
    "caveat-700": "Caveat_700Bold.ttf",
}

metrics = {}
for key, name in FACES.items():
    path = glob.glob(os.path.join(src, "**", name), recursive=True)[0]
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = []  # no kerning: the generator lays text out from plain advances
    options.hinting = False
    font = subset.load_font(path, options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=subset.parse_unicodes(UNICODES))
    subsetter.subset(font)
    subset.save_font(font, os.path.join(out, key + ".woff2"), options)

    font = TTFont(os.path.join(out, key + ".woff2"))
    cmap, hmtx, os2 = font.getBestCmap(), font["hmtx"], font["OS/2"]
    metrics[key] = {
        "unitsPerEm": font["head"].unitsPerEm,
        "capHeight": os2.sCapHeight,
        "xHeight": os2.sxHeight,
        "advances": {str(cp): hmtx[glyph][0] for cp, glyph in sorted(cmap.items())},
    }
    print(key, os.path.getsize(os.path.join(out, key + ".woff2")), "bytes,", len(cmap), "glyphs")

with open(os.path.join(out, "metrics.json"), "w") as f:
    json.dump(metrics, f, separators=(",", ":"))
    f.write("\n")
