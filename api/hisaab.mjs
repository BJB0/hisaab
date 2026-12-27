import {extract,listen,speakCashFlow} from '../lib/sarvam.mjs'
import {scanInvoice,invoiceImageTypes,invoiceImageLimit} from '../lib/invoice.mjs'

const key=process.env.SARVAM_API_KEY?.trim()
const requests=new Map()
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store')
  const action=req.query.action
  if(action==='status')return res.json({connected:Boolean(key)})
  if(!key)return res.status(503).json({error:'Use the sample or enter amounts manually.'})
  if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host)
    return res.status(403).json({error:'Open the app directly and retry.'})
  const minute=Math.floor(Date.now()/60000)
  const ip=req.headers['x-real-ip']||'guest'
  if(requests.get('minute')!==minute){
    requests.clear()
    requests.set('minute',minute)
  }
  const count=(requests.get(ip)||0)+1
  requests.set(ip,count)
  if(count>15)return res.status(429).json({error:'Please try again in a minute.'})
  try{
    if(action==='brief'){
      const summary=typeof req.body==='string'?JSON.parse(req.body):req.body
      try{
        return res.json(await speakCashFlow(summary,key))
      }catch(error){
        if(error instanceof RangeError)return res.status(400).json({error:'The cash flow summary is invalid.'})
        throw error
      }
    }
    if(action==='invoice'){
      const type=req.headers['content-type']?.split(';')[0]
      if(!Object.hasOwn(invoiceImageTypes,type))return res.status(400).json({error:'Choose a JPG, PNG or WebP photo.'})
      let size=0
      const chunks=[]
      for await(const chunk of req){
        size+=chunk.length
        if(size>invoiceImageLimit)return res.status(413).json({error:'Invoice photo must be under 2.5 MB.'})
        chunks.push(chunk)
      }
      if(!size)return res.status(400).json({error:'Choose an invoice photo.'})
      try{
        return res.json(await scanInvoice(Buffer.concat(chunks),type,key))
      }catch(error){
        return res.status(502).json({error:error.message.startsWith('Sarvam returned')?'Document AI '+error.message.slice(7):'Invoice scan failed. Try a clearer image or enter the details manually.'})
      }
    }
    if(action==='listen'){
      const type=req.headers['content-type']?.split(';')[0]
      if(!['audio/webm','audio/mp4'].includes(type))return res.status(400).json({error:'Use WebM or MP4 audio.'})
      const chunks=[]
      for await(const chunk of req)chunks.push(chunk)
      const data=Buffer.concat(chunks)
      if(!data.length||data.length>4000000)return res.status(400).json({error:'Please record a shorter voice note.'})
      return res.json({note:await listen(data,type,key)})
    }
    if(action==='extract'){
      const {note,amount}=typeof req.body==='string'?JSON.parse(req.body):req.body
      if(typeof note!=='string'||note.length>2000||!Number.isSafeInteger(amount)||amount<1)
        return res.status(400).json({error:'Check the amount and message length.'})
      const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})
      return res.json({payments:await extract(note,today,amount,key)})
    }
    return res.status(404).json({error:'Unknown action.'})
  }catch{
    return res.status(502).json({error:'Could not process this message. Retry or use manual entry.'})
  }
}
