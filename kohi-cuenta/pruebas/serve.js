const http=require('http'),fs=require('fs'),b=require('./build.js');
module.exports=(opt={})=>new Promise(r=>{const s=http.createServer(async(q,p)=>{const u=new URL(q.url,'http://x');const f='/home/user/t36/assets'+u.pathname;
 if(u.pathname==='/'){p.setHeader('content-type','text/html');return p.end(await b(opt.trial!==false,opt.over))}
 if(fs.existsSync(f)&&fs.statSync(f).isFile()){p.setHeader('content-type',f.endsWith('css')?'text/css':'text/javascript');return p.end(fs.readFileSync(f))}
 if(fs.existsSync('.'+u.pathname))return p.end(fs.readFileSync('.'+u.pathname));p.statusCode=404;p.end()}).listen(0,()=>r({url:`http://localhost:${s.address().port}/?view=kc-cuenta`,close:()=>s.close()}))});
