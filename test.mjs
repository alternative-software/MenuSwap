import test from 'node:test'
import assert from 'node:assert/strict'
import worker from './worker.mjs'
const env={TIKTOK_CLIENT_KEY:'test',TIKTOK_CLIENT_SECRET:'private',ENABLE_VIDEO_LIST:'true'}
const call=(path,cookie='')=>worker.fetch(new Request('https://menuswap.site/auth/'+path,{headers:{cookie}}),env)
test('OAuth rejects unmatched state and keeps credentials server-side',async t=>{
 const start=await call('start')
 const cookie=start.headers.get('set-cookie').split(';')[0]
 const url=new URL(start.headers.get('location'))
 assert.equal(url.searchParams.get('redirect_uri'),'https://menuswap.site/auth/callback')
 assert(!url.href.includes('private'))
 const state=url.searchParams.get('state')
 assert.equal((await call('callback?code=x&state=wrong',cookie)).headers.get('location'),'/?auth=cancelled')
 const responses=[{access_token:'secret-token',scope:'user.info.basic,video.list'},{data:{user:{display_name:'</script>Jane'}}},{data:{videos:[{title:'Latte',share_url:'https://www.tiktok.com/@example/video/1'}]}}]
 t.mock.method(globalThis,'fetch',async()=>Response.json(responses.shift()))
 const res=await call('callback?code=x&state='+state,cookie)
 const body=await res.text()
 assert(body.includes('Latte')&&!body.includes('secret-token')&&!body.includes('</script>Jane'))
 assert.match(res.headers.get('set-cookie'),/Max-Age=0/)
})
