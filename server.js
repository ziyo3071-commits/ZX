const express=require('express'),multer=require('multer'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const app=express(),PORT=process.env.PORT||3000,PASS=process.env.ADMIN_PASSWORD||'changeme';
const DATA=process.env.DATA_DIR||__dirname;
const DIR=path.join(DATA,'uploads'),DB=path.join(DATA,'data.json');
fs.mkdirSync(DIR,{recursive:true});
const load=()=>{try{return JSON.parse(fs.readFileSync(DB))}catch{return{title:'Bizning muzey',sub:'Faqat ikkimiz uchun',photos:[],song:''}}};
const save=d=>fs.writeFileSync(DB,JSON.stringify(d,null,1));
const rm=f=>f&&fs.unlink(path.join(DIR,path.basename(f)),()=>{});
const sessions=new Set();
const auth=(req,res,next)=>{const m=(req.headers.cookie||'').match(/sid=([a-f0-9]+)/);if(m&&sessions.has(m[1]))return next();res.status(401).json({error:'auth'})};
const mk=kind=>multer({storage:multer.diskStorage({destination:DIR,filename:(q,f,cb)=>cb(null,crypto.randomBytes(8).toString('hex')+path.extname(f.originalname).toLowerCase().replace(/[^.a-z0-9]/g,''))}),
  fileFilter:(q,f,cb)=>cb(null,f.mimetype.startsWith(kind+'/')),limits:{fileSize:25*1024*1024}});
const upPhoto=mk('image'),upSong=mk('audio');
app.use(express.json());
app.get('/three.min.js',(q,r)=>r.sendFile(path.join(__dirname,'node_modules','three','build','three.min.js')));
app.use('/uploads',express.static(DIR,{maxAge:'7d'}));
app.use(express.static(path.join(__dirname,'public')));
app.get('/admin',(q,r)=>r.sendFile(path.join(__dirname,'public','admin.html')));
app.get('/api/museum',(q,r)=>r.json(load()));
app.post('/api/login',(q,r)=>{
  const a=Buffer.from(String(q.body.password||'')),b=Buffer.from(PASS);
  if(a.length===b.length&&crypto.timingSafeEqual(a,b)){const id=crypto.randomBytes(24).toString('hex');sessions.add(id);
    r.setHeader('Set-Cookie',`sid=${id}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`);return r.json({ok:1})}
  setTimeout(()=>r.status(401).json({error:'bad'}),600);
});
app.get('/api/check',auth,(q,r)=>r.json({ok:1}));
app.post('/api/save',auth,(q,r)=>{const d=load();d.title=String(q.body.title||'').slice(0,80)||d.title;d.sub=String(q.body.sub||'').slice(0,160);save(d);r.json(d)});
app.post('/api/photos',auth,upPhoto.single('photo'),(q,r)=>{
  if(!q.file)return r.status(400).json({error:'file'});
  const d=load();d.photos.push({id:crypto.randomBytes(6).toString('hex'),file:q.file.filename,cap:''});save(d);r.json(d)});
app.put('/api/photos/:id',auth,(q,r)=>{const d=load(),p=d.photos.find(x=>x.id===q.params.id);if(p)p.cap=String(q.body.cap||'').slice(0,80);save(d);r.json(d)});
app.delete('/api/photos/:id',auth,(q,r)=>{const d=load(),p=d.photos.find(x=>x.id===q.params.id);if(p){rm(p.file);d.photos=d.photos.filter(x=>x!==p);save(d)}r.json(d)});
app.post('/api/song',auth,upSong.single('song'),(q,r)=>{
  if(!q.file)return r.status(400).json({error:'file'});
  const d=load();rm(d.song);d.song=q.file.filename;save(d);r.json(d)});
app.delete('/api/song',auth,(q,r)=>{const d=load();rm(d.song);d.song='';save(d);r.json(d)});
app.listen(PORT,'0.0.0.0',()=>console.log('Muzey: http://localhost:'+PORT+'  Admin: /admin'));
