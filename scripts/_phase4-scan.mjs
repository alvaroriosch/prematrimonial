import { readFileSync } from 'node:fs'

const data = JSON.parse(readFileSync('src/data/modules.json', 'utf8'))

const verdier = data.sharedPrayers['oracion-verdier'].text
const resource = data.modules[12].resources.find((item) => item.kind === 'oracion').text
console.log('verdier len', verdier.length, 'resource len', resource.length)
console.log('resource includes verdier', resource.replace(/\s+/g, ' ').includes(verdier.replace(/\s+/g, ' ').slice(0, 200)))
const a = verdier.replace(/\s+/g, ' ').trim()
const b = resource.replace(/\s+/g, ' ').trim()
let i = 0
while (i < a.length && i < b.length && a[i] === b[i]) i++
console.log('common prefix', i)
console.log('verdier tail', JSON.stringify(a.slice(i)))
console.log('resource tail', JSON.stringify(b.slice(i)))

console.log('\nRUBRIC LINES')
const rubric = /^(Juntos|Él|Ella|El|Ella|Ambos|Todos|Uno|Otra)\b/i
for (const prayer of Object.values(data.sharedPrayers)) {
  const lines = prayer.text.split('\n').map((line) => line.trim()).filter(Boolean)
  const hits = lines.filter((line) => /^(juntos|él|ella|ambos|todos)\s*:/i.test(line) || /^(juntos|él|ella)\b/i.test(line))
  if (hits.length) console.log(prayer.id, hits.map((line) => line.slice(0, 40)))
}

console.log('\nM7 interiorizacion instruction end')
const m7 = data.modules[6].moments.find((moment) => moment.id === 'interiorizacion')
console.log(m7.instructions)

console.log('\nunique oracion first line')
for (const module of data.modules) {
  for (const resource of module.resources) {
    if (resource.kind !== 'oracion') continue
    const prayer = Object.values(data.sharedPrayers).find((item) => item.text.trim() === resource.text.trim())
    if (prayer) continue
    console.log(`M${module.number}`, resource.title, 'lines', resource.text.split('\n').length)
  }
}
