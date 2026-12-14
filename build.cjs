const fs = require('node:fs')
const path = require('node:path')
const root = __dirname
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const assets = {}
for (const name of fs.readdirSync(path.join(root,'assets')).sort()) {
  if (!name.endsWith('.png')) continue
  const bytes = fs.readFileSync(path.join(root,'assets',name))
  assets[name.slice(0,-4)] = 'data:image/png;base64,' + bytes.toString('base64')
}
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_,file) =>
    '<style>\n'+read(file)+'\n</style>')
  .replace(/<script src="([^"]+)"><\/script>/g, (_,file) => {
    if (file.startsWith('dev/')) return ''
    let js = read(file)
    if (file === 'ui/pixel.js') {
      const source = "image.src='assets/'+name+'.png'"
      if (!js.includes(source)) throw Error('Sprite loader changed. Update build.cjs.')
      for (const [,id] of js.matchAll(/prepareSheet\('([^']+)'/g)) {
        if (!assets[id]) throw Error('Missing atlas: '+id)
      }
      js = 'const embeddedAtlases='+JSON.stringify(assets)+'\n'+js.replace(source,'image.src=embeddedAtlases[name]')
    }
    return '<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>'
  })
if (/<(?:script|link|img)\b[^>]*\b(?:src|href)=/i.test(html) || !html.includes('data:image/png;base64,'))
  throw Error('Incomplete inline bundle')
if (html.includes('推荐布阵') || html.includes('planFormation')) throw Error('Debug code in release')
const output = path.join(root,'dist','无尽守域.html')
fs.mkdirSync(path.dirname(output),{recursive:true})
fs.writeFileSync(output,html)
console.log(output, (Buffer.byteLength(html)/1048576).toFixed(2)+' MiB')
