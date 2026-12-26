const SYL = window.SYL, WORDS = window.WORDS

const SYL_KEYS = Object.keys(SYL)

// greedy longest-match segmentation of the whole buffer
function segment(buf) {
  const segs = []
  let i = 0
  while (i < buf.length) {
    let hit = ''
    const max = Math.min(6, buf.length - i)
    for (let l = max; l >= 1; l--) {
      const sub = buf.slice(i, i + l)
      if (SYL[sub]) {
        hit = sub
        break
      }
    }
    if (!hit) break
    segs.push(hit)
    i += hit.length
  }
  return { segs: segs, rest: buf.slice(i) }
}

// returns [{ t: text, c: consumeLength }]
window.candidates = function candidates(buf) {
  const out = []
  if (!buf) return out
  const seen = {}
  const push = (t, c) => {
    if (!seen[t]) {
      seen[t] = true
      out.push({ t: t, c: c })
    }
  }

  const words = WORDS[buf]
  if (words) {
    const arr = words.split(' ')
    for (let i = 0; i < arr.length; i++) push(arr[i], buf.length)
  }

  const seg = segment(buf)
  if (seg.segs.length > 0) {
    const first = seg.segs[0]
    const chars = SYL[first] || ''
    for (let i = 0; i < chars.length && out.length < 40; i++) push(chars.charAt(i), first.length)
  } else {
    for (let k = 0; k < SYL_KEYS.length && out.length < 40; k++) {
      const key = SYL_KEYS[k]
      if (key.indexOf(buf) === 0) {
        const chars = SYL[key]
        for (let i = 0; i < chars.length && out.length < 40; i++) push(chars.charAt(i), buf.length)
      }
    }
  }
  return out
}
