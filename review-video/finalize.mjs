import {spawnSync} from 'node:child_process'
import {readFileSync, writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const sync=readFileSync('src/sync.ts','utf8')
const lead=Number(sync.match(/const lead = ([\d.]+)/)[1])
const times=new Map(Array.from(sync.matchAll(/\[([\d.]+), ([\d.]+)\]/g),m=>[Number(m[1]),Math.round((Number(m[2])+lead)*1000)]))
times.set(0,0)
const cues=JSON.parse(readFileSync('src/cues.json','utf8'))
const captions=readFileSync('out/MySakuu-VO.srt','utf8')
const ms=s=>s.split(/[:,]/).reduce((v,d,i)=>v*(i===3?1000:60)+Number(d),0)
let last=0
for(const match of captions.matchAll(/([\d:,]+) --> ([\d:,]+)/g)){
  const a=ms(match[1]),b=ms(match[2])
  assert(a>=last && b>a && b<=times.get(153))
  last=b
}
assert(last>144000)
const chapters=cues.map(c=>{
 const start=times.get(c.start),end=times.get(c.end)
 assert(end>start)
 return ['[CHAPTER]','TIMEBASE=1/1000','START='+start,'END='+end,'title='+c.title].join('\n')
})
writeFileSync('out/chapters.ffmeta',[';FFMETADATA1','title=MySakuu — Ulasan aplikasi keuangan pribadi',...chapters].join('\n')+'\n')
const result=spawnSync(process.env.FFMPEG||'ffmpeg',[
 '-v','error','-y','-i','out/MySakuu-VO.mp4','-i','out/MySakuu-VO.srt',
 '-f','ffmetadata','-i','out/chapters.ffmeta','-map','0:v:0','-map','0:a:0','-map','1:s:0',
 '-map_metadata','2','-map_chapters','2','-c:v','copy','-c:a','copy','-c:s','mov_text',
 '-metadata:s:a:0','language=ind','-metadata:s:s:0','language=ind','-disposition:s:0','0',
 '-movflags','+faststart','out/MySakuu-Final.mp4'
],{stdio:'inherit'})
if(result.error) throw result.error
process.exitCode=result.status??1
