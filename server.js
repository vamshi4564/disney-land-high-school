const express=require('express'),http=require('http'),fs=require('fs'),path=require('path');
const {Server}=require('socket.io');
const app=express(),server=http.createServer(app),io=new Server(server),PORT=process.env.PORT||3000;
const DATA=path.join(__dirname,'realtime-state.json'),keys=['dl_settings','dl_notices','dl_events','dl_gallery','dl_attendance'];
function read(){try{return JSON.parse(fs.readFileSync(DATA,'utf8'))}catch{return {}}}
function write(x){fs.writeFileSync(DATA,JSON.stringify(x,null,2))}
app.use(express.static(__dirname));app.get('/api/health',(q,r)=>r.json({ok:true,clients:io.engine.clientsCount,time:new Date().toISOString()}));
io.on('connection',s=>{s.emit('state:init',read());s.on('state:sync',state=>{const clean={};for(const k of keys)if(typeof state?.[k]==='string')clean[k]=state[k];write(clean);s.broadcast.emit('state:sync',clean)})});
app.get('*',(q,r)=>r.sendFile(path.join(__dirname,'index.html')));server.listen(PORT,()=>console.log(`Running at http://localhost:${PORT}`));
