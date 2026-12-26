# 键盘

Zepp OS 拼音键盘小程序（480 圆屏）。

## 目录

| 路径 | 说明 |
|---|---|
| `pages/index.js` | 键盘页：QWERTY/数字符号、拼音候选、翻页、中英切换 |
| `utils/ime.js` | 拼音切分 + 候选生成 |
| `utils/pinyin-dict.js` | 音节表与词库 |
| `assets/default.r/image/` | 圆屏贴图：抗锯齿退格键、圆形翻页键（普通/按下态） |
| `assets/default.s/` | 方屏资源（图标） |
| `gen_icons.py` / `gen_more.py` / `gen_app_icon.py` | 贴图/图标生成脚本（Pillow，8x 超采样抗锯齿） |

## 构建

```sh
zeus build                          # 产出 dist/*.zab
zeus preview -t "Amazfit GTR 4"     # 生成安装二维码（Zepp App 扫码）
```

## 交互

- 点字母输拼音 → 点候选上屏；空格上屏首选
- 「中/英」键或长按空格切换输入法；「123/ABC」切数字符号
- 退格：先删拼音缓冲，再删已上屏文本
- 候选超过 5 个显示圆形翻页键，不足一页自动隐藏

## 已知坑（Zepp OS）

- 不要在 `click_func` 里同步 `deleteWidget` 正在派发事件的控件；
  键盘重建用 `setTimeout(fn, 0)` 延后并去抖，文案更新用 `setProperty` 原地改。
- app.json 为 configVersion v3；图标需同时放 `assets/default.r/` 与 `assets/default.s/`。

## 词库许可

`utils/pinyin-dict.js` 派生自 [rime-ice](https://github.com/iDvel/rime-ice)（BSD 3-Clause，
数据参考 CC-CEDICT 等），详见 `LICENSE-DICT`。其余代码可自由使用。