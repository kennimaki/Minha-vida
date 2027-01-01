// Roda antes da página, só no aplicativo Android. Faz as vezes do claude.ai: salvar arquivos e manter os dados.
{
const A=window.Aparelho;
// A cópia gravada pelo aplicativo é a que vale ao abrir; cada gravação da página vai também para ela.
try{const d=JSON.parse(A.tudo());for(const k in d)localStorage.setItem(k,d[k])}catch{}
const grava=Storage.prototype.setItem;
Storage.prototype.setItem=function(k,v){A.guarda(String(k),String(v));return grava.call(this,k,v)};
let fim=null;
window.aparelhoSalvou=e=>{const f=fim;fim=null;if(f)e?f[1]({code:e}):f[0]({status:'saved'})};
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const downloads={save:({filename,data})=>fim?Promise.reject({code:'rate_limited'}):new Promise((ok,nao)=>{fim=[ok,nao];A.salva(filename,b64(typeof data=='string'?new TextEncoder().encode(data):data))})};
window.claude={use:async n=>n=='downloads'?downloads:null};
// Botão voltar do Android: fecha a janela aberta, depois volta ao início; no início, sai.
window.voltar=()=>{const d=document.querySelector('dialog[open]');if(d){d.close();return true}if(document.getElementById('ini').hidden){document.getElementById('casa').click();return true}return false};
document.addEventListener('DOMContentLoaded',()=>{
document.getElementById('nuvem').textContent='Seus registros ficam guardados neste celular. Salve o histórico de vez em quando para ter uma cópia.';
const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),cor=v=>{c.fillStyle=getComputedStyle(document.documentElement).getPropertyValue(v).trim();c.fillRect(0,0,1,1);return c.getImageData(0,0,1,1).data},n=x=>x[0]<<16|x[1]<<8|x[2];
const pinta=()=>{const t=cor('--top');A.cores(n(t),t[0]*.3+t[1]*.59+t[2]*.11>150,n(cor('--dk')))};
pinta();new MutationObserver(pinta).observe(document.documentElement,{attributes:true,attributeFilter:['data-tema']})});
}
