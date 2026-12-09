import http from 'node:http';
import worker from './worker.mjs';
http.createServer(async(req,res)=>{
  const reply=await worker.fetch(new Request(new URL(req.url,'http://localhost'),{method:req.method}));
  res.writeHead(reply.status,Object.fromEntries(reply.headers));res.end(Buffer.from(await reply.arrayBuffer()));
}).listen(8787,'127.0.0.1');
