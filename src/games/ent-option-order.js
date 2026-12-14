// Keep authored answer keys independent of their display positions.
export function orderEntOptions(items) {
  return items.map((item, index) => {
    const length = item.options.length
    const hash = [...item.prompt].reduce((value, char) => (value * 33 + char.charCodeAt(0)) >>> 0, index + 1)
    const shift = hash % length
    const options = [...item.options.slice(shift), ...item.options.slice(0, shift)]
    const remap = position => (position - shift + length) % length

    if (item.type === 'multi') return { ...item, options, answer: item.answer.map(remap) }
    if (item.type === 'match') return { ...item, options, pairs: item.pairs.map(([left, right]) => [left, remap(right)]) }
    return { ...item, options, answer: remap(item.answer) }
  })
}
