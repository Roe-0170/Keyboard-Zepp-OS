# 轻记键盘 · 独立演示

从轻记工程提取的拼音键盘，剥离 store/i18n 依赖后的独立 Zepp OS 小程序。

## 目录

| 路径 | 说明 |
|---|---|
| `pages/index.js` | 键盘页：QWERTY/数字符号、拼音候选、翻页、中英切换 |
| `utils/ime.js` | 拼音切分 + 候选生成 |
| `utils/pinyin-dict.js` | 音节表与词库 |
| `assets/default.r/image/` | 圆屏贴图：抗锯齿退格键、圆形翻页键（普通/按下态） |
| `assets/default.s/` | 方屏资源（图标） |
| `gen_icons.py` / `gen_more.py` | 贴图生成脚本（Pillow，8x 超采样抗锯齿） |
| `web-preview/index.html` | 浏览器可交互预览（词库已内联，双击即开） |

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
  键盘重建用 `setTimeout(fn, 0)` 延后，文案更新用 `setProperty` 原地改。
- app.json 为 configVersion v3；图标需同时放 `assets/default.r/` 与 `assets/default.s/`。

## 网页预览重建

```sh
cd web-preview && node make-bundles.js && node build.js
```

## 词库许可

`utils/pinyin-dict.js` 派生自 [rime-ice](https://github.com/iDvel/rime-ice)（BSD 3-Clause，
数据参考 CC-CEDICT 等），详见 `LICENSE-DICT`。其余代码可自由使用。

## 在线预览

`web-preview/index.html` 为自包含可交互预览（词库已内联），克隆后直接用浏览器打开即可。
