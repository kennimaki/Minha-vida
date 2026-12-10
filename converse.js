/* ---------- Converse: assistente de finanças por conversa ----------
   Entende frases em português para lançar gastos e responder perguntas
   sobre o seu dinheiro. Funciona sem internet: tudo fica neste aparelho. */
(function(){
S.chat=S.chat||[];
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const V=n=>'⟦'+(+n).toFixed(2)+'⟧';              // valor que respeita "Esconder valores"
const show=h=>h.replace(/⟦(-?[\d.]+)⟧/g,(_,n)=>mv(+n));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const addDays=(ds,n)=>{const d=new Date(ds+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
const MESES=['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];

/* palavras que indicam categoria (ordem importa: "mercado livre" antes de "mercado") */
const KW=[
 ['Compras',/mercado ?livre|amazon|shopee|shein|aliexpress|magalu|roupa|sapato|tenis\b|shopping|loja|presente|eletronic|celular|perfume|maquiagem/],
 ['Mercado',/mercado|supermercado|feira\b|padaria|hortifruti|sacolao|acougue|atacad|assai|carrefour|pao de acucar|compras do mes/],
 ['Delivery / restaurante',/ifood|i food|rappi|delivery|restaurante|lanche|almoco|jantar|janta\b|pizza|hamburg|burger|sushi|marmita|cafe\b|cafeteria|bar\b|boteco|comida|sorvete|acai|padoca/],
 ['Combustível / transporte',/gasolina|combustivel|etanol|diesel|posto\b|uber|\b99\b|taxi|onibus|metro\b|trem\b|estacionamento|pedagio|passagem|bilhete unico|transporte|lavagem|oficina|mecanico|ipva/],
 ['Saúde',/farmacia|drogaria|remedio|medico|consulta|exame|dentista|academia|plano de saude|psicolog|terapia|hospital|vacina/],
 ['Casa',/aluguel|condominio|\bluz\b|energia|\bagua\b|internet|\bgas\b|limpeza|faxina|diarista|movel|moveis|reforma|material de construcao|conta de/],
 ['Lazer',/cinema|show|netflix|spotify|disney|prime video|hbo|max\b|streaming|ingresso|viagem|passeio|hotel|airbnb|jogo|game|steam|playstation|cerveja|balada|festa|livro/],
];
const PAYW=[['Pix',/\bpix\b/],['Débito',/\bdebito\b/],['Dinheiro',/\bdinheiro\b|\bespecie\b/],['Alelo',/\balelo\b|vale ?refeicao|\bvr\b|vale ?alimentacao/],['Cartão',/\bcartao\b|\bcredito\b/]];
function catOf(t){
 const own=S.fin.cats.filter(c=>!CATS[c]).find(c=>new RegExp('\\b'+norm(c).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(t));
 if(own)return own;
 const k=KW.find(([,r])=>r.test(t));if(k)return k[0];
 return Object.keys(CATS).find(c=>t.includes(norm(c).split(' ')[0]))||null;
}
const payOf=t=>(PAYW.find(([,r])=>r.test(t))||[])[0]||null;

/* ---------- períodos ---------- */
function periodo(t){
 const dow=(new Date(today+'T12:00').getDay()+6)%7,seg=addDays(today,-dow);
 const mesR=(y,m)=>{const a=iso(new Date(y,m,1)),b=iso(new Date(y,m+1,0));return {ini:a,fim:b,label:'em '+mes(new Date(y,m,15)).toLowerCase(),mes:a.slice(0,7)}};
 const now=new Date(today+'T12:00');
 if(/anteontem/.test(t)){const d=addDays(today,-2);return {ini:d,fim:d,label:'anteontem'}}
 if(/ontem/.test(t)){const d=addDays(today,-1);return {ini:d,fim:d,label:'ontem'}}
 if(/hoje/.test(t))return {ini:today,fim:today,label:'hoje'};
 if(/semana passada/.test(t))return {ini:addDays(seg,-7),fim:addDays(seg,-1),label:'na semana passada'};
 if(/semana/.test(t))return {ini:seg,fim:today,label:'nesta semana'};
 const ud=t.match(/ultimos (\d+) dias/);if(ud)return {ini:addDays(today,-(+ud[1]-1)),fim:today,label:`nos últimos ${ud[1]} dias`};
 if(/mes passado|ultimo mes|mes anterior/.test(t)){const r=mesR(now.getFullYear(),now.getMonth()-1);r.label='no mês passado';return r}
 if(/\b(neste|este|esse|nesse) ano|\bno ano\b|\bano todo\b/.test(t))return {ini:today.slice(0,4)+'-01-01',fim:today,label:'neste ano'};
 const mi=MESES.findIndex(m=>new RegExp('\\b'+m+'\\b').test(t));
 if(mi>=0){const y=mi>now.getMonth()?now.getFullYear()-1:now.getFullYear();return mesR(y,mi)}
 const r=mesR(now.getFullYear(),now.getMonth());r.label='neste mês';r.fim=today;return r;
}
const noPeriodo=(L,p)=>L.filter(e=>e.date>=p.ini&&e.date<=p.fim);

/* ---------- termos de busca ("quanto gastei no ifood") ---------- */
const STOP=new Set('quanto quantos quanta eu gastei gasto gastos gastando torrei paguei foi foram com no na nos nas em de do da dos das o a os as um uma meu minha meus minhas esse essa este esta neste nesta nesse nessa mes semana hoje ontem anteontem ano passado passada ultimo ultimos dias dia ate agora total todo toda tudo e ja de que qual quais me mostra mostre por favor pf pfv gastar com ao aos cartao credito debito pix dinheiro alelo'.split(' ').concat(MESES));
function termo(t){return t.replace(/[?!.,;:]/g,' ').split(' ').filter(w=>w&&!STOP.has(w)&&!/^\d+$/.test(w)).join(' ').trim()}

/* ---------- leitura de valores ---------- */
function valorDe(t){
 const m=t.match(/(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)(\s*mil\b|k\b)?/);
 if(!m)return null;
 let s=m[1];s=/,/.test(s)?s.replace(/\./g,'').replace(',','.'):(/\.\d{3}$/.test(s)?s.replace(/\./g,''):s);
 let v=parseFloat(s);if(m[2])v*=1000;return v>0?{v,raw:m[0]}:null;
}

/* ---------- lançar gasto ---------- */
function lancar(orig,t){
 let x=t,n=1;
 const pm=x.match(/(?:em\s*)?(\d{1,2})\s*(?:x\b|vezes|parcelas)/);if(pm){n=Math.min(24,Math.max(1,+pm[1]));x=x.replace(pm[0],' ')}
 let d0=today;
 if(/anteontem/.test(x))d0=addDays(today,-2);else if(/ontem/.test(x))d0=addDays(today,-1);
 const dm=x.match(/\bdia (\d{1,2})\b/);if(dm){const dd=+dm[1];let d=new Date(today.slice(0,8)+'01T12:00');d.setDate(Math.min(dd,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));if(iso(d)>today){d=new Date(d.getFullYear(),d.getMonth()-1,1,12);d.setDate(Math.min(dd,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}d0=iso(d);x=x.replace(dm[0],' ')}
 const val=valorDe(x);if(!val)return null;
 const tot=Math.round(val.v*100);
 const pay=payOf(x)||'Cartão';if(n>1&&pay!=='Cartão')n=1;
 const cat=catOf(x)||'Outros';
 // descrição: o que sobra da frase original, sem verbos, valor e forma de pagamento
 let desc=norm(orig).replace(val.raw,' ').replace(/(?:em\s*)?\d{1,2}\s*(?:x\b|vezes|parcelas)/,' ').replace(/\bdia \d{1,2}\b/,' ')
  .replace(/\b(eu|gastei|gasto|paguei|comprei|lancei|lanca|lance|lancar|anota|anote|registra|registre|coloca|coloque|hoje|ontem|anteontem|reais|real|conto|contos|pila|r\$|no|na|em|de|do|da|com|pelo|pela|por|um|uma|o|a|e|cartao|credito|debito|pix|dinheiro|especie|alelo|vale|refeicao|alimentacao|vr|via|uns|umas|mais|ou menos)\b/g,' ').replace(/[^\w\s/-]/g,' ').replace(/\s+/g,' ').trim();
 // devolve os acentos usando as palavras originais
 const ow=orig.split(/\s+/);desc=desc.split(' ').map(w=>ow.find(o=>norm(o).replace(/[^\w]/g,'')===w)||w).join(' ').replace(/[,.!?]+$/,'');
 desc=desc?cap(desc):cat;
 snap(n>1?'compra parcelada':'gasto lançado');
 const f=S.fin,each=Math.floor(tot/n),ids=[];
 for(let i=0;i<n;i++){const d=new Date(d0+'T12:00');d.setMonth(d.getMonth()+i);const v=(i===n-1?tot-each*(n-1):each)/100,id=uid();ids.push(id);
  f.exp.push({id,date:iso(d),time:i||d0!==today?'':new Date().toTimeString().slice(0,5),desc:desc+(n>1?` (parcela ${i+1}/${n})`:''),cat,pay,v})}
 f.cats=[cat].concat(f.cats.filter(c=>c!==cat)).slice(0,30);
 save();
 const c=ciclo(),disp=f.teto-(fixCartao()+cartaoCiclo(c));
 let r=`Anotado! ✅<div class="cc"><b>${esc(desc)}</b><span>${V(tot/100)}${n>1?` em ${n}x de ${V(each/100)}`:''}</span><small>${pill(cat,catColor(cat))} ${pill(pay,PAYS[pay])} ${d0===today?'hoje':br(d0)}</small></div>`;
 const catMes=sum(monthExp().filter(e=>e.cat===cat).map(e=>e.v));
 r+=`Você já gastou ${V(catMes)} com ${esc(cat.toLowerCase())} neste mês.`;
 if(pay==='Cartão'&&f.teto)r+=disp<0?` ⚠️ A fatura passou do teto em ${V(-disp)}.`:` Ainda cabem ${V(disp)} no cartão até o teto.`;
 if(pay==='Alelo')r+=` Saldo do Alelo: ${V(aleloSaldo())}.`;
 r+=`<br><small class="mut">Categoria ou forma errada? Diga “desfazer” e mande de novo, por exemplo: “${esc(desc.toLowerCase())} ${(tot/100).toLocaleString('pt-BR',{minimumFractionDigits:tot%100?2:0})} ${pay==='Pix'?'no cartão':'no pix'}”.</small>`;
 return r;
}

/* ---------- respostas ---------- */
const lista=L=>`<div class="cl">${L.map(e=>`<div><span>${br(e.date).slice(0,5)} · ${esc(e.desc||e.cat)}</span><b>${V(e.v)}</b></div>`).join('')}</div>`;
const barras=(P,tot)=>`<div class="cl">${P.map(([k,v])=>`<div><span><i class="dot" style="background:${catColor(k)}"></i>${esc(k)}</span><b>${V(v)} <small class="mut">${tot?Math.round(v/tot*100):0}%</small></b></div>`).join('')}</div>`;
function prevPeriodo(p){if(p.mes){const d=new Date(p.ini+'T12:00');d.setMonth(d.getMonth()-1);const a=iso(d);const fim=p.fim===today?addDays(a,(new Date(today+'T12:00').getDate())-1):iso(new Date(d.getFullYear(),d.getMonth()+1,0));return {ini:a,fim:fim}}
 const n=Math.round((new Date(p.fim)-new Date(p.ini))/864e5)+1;return {ini:addDays(p.ini,-n),fim:addDays(p.ini,-1)}}

function quantoGastei(t){
 const p=periodo(t),pay=payOf(t),tm=termo(t);let alvo='',ok=e=>!pay||e.pay===pay;
 if(pay)alvo=' no '+pay.toLowerCase();
 if(tm){const porTexto=e=>norm(e.desc+' '+e.cat).includes(tm),c=catOf(tm);
  if(S.fin.exp.some(porTexto)&&!(c&&norm(c).startsWith(tm))){const o=ok;ok=e=>o(e)&&porTexto(e);alvo=` com “${esc(tm)}”`+alvo}
  else if(c){const o=ok;ok=e=>o(e)&&e.cat===c;alvo=' com '+c.toLowerCase()+alvo}
  else if(tm.length>2){const o=ok;ok=e=>o(e)&&porTexto(e);alvo=` com “${esc(tm)}”`+alvo}}
 const L=noPeriodo(S.fin.exp,p).filter(ok),tot=sum(L.map(e=>e.v));
 if(!L.length)return `Não encontrei gastos${alvo} ${p.label}. 🙌`;
 let r=`Você gastou <b>${V(tot)}</b>${alvo} ${p.label}, em ${L.length} lançamento${L.length>1?'s':''}.`;
 const tp=sum(noPeriodo(S.fin.exp,prevPeriodo(p)).filter(ok).map(e=>e.v));
 if(tp>0&&p.ini!==p.fim){const d=(tot-tp)/tp*100;r+=` Isso é ${Math.abs(Math.round(d))}% ${d>=0?'a mais':'a menos'} que no período anterior equivalente (${V(tp)}).`}
 if(!alvo&&L.length>2){r+=' Por categoria:'+barras(byCat(L).slice(0,6),tot)}
 else r+=lista(L.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6))+(L.length>6?`<small class="mut">…e mais ${L.length-6}.</small>`:'');
 return r;
}
function sobra(){
 const f=S.fin;if(!f.renda)return 'Ainda não sei sua renda. Me diga, por exemplo: “minha renda é 5000”.';
 const s=avail(),now=new Date(today+'T12:00'),fimMes=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),rest=fimMes-now.getDate()+1;
 let r=`Neste mês sobram <b class="${s<0?'bad':'ok'}">${V(s)}</b>: ${V(f.renda)} de renda − ${V(fixAll())} de contas fixas − ${V(gastosMes())} de gastos.`;
 r+=s>0?` Dá para gastar até <b>${V(s/rest)} por dia</b> nos ${rest} dia${rest>1?'s':''} que faltam.`:' ⚠️ Você já passou do que entra no mês — vale segurar os gastos.';
 return r;
}
function fatura(){
 const f=S.fin,c=ciclo(),cc=cartaoCiclo(c),fc=fixCartao(),prev=cc+fc,disp=f.teto-prev;
 let r=`A fatura que vence em <b>${br(c.venc).slice(0,5)}</b> está em <b>${V(prev)}</b> (${V(cc)} de compras + ${V(fc)} de assinaturas/contas no cartão). Ela fecha em ${c.dias} dia${c.dias===1?'':'s'}.`;
 if(f.teto)r+=disp>=0?` Ainda cabem ${V(disp)} até o teto de ${V(f.teto)} — uns <b>${V(c.dias?disp/c.dias:disp)} por dia</b>.`:` ⚠️ Passou ${V(-disp)} do teto de ${V(f.teto)}.`;
 else r+=' Dica: defina um teto, dizendo “teto do cartão 2000”.';
 const L=S.fin.exp.filter(e=>e.pay==='Cartão'&&e.date>=c.ini&&e.date<=c.fim).sort((a,b)=>b.v-a.v).slice(0,4);
 if(L.length)r+='<br>Maiores compras na fatura:'+lista(L);
 return r;
}
function contas(){
 const f=S.fin,d=+today.slice(8),L=f.fixed.slice().sort((a,b)=>(a.day||99)-(b.day||99));
 if(!L.length)return 'Você ainda não tem contas fixas. Cadastre em Finanças → Contas fixas.';
 const ab=L.filter(x=>!f.paid[mo0()+':'+x.id]),pg=L.length-ab.length;
 if(!ab.length)return `Todas as ${L.length} contas fixas do mês estão pagas. 👏`;
 return `Faltam pagar <b>${ab.length}</b> conta${ab.length>1?'s':''} (${V(sum(ab.map(x=>x.v)))})${pg?`; ${pg} já pagas`:''}:<div class="cl">${ab.map(x=>{const late=x.day&&x.day<d,soon=x.day&&x.day>=d&&x.day-d<=3;return `<div><span>${esc(x.desc)} <small class="${late?'bad':soon?'':'mut'}">${x.day?(late?'venceu dia '+x.day:x.day===d?'vence hoje':'dia '+x.day):'sem dia'}</small></span><b>${V(x.v)}</b></div>`}).join('')}</div>`;
}
function metas(){const M=S.fin.metas;if(!M.length)return 'Você ainda não tem metas. Crie em Finanças → Metas.';
 return 'Suas metas:<div class="cl">'+M.map(m=>`<div><span>${esc(m.nome)} <small class="mut">${Math.round(m.atual/m.alvo*100)}%</small></span><b>${V(m.atual)} / ${V(m.alvo)}</b></div>`).join('')+'</div>'+(S.fin.renda?`<small class="mut">Com a sobra atual de ${V(Math.max(0,avail()))}, guardar parte dela acelera as metas.</small>`:'')}
function maiores(t){const p=periodo(t),L=noPeriodo(S.fin.exp,p).sort((a,b)=>b.v-a.v).slice(0,6);return L.length?`Seus maiores gastos ${p.label}:`+lista(L):`Nenhum gasto ${p.label}.`}
function categorias(t){const p=periodo(t),L=noPeriodo(S.fin.exp,p),tot=sum(L.map(e=>e.v));return L.length?`Para onde foram os ${V(tot)} ${p.label}:`+barras(byCat(L),tot):`Nenhum gasto ${p.label}.`}
function ultimos(){const L=S.fin.exp.slice().sort((a,b)=>(b.date+(b.time||'')).localeCompare(a.date+(a.time||''))).slice(0,8);return L.length?'Últimos lançamentos:'+lista(L):'Nenhum gasto lançado ainda. Experimente: “gastei 25 no almoço”.'}
function comparar(){
 const a=noPeriodo(S.fin.exp,periodo('')),now=new Date(today+'T12:00'),pp=prevPeriodo(periodo('')),b=noPeriodo(S.fin.exp,pp);
 const ta=sum(a.map(e=>e.v)),tb=sum(b.map(e=>e.v));
 if(!tb)return `Não há gastos no mesmo período do mês passado para comparar. Neste mês: ${V(ta)}.`;
 const cats=[...new Set(a.concat(b).map(e=>e.cat))].map(c=>[c,sum(a.filter(e=>e.cat===c).map(e=>e.v))-sum(b.filter(e=>e.cat===c).map(e=>e.v))]).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])).slice(0,5);
 return `Até o dia ${now.getDate()}, você gastou ${V(ta)} neste mês contra ${V(tb)} no mesmo ponto do mês passado — <b class="${ta>tb?'bad':'ok'}">${ta>tb?'+':'−'}${V(Math.abs(ta-tb))}</b>. Onde mudou mais:<div class="cl">${cats.map(([c,d])=>`<div><span><i class="dot" style="background:${catColor(c)}"></i>${esc(c)}</span><b class="${d>0?'bad':'ok'}">${d>0?'+':'−'}${V(Math.abs(d))}</b></div>`).join('')}</div>`;
}
function media(t){const p=periodo(t),L=noPeriodo(S.fin.exp,p),n=Math.round((new Date(p.fim)-new Date(p.ini))/864e5)+1;return `Média de <b>${V(sum(L.map(e=>e.v))/n)} por dia</b> ${p.label} (${n} dia${n>1?'s':''}).`}
function resumo(){
 const f=S.fin,gm=gastosMes(),ME=monthExp(),top=byCat(ME)[0];
 let r=`<b>Resumo de ${mesNome(mo0()).toLowerCase()}</b><div class="cl">`;
 if(f.renda)r+=`<div><span>Renda</span><b>${V(f.renda)}</b></div><div><span>Contas fixas</span><b>${V(fixAll())}</b></div>`;
 r+=`<div><span>Gastos lançados (${ME.length})</span><b>${V(gm)}</b></div>`;
 if(f.renda)r+=`<div><span>Sobra</span><b class="${avail()<0?'bad':'ok'}">${V(avail())}</b></div>`;
 r+=`<div><span>Fatura prevista</span><b>${V(openTot())}</b></div></div>`;
 if(top)r+=`Sua maior categoria é <b>${esc(top[0].toLowerCase())}</b> (${V(top[1])}, ${gm?Math.round(top[1]/gm*100):0}% dos gastos).`;
 const ins=insights();if(ins.length)r+='<br>'+ins.join('<br>');
 return r;
}
function insights(){
 const f=S.fin,out=[],c=ciclo(),disp=f.teto-openTot(),d=+today.slice(8);
 if(f.teto&&disp<0)out.push(`⚠️ O cartão passou ${V(-disp)} do teto.`);
 else if(f.teto&&openTot()/f.teto>.8)out.push(`🟡 Já usou ${Math.round(openTot()/f.teto*100)}% do teto do cartão, e faltam ${c.dias} dias para fechar.`);
 const late=f.fixed.filter(x=>x.day&&x.day<d&&!f.paid[mo0()+':'+x.id]);if(late.length)out.push(`🔴 ${late.length} conta${late.length>1?'s':''} atrasada${late.length>1?'s':''}: ${late.map(x=>esc(x.desc)).join(', ')}.`);
 const soon=f.fixed.filter(x=>x.day&&x.day>=d&&x.day-d<=3&&!f.paid[mo0()+':'+x.id]);if(soon.length)out.push(`📅 Vence em breve: ${soon.map(x=>esc(x.desc)+' (dia '+x.day+')').join(', ')}.`);
 if(f.renda&&avail()<0)out.push(`⚠️ Os gastos do mês já passaram da renda em ${V(-avail())}.`);
 return out;
}
const AJUDA=`Eu entendo frases do dia a dia. Experimente:<div class="cl tips">
<div><span><b>Lançar:</b> “gastei 32,90 no ifood”, “mercado 230 no pix”, “tênis 600 em 3x”, “ontem paguei 15 de uber”</span></div>
<div><span><b>Perguntar:</b> “quanto gastei com mercado?”, “quanto gastei na semana passada?”, “quanto gastei no pix em março?”</span></div>
<div><span><b>Situação:</b> “quanto sobra?”, “como está a fatura?”, “contas a pagar”, “resumo”, “maiores gastos”, “comparar com mês passado”</span></div>
<div><span><b>Ajustar:</b> “minha renda é 5000”, “teto do cartão 2000”, “alelo 800”, “caixinha 3000”, “desfazer”</span></div></div>`;

function ajustes(t){
 const v=valorDe(t);if(!v)return null;const f=S.fin;
 const set=(k,lbl,extra)=>{snap(lbl+' alterado');f[k]=v.v;if(extra)extra();save();return `Pronto: ${lbl} agora é ${V(v.v)}.`};
 if(/\b(renda|salario|ganho|recebo)\b/.test(t)&&!/gastei|paguei/.test(t))return set('renda','renda mensal');
 if(/\bteto\b|limite/.test(t))return set('teto','teto do cartão');
 if(/\b(fecha|fechamento)\b/.test(t)&&/cartao|fatura/.test(t)&&v.v<=31){snap('fechamento alterado');f.fecha=Math.round(v.v);save();return `Certo, o cartão fecha no dia ${f.fecha}.`}
 if(/\b(vence|vencimento)\b/.test(t)&&/cartao|fatura/.test(t)&&v.v<=31){snap('vencimento alterado');f.venc=Math.round(v.v);save();return `Certo, a fatura vence no dia ${f.venc}.`}
 if(/caixinha|guardado|reserva|poupanca/.test(t)&&/saldo|tenho|e |esta|caixinha \d|reserva \d/.test(t))return set('box','saldo da caixinha',()=>f.boxAt=today);
 if(/\balelo\b/.test(t)&&/saldo|tenho|carga|recarga|caiu|alelo \d|^alelo/.test(t)&&!/gastei|paguei|comprei/.test(t))return set('alelo','saldo do Alelo',()=>f.aleloAt=today);
 return null;
}

function responder(msg){
 const t=norm(msg);
 if(!t)return null;
 if(/^(oi|ola|bom dia|boa tarde|boa noite|e ai|opa)\b/.test(t)&&t.length<20)return 'Oi! 👋 '+(insights()[0]||'Como posso ajudar com suas finanças hoje?')+'<br><small class="mut">Diga “ajuda” para ver o que eu sei fazer.</small>';
 if(/^(obrigad|valeu|vlw|brigad|show|top|otimo|beleza|ok)\b/.test(t))return 'Por nada! Estou por aqui. 😉';
 if(/ajuda|o que (voce|vc) (faz|sabe)|comandos|como (te )?uso|exemplos/.test(t))return AJUDA;
 if(/^(desfaz|desfazer|desfaca|apaga|apague|cancela|cancele|remove|remova|errei)/.test(t)){
  const u=S.finUndo.pop();if(!u)return 'Não há nada para desfazer.';S.fin=JSON.parse(u.snap);save();return `Desfeito: ${u.label}. ↶`}
 const aj=ajustes(t);if(aj)return aj;
 const pergunta=/\?$/.test(msg.trim())||/^(quanto|quantos|quanta|qual|quais|como|onde|tenho|posso|devo|mostra|mostre|lista|liste|ver|me (da|de|mostra)|resumo|maiores?|top|compar|media|ultimos|extrato)/.test(t);
 if(pergunta||!valorDe(t)){
  if(/compar|(mais|menos) (que|do que) (o )?mes passado/.test(t))return comparar();
  if(/meta/.test(t))return metas();
  if(/\balelo\b|vale/.test(t)&&!/gastei/.test(t))return `Saldo do Alelo: <b>${V(aleloSaldo())}</b>${S.fin.aleloAt?` (desde ${br(S.fin.aleloAt)})`:''}.`;
  if(/caixinha|reserva|poupanca|guardado/.test(t))return `Sua caixinha tem <b>${V(S.fin.box)}</b>${S.fin.boxAt?` (informado em ${br(S.fin.boxAt)})`:''}.`;
  if(/fatura|cartao/.test(t)&&!/gastei|gasto/.test(t))return fatura();
  if(/contas?\b|boleto|vence|vencer|pagar|pendente/.test(t))return contas();
  if(/resumo|como (estou|to|ta|esta|andam|vao)|balanco|visao geral|situacao/.test(t))return resumo();
  if(/media|por dia/.test(t)&&!/posso|consigo|sobra/.test(t))return media(t);
  if(/maior|maiores|top|mais caro/.test(t))return maiores(t);
  if(/onde|categoria|para onde|pra onde|distribui|divid/.test(t))return categorias(t);
  if(/sobr|livre|disponivel|saldo|posso gastar|consigo gastar|quanto (ainda )?tenho/.test(t))return sobra();
  if(/ultimos|recentes|lancamentos|extrato|historico/.test(t))return ultimos();
  if(/gast|torrei|paguei|foi|comprei/.test(t)||pergunta)return quantoGastei(t);
 }
 const r=lancar(msg,t);if(r)return r;
 return 'Não entendi. 🤔 '+AJUDA;
}

/* ---------- interface ---------- */
const SUG=['Resumo do mês','Quanto sobra?','Como está a fatura?','Quanto gastei esta semana?','Contas a pagar','Maiores gastos','Comparar com mês passado','Ajuda'];
function draw(){
 const box=$('#msgs');if(!box)return;
 if(!S.chat.length){box.innerHTML=`<div class="msg bot">${show('Olá! Sou seu assistente financeiro. 💬 Converse comigo como numa mensagem: me conte um gasto ou pergunte sobre seu dinheiro.<br><br>'+AJUDA)}</div>`}
 else box.innerHTML=S.chat.map(m=>`<div class="msg ${m.me?'me':'bot'}">${m.me?esc(m.t):show(m.t)}<time>${m.at}</time></div>`).join('');
 const ins=insights();$('#chatAlert').innerHTML=ins.length?show(ins.join(' ')):'';$('#chatAlert').hidden=!ins.length;
 box.scrollTop=box.scrollHeight;
}
function enviar(txt){
 txt=String(txt).trim();if(!txt)return;
 const at=new Date().toTimeString().slice(0,5);
 S.chat.push({me:1,t:txt,at});draw();
 const box=$('#msgs');box.insertAdjacentHTML('beforeend','<div class="msg bot typing"><i></i><i></i><i></i></div>');box.scrollTop=box.scrollHeight;
 setTimeout(()=>{let r;try{r=responder(txt)}catch(e){console.error(e);r='Opa, algo deu errado ao entender isso. Tente escrever de outro jeito.'}
  S.chat.push({me:0,t:r,at:new Date().toTimeString().slice(0,5)});if(S.chat.length>200)S.chat=S.chat.slice(-200);save();render()},350);
}
$('#sugs').innerHTML=SUG.map(s=>`<button type="button">${s}</button>`).join('');
$('#sugs').onclick=e=>{const b=e.target.closest('button');if(b)enviar(b.textContent)};
$('#fChat').onsubmit=e=>{e.preventDefault();const i=$('#cIn');enviar(i.value);i.value='';i.focus()};
$('#chatClr').onclick=()=>ask('Apagar o histórico da conversa? Seus gastos continuam salvos.',()=>{S.chat=[];save();draw()});
// microfone (quando o navegador permite ditar)
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){const mic=$('#cMic');mic.hidden=false;let rec=null;
 mic.onclick=()=>{if(rec){rec.stop();return}rec=new SR();rec.lang='pt-BR';rec.interimResults=false;mic.classList.add('on');
  rec.onresult=e=>{enviar(e.results[0][0].transcript)};rec.onend=()=>{rec=null;mic.classList.remove('on')};rec.onerror=()=>toast('Não consegui ouvir. Tente de novo.');rec.start()}}
const _render=render;render=function(){_render();draw()};
const _go=go;go=function(tab){_go(tab);if(tab==='chat'){draw();if(matchMedia('(min-width:900px)').matches)$('#cIn').focus()}};
$$('#nav button').forEach(b=>b.onclick=()=>go(b.dataset.t));
window.converseResponder=responder; // usado nos testes
draw();
})();
