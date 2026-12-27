import {extract,listen,speakCashFlow} from './lib/sarvam.mjs'
import {scanInvoice,invoiceImageTypes,invoiceImageLimit} from './lib/invoice.mjs'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'

const port = 4318
const host = '127.0.0.1'
let key = process.env.SARVAM_API_KEY?.trim()
const files = {'/':'public/index.html','/style.css':'public/style.css','/app.js':'public/app.js','/sample-invoice.png':'public/sample-invoice.png'}
const types = {html:'text/html',css:'text/css',js:'text/javascript',png:'image/png'}


createServer(async(req,res)=>{
  const reply=(body,status=200)=>{
    res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
    res.end(JSON.stringify(body))
  }
  try {
    if(req.headers.host!==host+':'+port) return reply({},403)
    const path=req.url
    if(req.method==='GET' && Object.hasOwn(files,path)){
      const data=await readFile(new URL(files[path],import.meta.url))
      res.writeHead(200,{'Content-Type':types[files[path].split('.')[1]]+'; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY'})
      return res.end(data)
    }
    if(path==='/status') return reply({connected:!!key})
    if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host) return reply({},403)
    const chunks=[]
    let size=0
    for await(const chunk of req){
      size+=chunk.length
      if(size>5000000) return reply({error:'Use a smaller recording.'},413)
      chunks.push(chunk)
    }
    const data=Buffer.concat(chunks)
    if(path==='/invoice' && key){
      const type=req.headers['content-type']?.split(';')[0]
      if(!Object.hasOwn(invoiceImageTypes,type)||!data.length||data.length>invoiceImageLimit)
        return reply({error:'Choose a JPG, PNG or WebP photo under 2.5 MB.'},400)
      return reply(await scanInvoice(data,type,key))
    }
    if(path==='/listen' && key){
      const type=req.headers['content-type'].split(';')[0]
      return reply({note:await listen(data,type,key)})
    }
    const input=JSON.parse(data)
    if(path==='/brief' && key) return reply(await speakCashFlow(input,key))
    if(path==='/connect'){
      const candidate=input.key.trim()
      if(candidate) await extract('I will pay 100 tomorrow','2026-12-27',100,candidate)
      key=candidate
      return reply({connected:!!key})
    }
    if(path==='/extract' && key) return reply({payments:await extract(input.note,input.today,input.amount,key)})
    reply({error:'Connect Sarvam to continue.'},400)
  } catch(error){
    reply({error:error.message.startsWith('Sarvam returned')?error.message:'Request failed. Check the connection or enter dates and amounts manually.'},502)
  }
}).listen(port,host,()=>console.log('Hisaab running at http://'+host+':'+port))
