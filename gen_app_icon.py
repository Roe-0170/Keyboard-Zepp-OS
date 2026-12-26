#!/usr/bin/env python3
"""应用图标：圆形深底 + 键盘键位阵列，蓝色确认键点缀。248x248，8x 超采样。"""
from PIL import Image, ImageDraw

S = 4
D = 248                      # 官方建议 >=248
OUT = 'out/app_icon.png'

im = Image.new('RGBA', (D*S, D*S), (0,0,0,0))
d = ImageDraw.Draw(im)

# 圆形底：深灰渐变感用双层圆模拟（外圈略亮描边）
d.ellipse([0, 0, D*S-1, D*S-1], fill=(0x2a,0x2a,0x2e,255))
d.ellipse([3*S, 3*S, (D-3)*S-1, (D-3)*S-1], fill=(0x17,0x17,0x1a,255))

def key(x, y, w, h, color):
    d.rounded_rectangle([x*S, y*S, (x+w)*S-1, (y+h)*S-1], radius=9*S, fill=color)

WHITE = (0xf2,0xf2,0xf5,255)
GRAY  = (0x4a,0x4a,0x52,255)
BLUE  = (0x2f,0x88,0xe0,255)

# 三排键位：上排7键、中排6键、下排 shift+4键+蓝色确认
# 整体键区宽 176，居中 x0=36
kw, kh, gap = 20, 26, 6
pitch = kw + gap

# 第一排 7 键 y=62
x0 = (D - (7*pitch - gap)) // 2
for i in range(7):
    key(x0 + i*pitch, 62, kw, kh, WHITE if i not in (0,6) else GRAY)

# 第二排 6 键 y=98
x1 = (D - (6*pitch - gap)) // 2
for i in range(6):
    key(x1 + i*pitch, 98, kw, kh, WHITE)

# 第三排：灰 shift + 4 白键 + 蓝回车 y=134
x2 = (D - (6*pitch - gap)) // 2
key(x2, 134, kw, kh, GRAY)
for i in range(1,5):
    key(x2 + i*pitch, 134, kw, kh, WHITE)
key(x2 + 5*pitch, 134, kw, kh, BLUE)

# 底部空格条 y=170
sw = 4*pitch - gap
key((D-sw)//2, 170, sw, 22, GRAY)

im.resize((D, D), Image.LANCZOS).save(OUT)
print('saved', OUT)