const $=id=>document.getElementById(id)
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})
const day=(offset,base=today)=>new Date(Date.parse(base)+offset*86400000).toISOString().slice(0,10)
const dateText=d=>new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:'UTC'})
const money=n=>n.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0})
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sum=items=>items.reduce((total,p)=>total+p.amount,0)
const sampleData=()=>({
  cash:18000,bill:34000,due:day(5),next:1046,
  invoices:[
    {id:1042,name:'Sharma Traders',amount:24000,due:day(-3),payments:[]},
    {id:1043,name:'Meera Textiles',amount:12500,due:day(2),payments:[{amount:12500,date:day(2)}]},
    {id:1044,name:'Lotus Print House',amount:18000,due:day(4),payments:[]},
    {id:1045,name:'Patel Stores',amount:9000,due:day(-1),payments:[]}
  ]
})
let db=JSON.parse(localStorage.getItem('hisaab1')||'null')||sampleData()
const hosted=location.protocol==='https:'
let live=false, timer, busy=false, sampleDraft
let briefSummary, briefVersion=0, briefUrl
const selected=()=>db.invoices.find(i=>i.id===Number($('invoice').value))
function toast(message){
  $('toast').textContent=message
  clearTimeout(timer)
  timer=setTimeout(()=>$('toast').textContent='',4800)
}
function save(message){
  localStorage.setItem('hisaab1',JSON.stringify(db))
  render()
  toast(message)
}
const isMissed=payment=>payment.date<today
function paymentLabel(payment){
  return (isMissed(payment)?'Missed':'Promised')+' · '+money(payment.amount)+' due '+dateText(payment.date)
}
function projectedBalances(delayCustomer=''){
  const payments=db.invoices.flatMap(invoice=>invoice.payments.filter(p=>!isMissed(p)).map(payment=>({
    ...payment,date:delayCustomer==='all'||delayCustomer==='customer:'+customerKey(invoice)?day(7,payment.date):payment.date
  })))
  const incoming=Array.from({length:8},(_,index)=>{
    const date=day(index)
    return sum(payments.filter(p=>p.date<=date))
  })
  const balances=incoming.map((amount,index)=>db.cash+amount-(db.due<=day(index)?db.bill:0))
  return {balances,expected:incoming.at(-1)}
}
const customerKey=invoice=>invoice.name.trim().toLowerCase()
function renderDelayOptions(){
  const select=$('delay-customer')
  const previous=select.value
  const customers=new Map(db.invoices.filter(i=>i.payments.some(p=>!isMissed(p))).map(i=>[customerKey(i),i.name]))
  select.replaceChildren(new Option('No delay',''),new Option('All customers','all'))
  for(const [key,name] of customers)select.add(new Option(name,'customer:'+key))
  select.value=Array.from(select.options).some(option=>option.value===previous)?previous:''
  select.disabled=!customers.size
}
function forecast(){
  const selection=$('delay-customer').value
  const baseline=projectedBalances()
  const scenario=selection?projectedBalances(selection):baseline
  const points=scenario.balances
  const chartMinimum=Math.min(...points)
  const firstGap=points.findIndex(value=>value<0)
  const shortfall=firstGap<0?0:-points[firstGap]
  const shortfallDate=firstGap<0?null:day(firstGap)
  $('forecast-comparison').hidden=!selection
  if(selection)$('forecast-comparison').textContent='Without delay '+money(baseline.balances[7])+' · With delay '+money(points[7])+' by '+dateText(day(7))
  $('forecast-incoming').textContent='Includes '+money(scenario.expected)+' in promised payments still to arrive.'
  const missed=sum(db.invoices.flatMap(invoice=>invoice.payments.filter(isMissed)))
  $('missed-promises').hidden=!missed
  $('missed-promises').textContent=money(missed)+' in missed promises is excluded. Review the invoices below.'
  updateCashBrief({
    cash:db.cash,
    projected:points[7],
    through:day(7),
    delayed:Boolean(selection),
    customerDelay:Boolean(selection&&selection!=='all'),
    shortfall,
    shortfallDate
  })
  const bill=db.bill?' · '+money(db.bill)+(db.due<today?' unpaid bill due ':' bill due ')+dateText(db.due):''
  $('balance').innerHTML='<strong>'+money(points[7])+'</strong> By '+dateText(day(7))+bill+(shortfall?' · First shortfall '+money(shortfall)+' on '+dateText(shortfallDate):'')
  const max=Math.max(100,...points),min=Math.min(0,chartMinimum)
  const y=value=>156-(value-min)/(max-min)*134
  const x=i=>57+i*70
  const line=points.map((p,i)=>x(i)+','+y(p)).join(' ')
  const ticks=[max,0,...(min<0?[min]:[max/2])]
  const grid=ticks.filter(v=>v===0||Math.abs(y(v)-y(0))>15).map(v=>`<path d="M55 ${y(v)} H550" stroke="#427064" stroke-dasharray="4 4"/><text x="48" y="${y(v)+4}" text-anchor="end">${Math.round(v/100)/10}k</text>`).join('')
  $('chart').innerHTML=`<svg viewBox="0 0 575 198" role="img" aria-label="Expected daily balances in rupees: ${points.join(', ')}">
  <defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#baff80" stop-opacity=".25"/><stop offset="1" stop-color="#baff80" stop-opacity=".01"/></linearGradient></defs>
  <g font-family="Segoe UI,sans-serif" font-size="13" fill="#bfdacd">${grid}
  <polygon points="57,156 ${line} 547,156" fill="url(#shade)"/>
  <polyline points="${line}" stroke="#cafa90" stroke-width="3" fill="none" stroke-linejoin="round"/>
  ${points.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p)}" r="5" fill="${p<0?'#ff9d73':'#cafa90'}" stroke="#103e34" stroke-width="2"><title>${dateText(day(i))} · ${money(p)}</title></circle><text x="${x(i)}" y="185" text-anchor="middle">${i?dateText(day(i)):'Today'}</text>`).join('')}
  </g></svg>`
}
function render(){
  const previous=$('invoice').value
  const open=db.invoices.filter(i=>i.amount>0)
  $('date').textContent=new Date(today).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
  $('stats').innerHTML=[['Cash on hand',db.cash],['Outstanding',sum(open)],['Overdue',sum(open.filter(i=>i.due<today))]].map(([label,value])=>'<div><small>'+label+'</small><strong>'+money(value)+'</strong></div>').join('')
  $('invoice').innerHTML=open.map(i=>`<option value="${i.id}">${escapeText(i.name)} · #${i.id} · ${money(i.amount)}</option>`).join('')
  if(open.some(i=>i.id===Number(previous))) $('invoice').value=previous
  $('count').textContent=open.length+' open'
  $('rows').innerHTML=open.map(i=>`<button class="row" data-id="${i.id}"><span>${escapeText(i.name)}<small>${escapeText(i.reference||'INV-'+i.id)}</small></span><span>${money(i.amount)}<small class="${i.due<today?'late':''}">Due ${dateText(i.due)}</small></span><span>${i.payments.length?i.payments.map(p=>`<small class="${isMissed(p)?'late':''}">${paymentLabel(p)}</small>`).join(''):'—'}</span><span>Manage →</span></button>`).join('')||'<p>All paid. Add a new invoice to continue.</p>'
  $('connection').textContent=live?'● Sarvam connected':'Connect Sarvam'
  $('mode').textContent=live?'Sarvam AI':'Sample mode'
  $('scan').hidden=!live
  if(hosted){
    $('connection').hidden=true
    $('mic').hidden=!live
    $('note').placeholder=live?'Record or paste a fictional customer message…':'Try the sample message below or enter a promise manually.'
    $('sample').textContent='Try a sample message ↗'
  }
  renderDelayOptions()
  forecast()
}
function showHome(home){
  $('home').hidden=!home
  if(!home)$('brief-player').pause()
  $('heading').textContent=home?'Cash flow':'Invoices'
  $('overview').classList.toggle('active',home)
  $('ledger').classList.toggle('active',!home)
}
$('overview').onclick=()=>showHome(true)
$('ledger').onclick=()=>showHome(false)
$('delay-customer').onchange=forecast
const briefLanguage=$('brief-language')
const savedBriefLanguage=localStorage.getItem('hisaab-brief-language')
if(Array.from(briefLanguage.options).some(option=>option.value===savedBriefLanguage)){
  briefLanguage.value=savedBriefLanguage
}
briefLanguage.onchange=()=>{
  localStorage.setItem('hisaab-brief-language',briefLanguage.value)
  forecast()
}
function updateCashBrief(summary){
  $('cash-brief').hidden=!live||!db.invoices.some(i=>i.payments.length)
  const serialized=JSON.stringify({...summary,language:briefLanguage.value})
  if(serialized===briefSummary&&!$('cash-brief').hidden)return
  briefSummary=serialized
  briefVersion+=1
  const player=$('brief-player')
  if(briefUrl){
    player.pause()
    player.removeAttribute('src')
    player.load()
    URL.revokeObjectURL(briefUrl)
    briefUrl=undefined
  }
  player.hidden=true
  $('brief-text').hidden=true
  $('brief-status').textContent=''
  $('hear-brief').hidden=false
  $('hear-brief').disabled=false
}
$('hear-brief').onclick=async()=>{
  const version=briefVersion
  const summary=JSON.parse(briefSummary)
  $('hear-brief').disabled=true
  $('brief-status').textContent='Preparing audio…'
  try{
    const {audio,text}=await api('brief',summary)
    if(version!==briefVersion)return
    const bytes=Uint8Array.from(atob(audio),char=>char.charCodeAt(0))
    briefUrl=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
    const player=$('brief-player')
    player.src=briefUrl
    player.hidden=false
    $('brief-text').lang=summary.language==='od-IN'?'or-IN':summary.language
    $('brief-text').textContent=text
    $('brief-text').hidden=false
    $('hear-brief').hidden=true
    $('brief-status').textContent=''
    if(!$('home').hidden){
      player.focus({preventScroll:true})
      player.play().catch(()=>{if(version===briefVersion)$('brief-status').textContent='Tap play to listen.'})
    }
  }catch{
    if(version===briefVersion)$('brief-status').textContent='Audio is unavailable. Tap to retry.'
  }finally{
    if(version===briefVersion)$('hear-brief').disabled=false
  }
}
function field(label,id,value='',type='text',extra=''){
  return `<label>${label}<input required type="${type}" id="${id}" value="${escapeText(value)}" ${extra}></label>`
}
const rupees=(label,id,value='',min=1,max=99999999)=>field(label+' (₹)',id,value,'number','min="'+min+'" max="'+max+'" step="1"')
function dialog(title,html,button,action){
  $('dialogTitle').textContent=title
  $('content').innerHTML=html
  $('error').textContent=''
  $('submit').textContent=button
  $('form').onsubmit=async event=>{
    event.preventDefault()
    $('submit').disabled=true
    $('error').textContent=''
    try{
      const next=await action()
      if(typeof next==='function')next()
      else $('modal').close()
    }catch(e){$('error').textContent=e.message}
    finally{$('submit').disabled=false}
  }
  if(!$('modal').open)$('modal').showModal()
}
$('modal').oncancel=e=>{if($('submit').disabled)e.preventDefault()}
$('close').onclick=()=>{if(!$('submit').disabled)$('modal').close()}
function invoiceForm(details={}){
  const scanned=Boolean(details.image)
  const textValue=(value,max)=>typeof value==='string'?value.trim().slice(0,max):''
  const date=textValue(details.due,10)
  const balance=details.balance??details.total
  const amount=Number.isSafeInteger(balance)&&balance>=0&&balance<=99999999?balance:''
  const summary=scanned?'<p>Check the invoice details before adding it. Enter any missing fields.'+(details.balance==null&&amount!==''?' The amount shown is the invoice total. Adjust it if any payment has already been received.':'')+'</p>':''
  const reference=scanned?'<label>Invoice number <input id="reference" maxlength="60" value="'+escapeText(textValue(details.reference,60))+'"></label>':''
  dialog(scanned?'Review scanned invoice':'New invoice',summary+(scanned?'<img id="invoice-preview" alt="Invoice photo">':'')+
    field('Customer','name',textValue(details.customer,60),'text','maxlength="60"')+reference+
    rupees('Unpaid amount in whole rupees','amount',amount)+
    field('Due date','due',scanned?date:day(7),'date'),
    scanned?'Add invoice & attach promise':'Add invoice',()=>{
  const name=$('name').value.trim()
  if(!name)throw Error('Enter a customer name.')
  const reference=$('reference')?.value.trim()
  if(reference&&db.invoices.some(i=>i.reference?.toLowerCase()===reference.toLowerCase()&&i.name.toLowerCase()===name.toLowerCase()))
    throw Error('This invoice number already exists for this customer.')
  const id=db.next++
  db.invoices.unshift({id,name,reference,amount:+$('amount').value,due:$('due').value,payments:[]})
  save('Invoice added')
  $('invoice').value=id
  $('note').value=''
  if(scanned){
    $('modal').close()
    showHome(true)
    $('note').focus()
    document.querySelector('.assistant').scrollIntoView({block:'center'})
  }
  })
  if(scanned){
    const preview=$('invoice-preview')
    const url=URL.createObjectURL(details.image)
    preview.onload=preview.onerror=()=>URL.revokeObjectURL(url)
    preview.src=url
  }
}
$('add').onclick=()=>invoiceForm()
async function prepareInvoicePhoto(file){
  if(file.size<=2500000&&['image/jpeg','image/png','image/webp'].includes(file.type))return file
  try{
    const bitmap=await createImageBitmap(file)
    const canvas=document.createElement('canvas')
    const scale=Math.min(1,1900/Math.max(bitmap.width,bitmap.height))
    canvas.width=Math.round(bitmap.width*scale)
    canvas.height=Math.round(bitmap.height*scale)
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
    bitmap.close()
    const resized=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.85))
    if(resized?.size&&resized.size<=2500000)return resized
  }catch{}
  throw Error('Choose a JPG, PNG or WebP photo under 2.5 MB.')
}
$('scan').onclick=()=>{
  dialog('Scan invoice','<p>Take or choose a clear photo of one invoice. The image is sent to Sarvam Document AI.</p><label>Invoice photo<input id="invoice-photo" type="file" accept="image/*"></label><label><input id="use-sample" type="checkbox"> Use the sample invoice</label>', 'Read invoice',async()=>{
    let image
    if($('use-sample').checked){
      const response=await fetch('/sample-invoice.png')
      if(!response.ok)throw Error('The sample invoice is unavailable.')
      image=await response.blob()
    }else{
      const file=$('invoice-photo').files[0]
      if(!file)throw Error('Choose an invoice photo or use the sample.')
      image=await prepareInvoicePhoto(file)
    }
    $('submit').textContent='Reading invoice…'
    try{
      const details=await api('invoice',image)
      return ()=>invoiceForm({...details,image})
    }catch(error){
      $('submit').textContent='Read invoice'
      throw error
    }
  })
}
$('settings').onclick=()=>dialog('Cash & bills',field('Cash on hand (₹)','cash',db.cash,'number','min="0" max="999999999"')+rupees('Unpaid bill amount','bill',db.bill,0)+field('Bill date','due',db.due,'date')+'<label><input type="checkbox" id="bill-paid"> Bill already paid</label><p>An overdue bill stays in the forecast until paid. If it was paid, enter the cash you have left and mark the bill as paid.</p>','Update forecast',()=>{
  db.cash=+$('cash').value
  db.bill=$('bill-paid').checked?0:+$('bill').value
  db.due=$('due').value
  save('Forecast updated')
})
$('reset').onclick=()=>dialog('Reset demo?','<p>Replace this browser’s invoices and cash settings with the original samples.</p>','Reset demo',()=>{
  db=sampleData()
  sampleDraft=undefined
  $('note').value=''
  $('invoice').value=''
  $('delay-customer').value=''
  save('Demo restored')
})
$('rows').onclick=e=>{
  const i=db.invoices.find(row=>row.id===Number(e.target.closest('button')?.dataset.id))
  if(!i)return
  const details=i.payments.map((p,index)=>`<div class="promise-detail"><p class="${isMissed(p)?'late':''}">${paymentLabel(p)}</p>${isMissed(p)?`<button type="button" data-reschedule="${index}">Set new date</button>`:''}</div>`).join('')
  const allocation=i.payments.length?'<label>Apply receipt to<select id="receipt-allocation" required>'+
    '<option value="">Choose an instalment</option>'+
    i.payments.map((p,index)=>`<option value="${index}">${paymentLabel(p)}</option>`).join('')+
    '<option value="oldest">Invoice balance · oldest instalments first</option></select></label>':''
  dialog(i.name,'<p>Invoice #'+i.id+' · '+money(i.amount)+' outstanding</p>'+details+
    '<button type="button" id="edit">Edit promise →</button>'+
    rupees('Verified payment received','paid','',1,i.amount)+allocation+
    '<p>Record only money you have verified. Cash increases and the amount paid is removed from the selected promise.</p>','Record receipt',()=>{
    const paid=+$('paid').value
    const choice=$('receipt-allocation')?.value
    const payments=choice===undefined||choice==='oldest'?i.payments:[i.payments[Number(choice)]]
    if(choice==='')throw Error('Choose which instalment this receipt pays.')
    if(choice!==undefined&&choice!=='oldest'&&paid>payments[0].amount)
      throw Error('The receipt exceeds this instalment. Split the receipt or apply it to the invoice balance.')
    db.cash+=paid
    i.amount-=paid
    let remaining=paid
    for(const p of payments){
      const used=Math.min(remaining,p.amount)
      p.amount-=used
      remaining-=used
    }
    i.payments=i.payments.filter(p=>p.amount)
    if(!i.payments.length)delete i.promiseNote
    save('Receipt recorded · Cash updated')
  })
  const allocationSelect=$('receipt-allocation')
  if(allocationSelect){
    let manualChoice=false
    if(i.payments.length===1)allocationSelect.value='0'
    allocationSelect.onchange=()=>{manualChoice=Boolean(allocationSelect.value)}
    $('paid').oninput=()=>{
      if(manualChoice||i.payments.length===1)return
      const amount=+$('paid').value
      const matches=i.payments.map((payment,index)=>payment.date===today&&payment.amount===amount?index:-1).filter(index=>index>=0)
      allocationSelect.value=matches.length===1?String(matches[0]):''
    }
  }
  $('edit').onclick=()=>{
    $('modal').close()
    schedule(i,i.payments,i.promiseNote||'')
  }
  for(const button of $('content').querySelectorAll('[data-reschedule]')){
    button.onclick=()=>{
      const payment=i.payments[Number(button.dataset.reschedule)]
      dialog('Reschedule payment','<p>'+paymentLabel(payment)+'</p>'+field('New expected date','rescheduled-date',today,'date','min="'+today+'"'),'Save new date',()=>{
        payment.date=$('rescheduled-date').value
        i.payments.sort((a,b)=>a.date.localeCompare(b.date))
        $('delay-customer').value=''
        save('Payment rescheduled · Forecast updated')
      })
    }
  }
}
function schedule(invoice,parts,note,isSample=false){
  if(!invoice)return toast('Add an invoice first.')
  const readParts=()=>Array.from($('parts').children,row=>({amount:+row.children[0].firstElementChild.value,date:row.children[1].firstElementChild.value}))
  dialog('Review payment promise','<p>'+escapeText(invoice.name)+' · #'+invoice.id+' · '+money(invoice.amount)+' outstanding</p>'+(isSample?'<p>Built-in example · uses a preset schedule.</p>':'')+(note?'<blockquote>'+escapeText(note)+'</blockquote>':'')+'<div id="parts"></div><button type="button" id="plus">＋ Add instalment</button><p id="unallocated" role="status" hidden></p><p>Check amounts and dates. Saving replaces this invoice’s previous promises. Cash changes only when you record a receipt.</p>','Save promise',()=>{
    const payments=readParts()
    if(sum(payments)>invoice.amount)throw Error('Promises exceed the outstanding amount.')
    if(!payments.length&&!invoice.payments.length)throw Error('Add an instalment.')
    invoice.payments=payments.sort((a,b)=>a.date.localeCompare(b.date))
    if(payments.length&&note)invoice.promiseNote=note
    else delete invoice.promiseNote
    $('delay-customer').value=''
    $('note').value=''
    sampleDraft=undefined
    if(payments.length){
      if(live)showHome(true)
    }
    save(payments.length?'Promise saved · Forecast updated':'Promise removed')
    if(!$('home').hidden && window.innerWidth<=850){
      requestAnimationFrame(()=>document.querySelector('.forecast').scrollIntoView({block:'center'}))
    }
  })
  const mentionsRemainder=/\b(?:baaki|baki|the rest|the remainder|remaining balance)\b|बाकी|शेष|மீதி|മിച്ചം|మిగతా|ಉಳಿದ|বাকি|बाकीचे|બાકી|ਬਾਕੀ|ବାକି/iu.test(note)
  function updateWarning(){
    const remaining=invoice.amount-sum(readParts())
    $('unallocated').hidden=!mentionsRemainder||remaining<=0
    $('unallocated').textContent=remaining>0?money(remaining)+' is still unallocated. Check whether the customer promised another instalment.':''
  }
  function addPart(part={}){
    const row=document.createElement('div')
    row.className='part'
    row.innerHTML=rupees('Amount','',part.amount??'')+field('Expected date','',part.date??'','date')+'<button type="button" aria-label="Remove instalment">×</button>'
    row.lastChild.onclick=()=>{
      row.remove()
      if(!$('parts').children.length)$('submit').textContent='Clear promise'
      updateWarning()
    }
    $('parts').append(row)
    $('submit').textContent='Save promise'
    updateWarning()
  }
  $('plus').onclick=()=>addPart()
  $('parts').oninput=updateWarning
  if(parts.length)parts.forEach(p=>addPart(p||{}))
  else addPart()
}
async function api(path,data){
  const url=hosted?'/api/hisaab?action='+path:'/'+path
  const response=await fetch(url,data?{method:'POST',body:data instanceof Blob?data:JSON.stringify(data)}:{})
  const result=await response.json()
  if(!response.ok)throw Error(result.error)
  return result
}
$('connection').onclick=()=>dialog('Connect Sarvam','<p>Use your Indus API key for live Saaras transcription and Sarvam 105B extraction. The local server keeps it in memory until disconnected or stopped. Connecting runs one short test request. Audio and messages you analyze go to Sarvam.</p>'+field('API key','secret','','password','autocomplete="off"')+(live?'<button type="button" id="disconnect">Disconnect</button>':''),'Connect & test',async()=>{
  if(!$('secret').value.trim())throw Error('Enter a key.')
  live=(await api('connect',{key:$('secret').value})).connected
  render()
  toast('Sarvam connected')
})
$('modal').addEventListener('close',()=>{if($('secret'))$('secret').value=''})
$('content').onclick=async e=>{
  if(e.target.id==='disconnect'){
    try{
      await api('connect',{key:''})
      live=false
      render()
      $('modal').close()
    }catch(err){$('error').textContent=err.message}
  }
}
$('manual').onclick=()=>schedule(selected(),[],$('note').value)
$('invoice').onchange=()=>{
  $('note').value=''
  sampleDraft=undefined
}
function sample(i){
  const first=Math.min(i.amount,5000)
  const rest=i.amount-first
  return {note:'Kal '+money(first)+' bhej dunga'+(rest?', baaki 4 din mein.':'.'),payments:[{amount:first,date:day(1)},...(rest?[{amount:rest,date:day(4)}]:[])]}
}
function extractionRequest(note,amount){
  const guidance='Extract future promises only. Ignore completed payments. If the customer promises baaki, बाकी, or the rest, include it as a separate instalment for the unpaid remainder of INR '+amount+' after preceding promises. Calculate each relative date from today. Customer message follows: '
  return {note:guidance+note,today,amount}
}
function futureParts(payments){
  return payments.filter(p=>p && (p.amount==null || Number(p.amount)>0) && (!p.date || p.date>=today))
}
$('sample').onclick=()=>{
  if(!selected())return toast('Add an invoice first.')
  sampleDraft={invoiceId:selected().id,...sample(selected())}
  $('note').value=sampleDraft.note
}
$('note').oninput=() => {sampleDraft=undefined}
function lock(value){
  busy=value
  for(const id of ['invoice','sample','manual','review','note','reset','add','scan','connection','rows','ledger'])$(id).inert=value
  $('review').disabled=value
}
$('review').onclick=async()=>{
  const i=selected()
  if(!i)return toast('Add an invoice first.')
  const note=$('note').value.trim()
  if(!note)return toast('Try a sample or enter a customer message.')
  lock(true)
  $('review').textContent='Reading message…'
  try{
    let parts=[]
    const isSample=sampleDraft?.invoiceId===i.id&&sampleDraft.note===note
    if(isSample)parts=sampleDraft.payments
    else if(live)parts=futureParts((await api('extract',extractionRequest(note,i.amount))).payments)
    if(!parts.length)toast(live?'No firm promise detected. Enter confirmed details manually.':'Sample mode · Enter amounts manually or connect Sarvam.')
    schedule(i,parts,note,isSample)
    if(!parts.length)$('error').textContent=live?'No firm promise detected. Confirm details first.':'Sample mode · Enter the amounts and dates below.'
  }catch(err){toast(err.message)}
  finally{lock(false);$('review').textContent='Review promise →'}
}
let recorder
$('mic').onclick=async()=>{
  if(recorder?.state==='recording')return recorder.stop()
  if(busy)return
  if(!live)return $('connection').click()
  let stream
  lock(true)
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true})
    const type=['audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t))
    if(!type)throw Error('Unsupported browser')
    recorder=new MediaRecorder(stream,{mimeType:type})
    const chunks=[]
    recorder.ondataavailable=e=>chunks.push(e.data)
    recorder.onstop=async()=>{
      clearTimeout(limit)
      stream.getTracks().forEach(track=>track.stop())
      $('mic').textContent='Transcribing…'
      try{
        const result=await api('listen',new Blob(chunks,{type}))
        sampleDraft=undefined
        $('note').value=result.note||''
        if(!result.note)toast('No speech detected. Please try again.')
      }catch(e){toast(e.message)}
      finally{lock(false);$('mic').textContent='● Record'}
    }
    recorder.start()
    const limit=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},25000)
    $('mic').textContent='■ Stop · 25s max'
  }catch(e){
    stream?.getTracks().forEach(track=>track.stop())
    lock(false)
    toast('Allow microphone access in Chrome or Edge, or paste a message.')
  }
}
render()
api('status').then(result=>{live=result.connected;render()}).catch(()=>toast(hosted?'Sample mode available.':'Start Hisaab with the local launcher.'))
