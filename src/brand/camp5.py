"""森活營家的 LOGO 和標準字：把 Illustrator 匯出的原稿裁成案例頁要用的檔案。
原稿：camp5-logo.svg（2022/3/6）、camp5-text.svg（2022/2/7）。需要 pip install svgelements
執行：python3 camp5.py → cases/brand/camp5-*.svg
"""
import re
from pathlib import Path
from svgelements import SVG, Path as P, Shape, Close, Move, Line, CubicBezier, QuadraticBezier, Arc

HERE = Path(__file__).parent
OUT = HERE / '../../cases/brand'
text = (HERE / 'camp5-text.svg').read_text(encoding='utf-8')
logo = (HERE / 'camp5-logo.svg').read_text(encoding='utf-8')

# 原稿左下角有一條沒刪掉的輔助線，去掉
text = re.sub(r'<line class="st0"[^>]*/>', '', text)
body = re.sub(r'^.*?(<style)', r'\1', text, flags=re.S).rsplit('</svg>', 1)[0]
VIEWS = {
    'word': (155, 470, 398, 105),
    'sen': (153, 470, 108, 105),
    'huo': (273, 470, 98.5, 105),
    'ying': (371.5, 470, 90.5, 105),
    'jia': (462, 470, 93, 105),
}


def svg(view, inner):
    x, y, w, h = view
    return f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="{x} {y} {w} {h}">{re.sub(r">\s+<", "><", inner.strip())}</svg>'


for name, view in VIEWS.items():
    (OUT / f'camp5-{name}.svg').write_text(svg(view, body), encoding='utf-8')
(OUT / 'camp5-mark.svg').write_text(re.sub(r'>\s+<', '><', logo.strip()), encoding='utf-8')


# 線稿：同一份路徑只畫外框和節點，看得出每一筆都是向量
def wire(source, view, stroke, dot):
    lines, dots = [], []
    for e in SVG.parse(str(source)).elements():
        if not isinstance(e, Shape):
            continue
        p = P(e)
        box = p.bbox()
        if not box or box[0] < view[0] - 5 or box[3] > view[1] + view[3] + 5:
            continue
        lines.append(f'<path d="{re.sub(r"(\d+\.\d\d)\d+", r"\1", p.d())}"/>')
        for s in p:
            if s.end is not None and not isinstance(s, Close):
                dots.append(f'M{s.end.x - dot:.2f} {s.end.y - dot:.2f}h{dot * 2}v{dot * 2}h-{dot * 2}z')
    x, y, w, h = view
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}">'
        f'<g fill="none" stroke="#7a5a24" stroke-width="{stroke}">{"".join(lines)}</g>'
        f'<path d="{"".join(dots)}" fill="#fff" stroke="#b0471f" stroke-width="{stroke}"/></svg>'
    ), len(lines), len(dots)


for name, src, view, st, dot in (('word', 'camp5-text.svg', VIEWS['word'], 0.35, 0.65), ('mark', 'camp5-logo.svg', (0, 0, 286, 285), 0.45, 0.8)):
    out, n, k = wire(HERE / src, view, st, dot)
    (OUT / f'camp5-{name}-wire.svg').write_text(out, encoding='utf-8')
    print(name, n, '條路徑', k, '個節點')
