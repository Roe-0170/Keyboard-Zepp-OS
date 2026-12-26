#!/usr/bin/env python3
"""重绘退格键贴图：8x 超采样 + 抗锯齿，线宽加粗，背景色对齐按键 normal/press 色。"""
from PIL import Image, ImageDraw

S = 8                      # 超采样倍数
W, H = 38, 41              # 目标尺寸（与原贴图一致）
STROKE = 3.0               # 图标线宽（目标像素），贴近原版粗细但边缘平滑
RADIUS = 18                # 与字母键 radius: px(18) 一致

def draw_key(bg):
    im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # 背景圆角矩形，铺满整个按键
    d.rounded_rectangle([0, 0, W * S - 1, H * S - 1], radius=RADIUS * S, fill=bg)

    w = STROKE * S
    r = w / 2

    def seg(p, q):
        """圆头线段：线 + 两端圆点，避免折角锯齿"""
        pts = [(x * S, y * S) for x, y in (p, q)]
        d.line(pts, fill=(255, 255, 255, 255), width=int(round(w)))
        for x, y in pts:
            d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 255))

    # 退格五边形：左尖角 + 矩形主体
    tip = (6.5, 20.5)
    poly = [(14.0, 10.5), (31.5, 10.5), (31.5, 30.5), (14.0, 30.5)]
    seq = [tip] + poly + [tip]
    for a, b in zip(seq, seq[1:]):
        seg(a, b)

    # 内部 X
    cx, cy, arm = 23.0, 20.5, 3.6
    seg((cx - arm, cy - arm), (cx + arm, cy + arm))
    seg((cx + arm, cy - arm), (cx - arm, cy + arm))

    return im.resize((W, H), Image.LANCZOS)

normal = draw_key((0x38, 0x38, 0x38, 255))   # 对齐 normal_color 0x383838
press  = draw_key((0x4a, 0x4a, 0x4a, 255))   # 对齐 press_color  0x4a4a4a
normal.save('out/key_back_n.png')
press.save('out/key_back_p.png')
print('done')