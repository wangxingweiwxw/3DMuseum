export async function handleRequest(request,env){
 const url=new URL(request.url);
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 if(url.pathname==='/api/health')return new Response(request.method==='HEAD'?null:JSON.stringify({status:'ok',project:'3DMuseum',hosting:'Cloudflare Workers + Static Assets'}),{headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
 if(url.pathname.startsWith('/api/'))return new Response('Not found',{status:404});
 return env.ASSETS.fetch(request);
}
export default {fetch(request,env){return handleRequest(request,env);}};
