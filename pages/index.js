import { createWidget, widget, align, text_style, event, prop, deleteWidget, getTextLayout } from '@zos/ui'
import { px } from '@zos/utils'
import { candidates } from '../utils/ime'

// 独立键盘演示：无 store/i18n 依赖，退格键使用重绘后的抗锯齿贴图
const TEXT_X = 77
const TEXT_Y = 92
const TEXT_W = 330
const TEXT_H = 88
const FS = 34

const ABC_ROWS = [
  { keys: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'], y: 261, x0: 21, pitch: 44, w: 40 },
  { keys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'], y: 310, x0: 43, pitch: 44, w: 40 },
  { keys: ['Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'], y: 361, x0: 65, pitch: 44, w: 40 }
]

const NUM_ROWS = [
  { keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], y: 261, x0: 21, pitch: 44, w: 40 },
  { keys: ['-', '/', ':', ';', '(', ')', '$', '&', '@', '"'], y: 310, x0: 21, pitch: 44, w: 40 },
  // 第三排原重复的 ';' 换成全角逗号（中文标点入口）
  { keys: ['.', ',', '?', '!', "'", '，', '=', 'BACK'], y: 361, x0: 65, pitch: 44, w: 40 }
]

Page({
  onInit() {
    this.text = ''
    this.buf = ''
    this.cand = []
    this.candPage = 0
    this.mode = 'py'
    this.kb = 'abc'
    this.keyWidgets = []
    this._kbTimer = null
  },

  build() {
    const self = this

    this.textView = createWidget(widget.TEXT, {
      x: px(TEXT_X), y: px(TEXT_Y), w: px(TEXT_W), h: px(TEXT_H),
      color: 0xffffff,
      text_size: px(FS),
      line_space: px(4),
      align_h: align.LEFT, align_v: align.TOP,
      text_style: text_style.WRAP,
      text: '|'
    })

    this.bufView = createWidget(widget.TEXT, {
      x: px(42), y: px(184), w: px(240), h: px(34),
      color: 0x2f88e0, text_size: px(26),
      align_h: align.LEFT, align_v: align.CENTER_V,
      text_style: text_style.ELLIPSIS, text: ''
    })

    this.candViews = []
    for (let i = 0; i < 5; i++) {
      const v = createWidget(widget.TEXT, {
        x: px(32 + i * 66), y: px(222), w: px(60), h: px(36),
        color: i === 0 ? 0x2f88e0 : 0xffffff,
        text_size: px(32),
        align_h: align.CENTER_H, align_v: align.CENTER_V,
        text_style: text_style.ELLIPSIS, text: ''
      })
      this.candViews.push(v)
      v.addEventListener(event.CLICK_UP, () => self.pickCand(i))
    }
    // 翻页键：圆形底+chevron 贴图按钮（仿参考样式），无候选翻页时隐藏
    this.moreView = createWidget(widget.BUTTON, {
      x: px(396), y: px(222), w: px(36), h: px(36),
      normal_src: 'image/key_more_n.png',
      press_src: 'image/key_more_p.png',
      click_func: () => {
        self.candPage++
        self.refreshCand()
      }
    })

    this.buildKeys()
    this.refreshText()
    this.refreshCand()
  },

  toggleMode() {
    this.mode = this.mode === 'py' ? 'en' : 'py'
    this.buf = ''
    this.cand = []
    this.candPage = 0
    this.refreshCand()
    this.refreshText()
  },

  buildKeys() {
    const self = this
    // Zepp OS 坑：切换键盘时延后重建，避免在 click_func 里同步删除正在派发事件的控件
    // 去抖：连点只保留一次重建，防止对已删除控件二次 deleteWidget
    if (this._kbTimer) clearTimeout(this._kbTimer)
    this._kbTimer = setTimeout(() => {
      self._kbTimer = null
      self._buildKeys()
    }, 0)
  },

  _buildKeys() {
    const self = this
    for (let i = 0; i < this.keyWidgets.length; i++) deleteWidget(this.keyWidgets[i])
    this.keyWidgets = []
    const rows = this.kb === 'abc' ? ABC_ROWS : NUM_ROWS
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r]
      for (let k = 0; k < row.keys.length; k++) {
        const key = row.keys[k]
        const x = row.x0 + k * row.pitch
        let b
        if (key === 'BACK') {
          b = createWidget(widget.BUTTON, {
            x: px(x), y: px(row.y), w: px(row.w), h: px(41),
            normal_src: 'image/key_back_n.png',
            press_src: 'image/key_back_p.png',
            click_func: () => self.pressBack()
          })
        } else {
          b = createWidget(widget.BUTTON, {
            x: px(x), y: px(row.y), w: px(row.w), h: px(41),
            text: key,
            color: 0xffffff,
            text_size: px(26),
            normal_color: 0x383838,
            press_color: 0x4a4a4a,
            radius: px(18),
            click_func: () => self.pressKey(key)
          })
        }
        this.keyWidgets.push(b)
      }
    }
    const r4y = 411
    const tog = createWidget(widget.BUTTON, {
      x: px(130), y: px(r4y), w: px(55), h: px(41),
      text: this.kb === 'abc' ? '123' : 'ABC',
      color: 0xffffff, text_size: px(26),
      normal_color: 0x383838, press_color: 0x4a4a4a,
      radius: px(18),
      click_func: () => {
        self.kb = self.kb === 'abc' ? 'num' : 'abc'
        self.buildKeys()
      }
    })
    const sp = createWidget(widget.BUTTON, {
      x: px(192), y: px(r4y), w: px(93), h: px(41),
      text: '空格',
      color: 0xffffff, text_size: px(24),
      normal_color: 0x383838, press_color: 0x4a4a4a,
      radius: px(18),
      click_func: () => self.pressSpace(),
      // 长按空格切中英后，仅刷新「中/英」键文案，不重建键盘
      longpress_func: () => {
        self.toggleMode()
        lang.setProperty(prop.MORE, { text: self.mode === 'py' ? '中' : '英' })
      }
    })
    // 原「，。」键改为中/英切换：显示当前模式，点击切换（与右上胶囊、长按空格同功能）
    const lang = createWidget(widget.BUTTON, {
      x: px(292), y: px(r4y), w: px(55), h: px(41),
      text: this.mode === 'py' ? '中' : '英',
      color: 0xffffff, text_size: px(24),
      normal_color: 0x383838, press_color: 0x4a4a4a,
      radius: px(18),
      click_func: () => {
        self.toggleMode()
        // 原地更新文案，不在 click_func 里同步重建键盘
        lang.setProperty(prop.MORE, { text: self.mode === 'py' ? '中' : '英' })
      }
    })
    this.keyWidgets.push(tog, sp, lang)
  },

  pressKey(key) {
    if (this.kb === 'num' || this.mode === 'en') {
      this.text += key.toLowerCase()
      this.refreshText()
      return
    }
    this.buf += key.toLowerCase()
    this.candPage = 0
    this.cand = candidates(this.buf)
    this.refreshCand()
    this.refreshText()
  },

  pressSpace() {
    if (this.buf.length > 0) {
      if (this.cand.length > 0) {
        this.pickCand(0)
        return
      }
      // 无效拼音（无候选）：清空缓冲，避免死锁
      this.buf = ''
      this.cand = []
      this.candPage = 0
      this.refreshCand()
      this.refreshText()
      return
    }
    this.text += ' '
    this.refreshText()
  },

  pressBack() {
    if (this.buf.length > 0) {
      this.buf = this.buf.slice(0, -1)
      this.candPage = 0
      this.cand = candidates(this.buf)
      this.refreshCand()
      this.refreshText()
      return
    }
    if (this.text.length > 0) {
      this.text = this.text.slice(0, -1)
      this.refreshText()
    }
  },

  pickCand(i) {
    const idx = this.candPage * 5 + i
    if (idx >= this.cand.length) return
    const c = this.cand[idx]
    this.text += c.t
    this.buf = this.buf.slice(c.c)
    this.candPage = 0
    this.cand = candidates(this.buf)
    this.refreshCand()
    this.refreshText()
  },

  layoutHeight(str, s) {
    if (str === '') return 0
    try {
      const r = getTextLayout(str, { text_size: s, text_width: px(TEXT_W), wrapped: 1 })
      if (r && typeof r.height === 'number' && r.height > 0) return r.height
    } catch (e) {}
    return 0
  },

  tailFit(full, s, maxH) {
    if (this.layoutHeight(full, s) === 0) return null
    if (this.layoutHeight(full, s) <= maxH) return full
    // 合法切点：不落在 surrogate pair 中间（emoji 等增补平面字符）
    const isLow = i => {
      const c = full.charCodeAt(i)
      return c >= 0xdc00 && c <= 0xdfff
    }
    let lo = 0
    let hi = full.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (this.layoutHeight('…' + full.slice(mid), s) <= maxH) hi = mid
      else lo = mid + 1
    }
    // 二分测高用完整码点截断，避免半个 emoji 影响测量
    let st = lo
    if (isLow(st)) st++
    while (st < full.length && full.charAt(st) === '\n') st++
    if (st >= full.length) return '…'
    return '…' + full.slice(st)
  },

  refreshText() {
    const full = this.text + '|'
    const s = px(FS)
    const ls = px(4)
    const maxH = px(TEXT_H) + 1
    let body = this.tailFit(full, s, maxH)
    if (body === null) {
      // getTextLayout 不可用时按字数粗略截断
      const perLine = Math.floor(px(TEXT_W) / s)
      const rows = Math.max(1, Math.floor(maxH / (s + ls)))
      const maxChars = perLine * rows
      body = full.length > maxChars ? '…' + full.slice(-maxChars + 1) : full
    }
    this.textView.setProperty(prop.MORE, {
      text: body,
      text_size: s,
      line_space: ls
    })
    this.bufView.setProperty(prop.MORE, {
      text: this.mode === 'py' ? this.buf : ''
    })
  },

  refreshCand() {
    const total = this.cand.length
    const pages = Math.max(1, Math.ceil(total / 5))
    if (this.candPage >= pages) this.candPage = 0
    for (let i = 0; i < 5; i++) {
      const idx = this.candPage * 5 + i
      const t = idx < total ? this.cand[idx].t : ''
      this.candViews[i].setProperty(prop.MORE, {
        text: t,
        color: i === 0 && t !== '' ? 0x2f88e0 : 0xffffff
      })
    }
    // 不足一页时隐藏翻页键
    this.moreView.setProperty(prop.VISIBLE, total > 5)
  }
})