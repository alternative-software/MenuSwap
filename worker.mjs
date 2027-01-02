const origin='https://menuswap.site'
const callback=origin+'/auth/callback'
const api='https://open.tiktokapis.com/v2/'
const cookie=(value,age)=>'__Host-flow='+value+'; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age='+age
const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"}
function redirect(location,state=''){
 return new Response(null,{status:303,headers:{...headers,Location:location,'Set-Cookie':cookie(state,state?600:0)}})
}
export default {async fetch(request,env){
 const url=new URL(request.url)
 if(!url.pathname.startsWith('/auth/')){
  const result=await env.ASSETS.fetch(request)
  const res=new Response(result.body,result)
  for(const [k,v] of Object.entries(headers)) if(k!=='Cache-Control')res.headers.set(k,v)
  return res
 }
 const keys={client_key:env.TIKTOK_CLIENT_KEY,client_secret:env.TIKTOK_CLIENT_SECRET}
 const ready=!!(url.origin===origin && keys.client_key && keys.client_secret)
 const videos=env.ENABLE_VIDEO_LIST==='true'
 if(url.pathname==='/auth/config')return Response.json({ready,videos},{headers})
 if(!ready)return new Response('TikTok connection is not configured.',{status:503,headers})
 if(url.pathname==='/auth/start'){
  const state=crypto.randomUUID()
  const params=new URLSearchParams({client_key:keys.client_key,response_type:'code',scope:videos?'user.info.basic,video.list':'user.info.basic',redirect_uri:callback,state})
  return redirect('https://www.tiktok.com/v2/auth/authorize/?'+params,state)
 }
 const q=url.searchParams
 const state=request.headers.get('cookie')?.match(/(?:^|; )__Host-flow=([a-f0-9-]{36})(?:;|$)/)?.[1]
 if(url.pathname!=='/auth/callback'||!state||state!==q.get('state')||!q.get('code')) return redirect('/?auth=cancelled')
 try{
  const token=await fetch(api+'oauth/token/',{method:'POST',body:new URLSearchParams({...keys,code:q.get('code'),grant_type:'authorization_code',redirect_uri:callback})}).then(r=>r.json())
  if(!token.access_token)throw Error()
  const auth={Authorization:'Bearer '+token.access_token}
  const user=await fetch(api+'user/info/?fields=display_name',{headers:auth}).then(r=>r.json())
  const name=user.data?.user?.display_name
  if(!name)throw Error()
  let posts=videos?false:null
  if(videos&&token.scope?.split(',').includes('video.list')){
   const data=await fetch(api+'video/list/?fields=id,title,share_url',{method:'POST',headers:{...auth,'Content-Type':'application/json'},body:'{"max_count":10}'}).then(r=>r.json())
   posts=data.data?.videos?.map(v=>[v.title||'TikTok video',v.share_url])??false
  }
  // Pass only display data to same-origin session storage. Tokens never leave the worker.
  const nonce=crypto.randomUUID()
  const payload=JSON.stringify({name,posts}).replaceAll('<','\\u003c')
  return new Response(`<!doctype html><meta charset=utf-8><title>MenuSnap</title><script nonce="${nonce}">sessionStorage.setItem('profile',JSON.stringify(${payload}));location.replace('/#editor')</script>`,{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Set-Cookie':cookie('',0),'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; script-src 'nonce-"+nonce+"'"}})
 }catch{return redirect('/?auth=failed')}
}}
