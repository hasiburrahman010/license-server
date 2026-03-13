const express = require("express")
const fs = require("fs")

const app = express()

app.use(express.json())
app.use(express.static(__dirname))

let licenses = {}

if (fs.existsSync("licenses.json")) {
licenses = JSON.parse(fs.readFileSync("licenses.json"))
}

function saveLicenses(){
fs.writeFileSync("licenses.json",JSON.stringify(licenses,null,2))
}

function generateKey(){

let chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

let key="HRH-"

for(let i=0;i<12;i++){
key+=chars[Math.floor(Math.random()*chars.length)]
}

return key
}

// homepage
app.get("/",(req,res)=>{
res.send("Hasib License Server Running")
})

// generate license
app.get("/generate",(req,res)=>{

let key=generateKey()

licenses[key]={
device:null,
active:true
}

saveLicenses()

res.json({key:key})

})

// verify license
app.post("/verify",(req,res)=>{

let {key,device}=req.body

if(!licenses[key]){
return res.json({status:"invalid"})
}

if(!licenses[key].device){
licenses[key].device=device
saveLicenses()
}

if(licenses[key].device!==device){
return res.json({status:"device_locked"})
}

res.json({status:"valid"})

})

// user list
app.get("/licenses",(req,res)=>{

res.json(licenses)

})

const PORT = process.env.PORT || 3000

app.listen(PORT,()=>{
console.log("License Server Running")
})