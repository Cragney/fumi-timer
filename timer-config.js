// Shared timer settings for the full-screen timer and the standalone settings page.
(()=>{
'use strict'
const DEFAULTS=Object.freeze({focus:25,rest:5})
const LIMITS=Object.freeze({
 focus:Object.freeze({min:1,max:180}),
 rest:Object.freeze({min:1,max:60})
})
const KEY='fumiTimerSettings'
const FIELDS=['focus','rest']
function normalize(value){
 const source=value&&typeof value==='object'?value:{}
 const clean={}
 for(const field of FIELDS){
  const n=source[field],{min,max}=LIMITS[field]
  clean[field]=Number.isInteger(n)&&n>=min&&n<=max?n:DEFAULTS[field]
 }
 return clean
}
function load(){
 try{return normalize(JSON.parse(localStorage.getItem(KEY)||'null'))}
 catch{return normalize(null)}
}
function save(value){
 const clean=normalize(value)
 try{localStorage.setItem(KEY,JSON.stringify(clean));return clean}
 catch{return null}
}
function duration(value,rest){
 const clean=normalize(value)
 return (rest?clean.rest:clean.focus)*60000
}
window.FumiTimerConfig=Object.freeze({KEY,DEFAULTS,LIMITS,normalize,load,save,duration})
})()
