const $=id=>document.getElementById(id)
const safe=url=>typeof url==='string' && /^https:\/\/(www\.)?tiktok\.com\//.test(url)
function render([name,items,url]){
 $('title').textContent=name
 $('rows').replaceChildren()
 for(const line of items.split('\n').filter(x=>x.trim())){
  const [label,price]=line.split('|')
  const row=document.createElement('div'),amount=document.createElement('b')
  amount.textContent=price?.trim()||''
  row.append(label.trim(),amount)
  $('rows').append(row)
 }
 $('watch').hidden=!safe(url)
 if(safe(url))$('watch').href=url
}
const values=()=>[$('cafe').value.trim(),$('items').value.trim(),$('posts').value]
function preview(){render(values());$('result').hidden=true;$('error').textContent=''}
function create(event){
 event.preventDefault()
 try{
  const data=values()
  if(!data[0]||!data[1])throw Error()
  const link=location.origin+location.pathname+'#m='+btoa(Array.from(new TextEncoder().encode(JSON.stringify(data)),n=>String.fromCharCode(n)).join(''))
  if(link.length>1800)throw Error()
  const qr=qrcode(0,'M');qr.addData(link);qr.make()
  const c=$('result').querySelector('canvas'),ctx=c.getContext('2d'),n=qr.getModuleCount()
  c.width=c.height=(n+8)*10
  ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black'
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+4)*10,(y+4)*10,10,10)
  $('download').href=c.toDataURL();$('open').href=link;$('result').hidden=false
  $('result').scrollIntoView({block:'center'})
 }catch{$('error').textContent='Enter a café name and a shorter menu, then try again.'}
}
async function account(){
 const profile=JSON.parse(sessionStorage.getItem('profile')||'null')
 if(profile){
  $('status').textContent='Connected as '+profile.name
  $('use').hidden=$('logout').hidden=false
  $('use').onclick=()=>{$('cafe').value=profile.name;preview()}
  $('logout').onclick=()=>{sessionStorage.removeItem('profile');location.replace(location.pathname)}
  if(profile.posts?.length){
   for(const [name,url] of profile.posts)if(safe(url))$('posts').add(new Option(name,url))
   $('posts').hidden=false
  }else if(profile.posts===false)$('status').textContent+=' · Video access unavailable.';else if(profile.posts)$('status').textContent+=' · No public videos found.'
  return
 }
 const cfg=await fetch('./auth/config').then(r=>r.json()).catch(()=>({}))
 $('login').hidden=!cfg.ready
 $('status').textContent=cfg.ready?'Import your TikTok display name'+(cfg.videos?' and choose a public video to link.':'.'):'TikTok is not connected. You can still create a menu.'
 if(location.search.includes('auth='))$('status').textContent='Connection failed or cancelled. Try again.'
}
if(location.hash.startsWith('#m=')){
 document.body.className='guest'
 try{
  const data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(3,1803)),c=>c.charCodeAt(0))))
  if(!Array.isArray(data)||!data.every(x=>typeof x==='string'))throw Error()
  render(data)
 }catch{$('title').textContent='Invalid menu link'}
}else{
 $('editor').oninput=preview;$('editor').onsubmit=create;preview();account()
}
