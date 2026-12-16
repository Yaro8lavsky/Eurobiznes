import http from "node:http";
import {readFile} from "node:fs/promises";
import {resolve,dirname,extname,sep} from "node:path";
import {fileURLToPath} from "node:url";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const port=Number(process.env.PORT||8080);
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".webp":"image/webp"};
const server=http.createServer(async(req,res)=>{
 try{
 if(!["GET","HEAD"].includes(req.method)){res.writeHead(405);res.end();return}
 const path=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
 if(path!=="/"&&path!=="/index.html"&&!/^\/(web|src)\/[a-zA-Z0-9._-]+$/.test(path)&&!/^\/assets\/watis\/(board\.webp|properties\/\d{2}\.webp|events\/[AK]\d{2}\.webp|backs\/(property|A|K)\.webp|tokens\/(service|dispenser|tanker|udt)\.webp)$/.test(path)){res.writeHead(404);res.end();return}
 const file=resolve(root,"."+(path==="/" ? "/index.html":path));
 if(!file.startsWith(root+sep)||!types[extname(file)]){res.writeHead(404);res.end();return}
 const body=await readFile(file);res.writeHead(200,{"Content-Type":types[extname(file)],"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});res.end(req.method==="HEAD"?undefined:body);
 }catch{res.writeHead(404);res.end()}
});
server.listen(port,"127.0.0.1",()=>console.log("Watisbiznes: http://127.0.0.1:"+port));
