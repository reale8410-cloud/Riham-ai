import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
dotenv.config();
const app=express(); app.use(cors()); app.use(express.json({limit:'1mb'}));
const API_KEY=process.env.GEMINI_API_KEY; const MODEL=process.env.GEMINI_MODEL||'gemini-2.5-flash';
app.post('/api/roast',async(req,res)=>{try{
 if(!API_KEY)return res.status(500).json({error:'Server API key missing. Set GEMINI_API_KEY in deployment environment.'});
 const messages=Array.isArray(req.body.messages)?req.body.messages:[];
 const contents=messages.map(m=>({role:m.role==='user'?'user':'model',parts:[{text:String(m.content||'')}]}));
 const endpoint=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent?key=${encodeURIComponent(API_KEY)}`;
 const upstream=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:String(req.body.systemPrompt||'You are ULTO AI.')} ]},contents,generationConfig:{temperature:1,maxOutputTokens:500}})});
 const data=await upstream.json(); if(!upstream.ok)return res.status(upstream.status).json({error:data?.error?.message||'Gemini API request failed'});
 const reply=data?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('').trim(); if(!reply)return res.status(502).json({error:'Gemini returned an empty response.'}); res.json({reply});
 }catch(e){res.status(500).json({error:'Proxy request failed',detail:e.message})}});
const __dirname=path.dirname(fileURLToPath(import.meta.url));
app.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('ULTO AI server listening'));
