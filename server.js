const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, "data.json");

app.use(express.json({limit:"5mb"}));
app.use(express.static(path.join(__dirname,"public")));

function load(){
  if(!fs.existsSync(DATA)) fs.writeFileSync(DATA, JSON.stringify({
    products:[{
      id:"panda-lamp",
      name:"Panda Lamp",
      price:1499,
      oldPrice:1999,
      description:"A cute premium panda lamp that adds a warm, cozy glow to your room.",
      specs:["USB powered","Soft warm light","Cute panda design","Great for bedroom & gifting"],
      image:"",
      active:true,
      featured:true
    }],
    orders:[]
  },null,2));
  return JSON.parse(fs.readFileSync(DATA,"utf8"));
}
function save(d){fs.writeFileSync(DATA,JSON.stringify(d,null,2))}
function orderId(){return "MFH-"+new Date().toISOString().slice(0,10).replaceAll("-","")+ "-" + crypto.randomBytes(2).toString("hex").toUpperCase();}

app.get("/api/products",(req,res)=>res.json(load().products.filter(p=>p.active)));
app.get("/api/products/all",(req,res)=>res.json(load().products));
app.post("/api/products",(req,res)=>{
  const d=load(); const p={id:"p-"+crypto.randomBytes(5).toString("hex"),...req.body};
  d.products.push(p); save(d); res.json(p);
});
app.put("/api/products/:id",(req,res)=>{
  const d=load(); const i=d.products.findIndex(p=>p.id===req.params.id);
  if(i<0) return res.status(404).json({error:"Not found"});
  d.products[i]={...d.products[i],...req.body}; save(d); res.json(d.products[i]);
});
app.delete("/api/products/:id",(req,res)=>{
  const d=load(); d.products=d.products.filter(p=>p.id!==req.params.id); save(d); res.json({ok:true});
});
app.get("/api/orders",(req,res)=>res.json(load().orders));
app.post("/api/orders",(req,res)=>{
  const d=load(); const o={id:orderId(),createdAt:new Date().toISOString(),status:"New",...req.body};
  d.orders.unshift(o); save(d); res.json(o);
});
app.put("/api/orders/:id",(req,res)=>{
  const d=load(); const o=d.orders.find(x=>x.id===req.params.id);
  if(!o) return res.status(404).json({error:"Not found"});
  o.status=req.body.status||o.status; save(d); res.json(o);
});
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT,()=>console.log(`MAFHAH running on http://localhost:${PORT}`));
