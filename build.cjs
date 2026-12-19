const fs = require('node:fs')
const path = require('node:path')
const root = __dirname
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
function normalizeVersion(value) {
  const digits = value.trim().replace(/^v/i, '')
  return /^\d+\.\d+(?:\.\d+)?$/.test(digits) ? 'v'+digits : null
}
async function main() {
  const current = read('VERSION').trim()
  let version = normalizeVersion(current)
  console.log('当前版本号', current)
  if (process.argv.includes('--prompt')) {
    const lines = require('node:readline').createInterface({input:process.stdin,output:process.stdout})
    try {
      lines.setPrompt('输入新版本号（例如 v0.33 或 0.32.1），直接回车沿用当前版本 > ')
      lines.prompt()
      for await (const line of lines) {
        version = normalizeVersion(line.trim() || current)
        if (version) break
        console.log('版本格式无效，请重新输入。')
        lines.prompt()
      }
    } finally { lines.close() }
  }
  if (!version) throw Error('VERSION 中的版本号无效，请使用 v0.32 或 v0.32.1 格式。')
  build(version)
  if (version !== current) fs.writeFileSync(path.join(root,'VERSION'),version+'\n')
  console.log('打包完成', version)
}
main().catch(error=>{console.error(error);process.exitCode=1})

function build(version) {
const combatData=require('./data/register.cjs').register()
require('./music/register.cjs').register()
require('./achievements/register.cjs').register()
const assets = {}
for (const name of fs.readdirSync(path.join(root,'assets')).sort()) {
  if (!name.endsWith('.png')) continue
  const bytes = fs.readFileSync(path.join(root,'assets',name))
  assets[name.slice(0,-4)] = 'data:image/png;base64,' + bytes.toString('base64')
}
// Stream inline sprites in parser-sized checkpoints, without a second request.
const payload = JSON.stringify(assets)
// Reuse the in-game drawing routines before the large atlas payload arrives.
function before(file,marker){
  const source=read(file)
  if(!source.includes(marker))throw Error('Missing drawing boundary: '+marker)
  return source.split(marker)[0]
}
const preview=[
  before('ui/render.js','function word').slice(read('ui/render.js').indexOf('function disk')),
  before('ui/effects.js','const circle'),
  'const breed='+JSON.stringify(combatData.monsters.map(m=>Object.keys(combatData.formation.races).indexOf(m.race)))+',inks='+JSON.stringify(combatData.monsters.map(m=>m.color)),
  'function oval'+before('ui/creatures.js','const atlas=').split('function oval')[1]
].join('\n')
const loading=read('ui/loading.html').replace('/* creature drawing */',()=>preview)
  .replace('{{VERSION}}',version)
const chunks = payload.match(/.{1,65536}/g)
const stream = chunks.map((chunk,i) =>
  '<script>realmLoad.part('+JSON.stringify(chunk)+','+Math.floor(94*(i+1)/chunks.length)+')</script>'
).join('\n')
const html = read('index.html')
  .replace('<body>', '')
  .replace('</title>', ()=>' '+version+'</title><body>'+loading)
  .replace('<script src="data/catalog.js">',()=>stream+'\n<script src="data/catalog.js">')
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
      js = 'const embeddedAtlases=realmLoad.unpack()\n'+js.replace(source,'image.src=embeddedAtlases[name]')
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
}
