"""Subset the OFL fonts to the glyphs in words.mjs and content.mjs. usage: python tools/fonts.py <node_modules/@fontsource>"""
import sys, re, pathlib
from fontTools import subset
root = pathlib.Path(__file__).resolve().parents[1]; src = pathlib.Path(sys.argv[1]); out = root / 'assets/fonts'
text = (root / 'src/words.mjs').read_text('utf8') + (root / 'src/content.mjs').read_text('utf8') + (root / 'index.html').read_text('utf8') + '福报放生东湖锦鲤0123456789年月日 ·/—…↓×→←，。？！、：；「」（）'
han = ''.join(sorted({c for c in text if ord(c) > 0x2E7F or c in ' ·/—…↓×→←'})); latin = ''.join(map(chr, [*range(32, 127), *range(160, 383)])) + '‘’“”–—…¿¡·→←'
def cut(file, chars, name):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; f = subset.load_font(str(file), o); s = subset.Subsetter(o); s.populate(text=chars); s.subset(f); subset.save_font(f, str(out / name), o); print(name, (out / name).stat().st_size)
cut(src / 'noto-serif-sc/files/noto-serif-sc-chinese-simplified-400-normal.woff2', han, 'han.woff2')
cut(src / 'noto-serif-jp/files/noto-serif-jp-japanese-400-normal.woff2', han, 'kana.woff2')
cut(src / 'noto-serif-thai/files/noto-serif-thai-thai-400-normal.woff2', ''.join(map(chr, range(0x0E00, 0x0E7F))), 'thai.woff2')
cut(src / 'cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2', latin, 'roman.woff2')
