// Desenha os ícones (lótus dourada sobre índigo). Uso: node icone.js <pasta res de saída>
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const o=process.argv[2],b=await chromium.launch(),p=await b.newPage();
const P=[['#bd9140','M0 0C-60 20-122 8-150-26-124-38-104-38-88-33','M0 0C60 20 122 8 150-26 124-38 104-38 88-33'],['#d1a850','M0 0C-70 2-112-30-122-76-96-76-72-66-56-50','M0 0C70 2 112-30 122-76 96-76 72-66 56-50'],['#e3c06d','M0 0C-62-18-84-66-66-118-38-102-22-76-19-50','M0 0C62-18 84-66 66-118 38-102 22-76 19-50'],['#f7e6b5','M0 0C-44-34-44-92 0-140 44-92 44-34 0 0Z']];
const lo=P.map(([c,...d])=>d.map(x=>`<path fill="${c}" stroke="#151c42" stroke-width="7" d="${x}"/>`).join('')).join('');
const foto=async(px,f,svg)=>{await p.setViewportSize({width:px,height:px});await p.setContent(`<style>*{margin:0}svg{display:block}</style><svg width="${px}" height="${px}" viewBox="0 0 108 108">${svg}</svg>`);fs.mkdirSync(f.replace(/\/[^/]+$/,''),{recursive:true});await p.screenshot({path:f,omitBackground:true})};
for(const[d,k]of[['mdpi',1],['hdpi',1.5],['xhdpi',2],['xxhdpi',3],['xxxhdpi',4]]){
await foto(108*k,`${o}/mipmap-${d}/frente.png`,`<g transform="translate(54 66) scale(.2)">${lo}</g>`);
await foto(48*k,`${o}/mipmap-${d}/icone.png`,`<circle cx="54" cy="54" r="53" fill="#151c42"/><g transform="translate(54 74) scale(.3)">${lo}</g>`)}
await b.close()})()
