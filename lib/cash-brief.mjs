// Keep the forecast values in code and localize only the narration.
export const cashBriefs={
  'hi-IN':{
    cash:a=>`अभी आपके पास ${a} रुपये हैं।`,
    expected:'अगर वादे के मुताबिक भुगतान आए, तो', delayed:'अगर भुगतान सात दिन देर से आए, तो',
    customerDelay:'अगर इस ग्राहक का भुगतान सात दिन देर से आए, तो',
    balance:(d,a)=>`${d} तक ${a} रुपये बच सकते हैं।`,
    shortage:(d,a)=>`${d} को ${a} रुपये की कमी हो सकती है।`
  },
  'en-IN':{
    cash:a=>`You have ${a} rupees on hand.`,
    expected:'If payments arrive as promised,', delayed:'If payments arrive seven days late,',
    customerDelay:'If this customer pays seven days late,',
    balance:(d,a)=>`by ${d} you could have ${a} rupees left.`,
    shortage:(d,a)=>`on ${d} you could be short by ${a} rupees.`
  },
  'bn-IN':{
    cash:a=>`এখন আপনার হাতে ${a} টাকা আছে।`,
    expected:'কথা অনুযায়ী পেমেন্ট এলে,', delayed:'পেমেন্ট সাত দিন দেরিতে এলে,',
    customerDelay:'এই গ্রাহকের পেমেন্ট সাত দিন দেরিতে এলে,',
    balance:(d,a)=>`${d} পর্যন্ত ${a} টাকা বাকি থাকতে পারে।`,
    shortage:(d,a)=>`${d} তারিখে ${a} টাকার ঘাটতি হতে পারে।`
  },
  'ta-IN':{
    cash:a=>`இப்போது உங்கள் கையில் ${a} ரூபாய் உள்ளது.`,
    expected:'சொன்னபடி பணம் வந்தால்,', delayed:'பணம் ஏழு நாட்கள் தாமதமாக வந்தால்,',
    customerDelay:'இந்த வாடிக்கையாளரின் பணம் ஏழு நாட்கள் தாமதமாக வந்தால்,',
    balance:(d,a)=>`${d} அன்று ${a} ரூபாய் மீதம் இருக்கலாம்.`,
    shortage:(d,a)=>`${d} அன்று ${a} ரூபாய் பற்றாக்குறை ஏற்படலாம்.`
  },
  'te-IN':{
    cash:a=>`ప్రస్తుతం మీ చేతిలో ${a} రూపాయలు ఉన్నాయి.`,
    expected:'చెప్పిన సమయానికి చెల్లింపులు వస్తే,', delayed:'చెల్లింపులు ఏడు రోజులు ఆలస్యంగా వస్తే,',
    customerDelay:'ఈ కస్టమర్ చెల్లింపు ఏడు రోజులు ఆలస్యంగా వస్తే,',
    balance:(d,a)=>`${d} నాటికి ${a} రూపాయలు మిగలవచ్చు.`,
    shortage:(d,a)=>`${d} నాటికి ${a} రూపాయల కొరత ఉండవచ్చు.`
  },
  'kn-IN':{
    cash:a=>`ಈಗ ನಿಮ್ಮ ಬಳಿ ${a} ರೂಪಾಯಿ ಇದೆ.`,
    expected:'ಹೇಳಿದಂತೆ ಪಾವತಿ ಬಂದರೆ,', delayed:'ಪಾವತಿ ಏಳು ದಿನ ತಡವಾಗಿ ಬಂದರೆ,',
    customerDelay:'ಈ ಗ್ರಾಹಕರ ಪಾವತಿ ಏಳು ದಿನ ತಡವಾಗಿ ಬಂದರೆ,',
    balance:(d,a)=>`${d} ರ ವೇಳೆಗೆ ${a} ರೂಪಾಯಿ ಉಳಿಯಬಹುದು.`,
    shortage:(d,a)=>`${d} ರಂದು ${a} ರೂಪಾಯಿ ಕೊರತೆ ಉಂಟಾಗಬಹುದು.`
  },
  'ml-IN':{
    cash:a=>`ഇപ്പോൾ നിങ്ങളുടെ കൈയിൽ ${a} രൂപയുണ്ട്.`,
    expected:'പറഞ്ഞ സമയത്ത് പണം ലഭിച്ചാൽ,', delayed:'പണം ഏഴു ദിവസം വൈകി ലഭിച്ചാൽ,',
    customerDelay:'ഈ ഉപഭോക്താവിന്റെ പണം ഏഴു ദിവസം വൈകി ലഭിച്ചാൽ,',
    balance:(d,a)=>`${d} ആകുമ്പോഴേക്കും ${a} രൂപ ബാക്കിയുണ്ടാകാം.`,
    shortage:(d,a)=>`${d} ന് ${a} രൂപയുടെ കുറവുണ്ടാകാം.`
  },
  'mr-IN':{
    cash:a=>`सध्या तुमच्याकडे ${a} रुपये आहेत.`,
    expected:'ठरल्याप्रमाणे पैसे आले तर', delayed:'पैसे सात दिवस उशिरा आले तर',
    customerDelay:'या ग्राहकाचे पैसे सात दिवस उशिरा आले तर',
    balance:(d,a)=>`${d} पर्यंत ${a} रुपये शिल्लक राहू शकतात.`,
    shortage:(d,a)=>`${d} रोजी ${a} रुपये कमी पडू शकतात.`
  },
  'gu-IN':{
    cash:a=>`હાલ તમારી પાસે ${a} રૂપિયા છે.`,
    expected:'વચન મુજબ ચુકવણી આવે તો', delayed:'ચુકવણી સાત દિવસ મોડી આવે તો',
    customerDelay:'આ ગ્રાહકની ચુકવણી સાત દિવસ મોડી આવે તો',
    balance:(d,a)=>`${d} સુધીમાં ${a} રૂપિયા બચી શકે છે.`,
    shortage:(d,a)=>`${d} ના રોજ ${a} રૂપિયા ઓછા પડી શકે છે.`
  },
  'pa-IN':{
    cash:a=>`ਹੁਣ ਤੁਹਾਡੇ ਕੋਲ ${a} ਰੁਪਏ ਹਨ।`,
    expected:'ਜੇ ਵਾਅਦੇ ਮੁਤਾਬਕ ਭੁਗਤਾਨ ਆਵੇ, ਤਾਂ', delayed:'ਜੇ ਭੁਗਤਾਨ ਸੱਤ ਦਿਨ ਦੇਰ ਨਾਲ ਆਵੇ, ਤਾਂ',
    customerDelay:'ਜੇ ਇਸ ਗਾਹਕ ਦਾ ਭੁਗਤਾਨ ਸੱਤ ਦਿਨ ਦੇਰ ਨਾਲ ਆਵੇ, ਤਾਂ',
    balance:(d,a)=>`${d} ਤੱਕ ${a} ਰੁਪਏ ਬਚ ਸਕਦੇ ਹਨ।`,
    shortage:(d,a)=>`${d} ਨੂੰ ${a} ਰੁਪਏ ਦੀ ਘਾਟ ਹੋ ਸਕਦੀ ਹੈ।`
  },
  'od-IN':{
    cash:a=>`ଏବେ ଆପଣଙ୍କ ପାଖରେ ${a} ଟଙ୍କା ଅଛି।`,
    expected:'କଥା ଅନୁସାରେ ଟଙ୍କା ଆସିଲେ,', delayed:'ଟଙ୍କା ସାତ ଦିନ ବିଳମ୍ବରେ ଆସିଲେ,',
    customerDelay:'ଏହି ଗ୍ରାହକଙ୍କ ଟଙ୍କା ସାତ ଦିନ ବିଳମ୍ବରେ ଆସିଲେ,',
    balance:(d,a)=>`${d} ସୁଦ୍ଧା ${a} ଟଙ୍କା ବଳିପାରେ।`,
    shortage:(d,a)=>`${d} ରେ ${a} ଟଙ୍କା କମ୍ ପଡ଼ିପାରେ।`
  }
}

export function formatCashBrief(summary,language){
  const locale=language==='od-IN'?'or-IN':language
  const {cash,projected,through,shortfall,shortfallDate,delayed,customerDelay}=summary
  const words=cashBriefs[language]
  const amount=new Intl.NumberFormat(locale,{numberingSystem:'latn'})
  const dates=new Intl.DateTimeFormat(locale,{day:'numeric',month:'long',timeZone:'UTC',numberingSystem:'latn'})
  const money=value=>amount.format(Math.abs(value))
  const date=value=>dates.format(new Date(value))
  const condition=customerDelay===true?words.customerDelay:(delayed===true?words.delayed:words.expected)
  const shortage=shortfall>0?words.shortage(date(shortfallDate),money(shortfall)):''
  let outlook
  if(shortfall>0&&projected===-shortfall){
    outlook=shortage
  }else{
    const describeBalance=projected<0?words.shortage:words.balance
    outlook=describeBalance(date(through),money(projected))
    if(shortage)outlook+=' '+shortage
  }
  return words.cash(money(cash))+' '+condition+' '+outlook
}
