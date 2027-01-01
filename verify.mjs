import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { data, langs, paths, path, img, estimate, dayCount } from './js/travel.js'

const titles=new Set(), descriptions=new Set()
function verifyPage(file){
 const html=readFileSync(file,'utf8')
 const title=html.match(/<title>(.*?)<\/title>/)[1]
 const desc=html.match(/name="description" content="([^"]+)"/)[1]
 assert(!titles.has(title),file+' duplicate title')
 assert(!descriptions.has(desc),file+' duplicate description')
 titles.add(title);descriptions.add(desc)
 assert.equal((html.match(/<h1>/g)||[]).length,1)
 JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])
 for(const [,url] of html.matchAll(/(?:href|src)="(\/[^"]*|assets[^"]*|css[^"]*|js[^"]*)"/g)){
  assert(existsSync(url.startsWith('/')?'.'+url:url),file+' missing '+url)
 }
}
for(const lang of langs)for(const p of Object.keys(paths)){
 verifyPage('.'+path(p,null,lang)+'index.html')
 if(['hotels','dest','offers'].includes(p))for(const d of data)verifyPage('.'+path(p,d,lang)+'index.html')
}
for(const d of data){
 assert.equal(estimate(d,2),d.price*2)
 assert(existsSync('.'+img(d)))
 assert.equal(new Set(d.gallery).size,3)
 for(const photo of d.gallery)assert(existsSync('assets/travel/'+photo+'.webp'))
 new Intl.DateTimeFormat('de',{timeZone:d.tz})
}
assert.equal(dayCount('2031-07-12','2031-07-19'),7)
for(let x=0;x<8;x++)for(let y=0;y<4;y++)assert(existsSync('assets/tiles/'+x+'-'+y+'.webp'))
verifyPage('404.html')
verifyPage('index.html')
console.log(titles.size+' pages verified. '+data.length+' destinations. 32 tiles.')
