let counter = 0

export function uid(prefix = 'id') {
  counter += 1
  const time = Date.now().toString(36)
  const rand = Math.random().toString(36).slice(2, 7)
  return `${prefix}_${time}${counter.toString(36)}${rand}`
}

export function nextSequence(existing, prefix) {
  const re = new RegExp(`^${prefix}-(\\d+)$`)
  let max = 0
  for (const value of existing) {
    const m = String(value).match(re)
    if (m) max = Math.max(max, Number(m[1]))
  }
  return max + 1
}
