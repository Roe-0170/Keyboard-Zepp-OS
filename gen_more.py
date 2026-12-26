#!/usr/bin/env python3
"""候选翻页键：圆形底 + 白色粗chevron，8x 超采样抗锯齿，仿参考图表盘键盘样式。"""
from PIL import Image, ImageDraw

S = 8
D = 36                      # 圆形直径
STROKE = 3.4

def draw(bg):
    im = Image.new('RGBA', (D*S, D*S), (0,0,0,0))
    d = ImageDraw.Draw(im)
    d.ellipse([0, 0, D*S-1, D*S-1], fill=bg)
    w = STROKE*S; r = w/2
    def seg(p, q):
        pts = [(x*S, y*S) for x, y in (p, q)]
        d.line(pts, fill=(255,255,255,255), width=int(round(w)))
        for x, y in pts:
            d.ellipse([x-r, y-r, x+r, y+r], fill=(255,255,255,255))
    # chevron ›：两段圆头线，视觉中心略偏右补偿
    seg((15.0, 11.0), (22.5, 18.0))
    seg((22.5, 18.0), (15.0, 25.0))
    return im.resize((D, D), Image.LANCZOS)

draw((0x38,0x38,0x38,255)).save('out/key_more_n.png')
draw((0x4a,0x4a,0x4a,255)).save('out/key_more_p.png')
print('done')