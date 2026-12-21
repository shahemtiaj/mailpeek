/* MailPeek parser: shared by the page and the background worker (no DOM needed). */
/* =================== MIME (.eml / .mbox / .emlx / .mht) =================== */
const bin=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return s};
const lat=s=>{const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return u};
const b64=s=>{try{let x=s.replace(/[^A-Za-z0-9+/]/g,'');if(x.length%4===1)x=x.slice(0,-1);return lat(atob(x+'='.repeat((4-x.length%4)%4)))}catch(e){return new Uint8Array()}};
const qp=s=>{s=s.replace(/=[ \t]*\r?\n/g,'');const o=[];for(let i=0;i<s.length;i++){const h=s.substr(i+1,2);if(s[i]==='='&&/^[0-9A-Fa-f]{2}$/.test(h)){o.push(parseInt(h,16));i+=2}else o.push(s.charCodeAt(i)&255)}return new Uint8Array(o)};
const CS={'ks_c_5601-1987':'euc-kr','x-gbk':'gbk','utf8':'utf-8','ascii':'utf-8','us-ascii':'utf-8','ansi_x3.4-1968':'utf-8','unicode-1-1-utf-7':'utf-8'};
const dec=(u8,cs)=>{cs=(cs||'').trim().toLowerCase().replace(/^"|"$/g,'');cs=CS[cs]||cs;
  if(!cs||cs==='utf-8'){try{return new TextDecoder('utf-8',{fatal:true}).decode(u8)}catch(e){return new TextDecoder('windows-1252').decode(u8)}}
  try{return new TextDecoder(cs).decode(u8)}catch(e){return new TextDecoder('utf-8').decode(u8)}};
const h8=s=>/[\x80-\xff]/.test(s)?dec(lat(s)):s;
const dw=s=>h8(s||'').replace(/(=\?[^?]+\?[bq]\?[^?]*\?=)\s+(?==\?)/gi,'$1').replace(/=\?([^?*]+)(?:\*[^?]*)?\?([bq])\?([^?]*)\?=/gi,(m,cs,e,t)=>dec(e.toLowerCase()==='b'?b64(t):qp(t.replace(/_/g,' ')),cs));
const splitQ=(s,ch)=>{const o=[];let cur='',q=false,a=0;for(const c of s){if(c==='"'&&!cur.endsWith('\\'))q=!q;else if(!q){if(c==='<')a++;else if(c==='>')a--}if(c===ch&&!q&&a<=0){o.push(cur);cur=''}else cur+=c}o.push(cur);return o};
const unq=s=>s.trim().replace(/^"([\s\S]*)"$/,'$1').replace(/\\(.)/g,'$1');
const params=v=>{const seg=splitQ(v||'',';'),type=seg.shift().trim().toLowerCase(),o={},c={};
  for(const x of seg){const i=x.indexOf('=');if(i<0)continue;const k=x.slice(0,i).trim().toLowerCase(),val=unq(x.slice(i+1)),m=k.match(/^([^*]+)(?:\*(\d+))?(\*)?$/);if(!m)continue;
    if(m[2]!=null||m[3])(c[m[1]]=c[m[1]]||[]).push([+(m[2]||0),val,!!m[3]]);else o[k]=dw(val)}
  for(const k in c){let cs='utf-8';const by=[];c[k].sort((a,b)=>a[0]-b[0]).forEach(([n,val,enc],j)=>{
    if(enc){if(j===0){const mm=val.match(/^([^']*)'[^']*'([\s\S]*)$/);if(mm){cs=mm[1]||cs;val=mm[2]}}val.replace(/%([0-9a-f]{2})|[\s\S]/gi,(m,h)=>{by.push(h?parseInt(h,16):m.charCodeAt(0)&255);return''})}
    else for(const ch of val)by.push(ch.charCodeAt(0)&255)});o[k]=dec(new Uint8Array(by),cs)}
  return{type,o}};
const heads=s=>{const L=[];s.replace(/\r?\n[ \t]+/g,' ').split(/\r?\n/).forEach(l=>{const i=l.indexOf(':');if(i>0)L.push([l.slice(0,i).trim().toLowerCase(),l.slice(i+1).trim()])});return{L,get:n=>(L.find(x=>x[0]===n)||[])[1]}};
const escR=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function part(s,depth){let head,body;const i=s.search(/\r?\n\r?\n/);
  if(/^\r?\n/.test(s)){head='';body=s.replace(/^\r?\n/,'')}else if(i<0){head=s;body=''}else{head=s.slice(0,i);body=s.slice(i).replace(/^\r?\n\r?\n/,'')}
  const h=heads(head),ct=params(h.get('content-type')||'text/plain'),p={h,type:ct.type||'text/plain',prm:ct.o,body,kids:[]};
  if(p.type.startsWith('multipart/')&&ct.o.boundary&&depth<25){const b=escR(ct.o.boundary),t='\n'+body,end=t.search(new RegExp('\\r?\\n--'+b+'--')),core=end<0?t:t.slice(0,end);
    const segs=core.split(new RegExp('\\r?\\n--'+b+'[ \\t]*(?:\\r?\\n|$)'));segs.shift();p.kids=segs.map(x=>part(x,depth+1))}
  return p}
const data=p=>{const e=(p.h.get('content-transfer-encoding')||'').trim().toLowerCase();return e==='base64'?b64(p.body):e==='quoted-printable'?qp(p.body):lat(p.body)};
const MT={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',bmp:'image/bmp',pdf:'application/pdf',txt:'text/plain',csv:'text/csv',htm:'text/html',html:'text/html',ics:'text/calendar',vcf:'text/vcard',eml:'message/rfc822',msg:'application/vnd.ms-outlook',mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm',zip:'application/zip',json:'application/json',xml:'text/xml',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',rtf:'application/rtf'};
const guess=n=>MT[(n.match(/\.([a-z0-9]+)$/i)||[])[1]?.toLowerCase()]||'application/octet-stream';
function walk(p,out){
  if(p.kids.length){p.kids.forEach(k=>walk(k,out));return}
  const disp=params(p.h.get('content-disposition')||'');let name=disp.o.filename||p.prm.name||'';
  const cid=(p.h.get('content-id')||'').replace(/[<>\s]/g,'');
  const att=disp.type==='attachment'||(!!name&&!p.type.startsWith('text/'));
  if(!att&&p.type==='text/html'&&out.html==null){out.html=dec(data(p),p.prm.charset);return}
  if(!att&&p.type==='text/plain'&&out.text==null){let t=dec(data(p),p.prm.charset);if(/^begin(-base64)? [0-7]{3,4} \S/m.test(t)){const uu=uudecode(t);uu.forEach(f=>out.atts.push({name:f.name,type:guess(f.name),bytes:f.bytes,cid:'',inline:false,size:f.bytes.length}));if(uu.length)t=t.replace(UURE,'[attachment: $3]')}out.text=t;return}
  let bytes=data(p);
  if(/winmail\.dat$/i.test(name)||p.type==='application/ms-tnef'||p.type==='application/vnd.ms-tnef'){const ex=tnef(bytes);if(ex.atts.length||ex.text){out.atts.push(...ex.atts);if(ex.text&&out.text==null&&out.html==null)out.text=ex.text;out.tnef=true;return}}
  if(p.type==='message/rfc822'&&!name){const sh=heads(bin(bytes.subarray(0,20000)).split(/\r?\n\r?\n/)[0]);name=(dw(sh.get('subject')||'').trim()||'Attached message')+'.eml'}
  if(!name)name=cid?'image-'+cid.split('@')[0]+'.'+(p.type.split('/')[1]||'bin').replace('jpeg','jpg').replace('svg+xml','svg'):(p.type==='text/calendar'?'invite.ics':p.type==='text/vcard'||p.type==='text/x-vcard'?'contact.vcf':'attachment');
  out.atts.push({name,type:p.type==='application/octet-stream'?guess(name):p.type,bytes,cid,inline:!!cid&&disp.type!=='attachment',size:bytes.length,charset:p.prm.charset})}
const addrs=v=>!v?[]:splitQ(h8(v),',').map(x=>dw(x).trim()).filter(Boolean).map(x=>{x=x.replace(/^[^"<@]*:\s*/,'').replace(/;\s*$/,'');const m=x.match(/^([\s\S]*?)\s*<([^>]*)>/);return m?{name:unq(m[1]),email:m[2].trim()}:{name:'',email:unq(x)}}).filter(a=>a.email||a.name);
const ids=s=>(s||'').match(/<[^<>\s]+>/g)||[];
const ENT={nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",zwnj:'',zwj:'',shy:'',mdash:'—',ndash:'–',hellip:'…',rsquo:'’',lsquo:'‘',rdquo:'”',ldquo:'“',copy:'©',reg:'®',trade:'™',bull:'•',middot:'·',euro:'€',pound:'£'};
const htmlText=h=>h.replace(/<!--[\s\S]*?-->/g,'').replace(/<(style|script|head|title)\b[\s\S]*?<\/\1\s*>/gi,'').replace(/<(br|p|div|li|tr|td|th|h[1-6]|table|section|img|a)\b[^>]*>/gi,' $&').replace(/<[^>]+>/g,'')
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(m,e)=>e[0]==='#'?String.fromCodePoint(e[1]==='x'||e[1]==='X'?parseInt(e.slice(2),16):+e.slice(1)):(ENT[e.toLowerCase()]??m));
function snipOf(text,html){let s=text||'';if(!s.trim()&&html){try{s=htmlText(html)}catch(e){}}
  return s.replace(/[\u200b-\u200d\u034f\ufeff]/g,'').replace(/\s+/g,' ').trim().slice(0,240)}
function finish(m){if(m.xfmt){m.fmt=m.xfmt}delete m.xfmt;m.folder=m.folder||'';m.snip=snipOf(m.text,m.html);m.h={L:(m.h&&m.h.L)||[]};m.unread=m.unread??true;m.starred=!!m.starred;m.added=m.added||Date.now();m.hay=null;return m}
function parseEml(buf,meta){
  let u8=new Uint8Array(buf);
  const head=bin(u8.subarray(0,24));const em=head.match(/^(\d+)[ \t]*\r?\n/);
  if(em&&/\.emlx$/i.test(meta.name||'')||em&&+em[1]<=u8.length){u8=u8.subarray(em[0].length,em[0].length+(+em[1]))}
  const raw=bin(u8),root=part(raw,0),h=root.h,out={atts:[]};walk(root,out);
  const from=addrs(h.get('from'))[0]||addrs(h.get('sender'))[0]||{name:'',email:''};
  let date=new Date(h.get('date')||h.get('sent')||NaN);if(isNaN(date)&&h.get('sent'))date=dt(h.get('sent'))||new Date(NaN);if(isNaN(date)){const r=(h.get('received')||'').split(';').pop();date=new Date(r||NaN)}if(isNaN(date))date=null;
  const mid=ids(h.get('message-id'))[0]||'';
  const xfl=h.get('x-mailpeek-flags')||'';
  return finish({id:meta.id||(mid||meta.name||'msg')+'|'+buf.byteLength,name:meta.name||'',folder:dw(h.get('x-mailpeek-folder')||'')||meta.folder||'',kind:h.get('x-mailpeek-kind')||'',xfmt:h.get('x-mailpeek-format')||'',ext:/\.(emlx|mht|mhtml)$/i.test(meta.name||'')?meta.name.split('.').pop().toLowerCase():'eml',fmt:/\.mht(ml)?$/i.test(meta.name||'')?'Web archive':'Email',buf,raw,h,from,
    to:addrs(h.get('to')),cc:addrs(h.get('cc')),bcc:addrs(h.get('bcc')),reply:addrs(h.get('reply-to')),
    subject:dw(h.get('subject')||'').replace(/\s+/g,' ').trim(),date,html:out.html,text:out.text,atts:out.atts,tnef:!!out.tnef,mid,refs:[...ids(h.get('references')),...ids(h.get('in-reply-to'))],
    unread:meta.unread??(/S/.test(xfl)?false:undefined),starred:meta.starred??/F/.test(xfl),sample:!!meta.sample,added:meta.added})}

/* =================== Outlook .msg (Compound File Binary) =================== */
function cfb(u8){
  const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),u32=o=>dv.getUint32(o,true),END=0xFFFFFFFA;
  const ss=1<<dv.getUint16(30,true),mss=1<<dv.getUint16(32,true),cutoff=u32(56),per=ss/4;
  const sec=n=>u8.subarray(512+n*ss,512+(n+1)*ss);
  const fs=[];for(let i=0;i<109;i++){const v=u32(76+i*4);if(v<END)fs.push(v)}
  let d=u32(68),nd=u32(72);while(nd-->0&&d<END){const s=sec(d),sd=new DataView(s.buffer,s.byteOffset,s.byteLength);for(let i=0;i<per-1;i++){const v=sd.getUint32(i*4,true);if(v<END)fs.push(v)}d=sd.getUint32(ss-4,true)}
  const fat=new Uint32Array(fs.length*per);fs.forEach((f,i)=>{const s=sec(f),sd=new DataView(s.buffer,s.byteOffset,s.byteLength);for(let j=0;j<per&&j*4<s.length;j++)fat[i*per+j]=sd.getUint32(j*4,true)});
  const chain=(st,t)=>{const o=[];let g=0;while(st<END&&st<t.length&&g++<4e6){o.push(st);st=t[st]}return o};
  const big=(st,size)=>{const c=chain(st,fat),out=new Uint8Array(c.length*ss);c.forEach((n,i)=>out.set(sec(n),i*ss));return size==null?out:out.subarray(0,size)};
  const db=big(u32(48)),ents=[];
  for(let o=0;o+128<=db.length;o+=128){const e=new DataView(db.buffer,db.byteOffset+o,128),nl=e.getUint16(64,true);let name='';for(let i=0;i<Math.max(0,nl/2-1);i++)name+=String.fromCharCode(e.getUint16(i*2,true));
    ents.push({name,type:e.getUint8(66),l:e.getUint32(68,true),r:e.getUint32(72,true),c:e.getUint32(76,true),st:e.getUint32(116,true),size:e.getUint32(120,true)})}
  const root=ents[0],mini=big(root.st,root.size);
  const mfb=u32(60)<END?big(u32(60)):new Uint8Array(),mdv=new DataView(mfb.buffer,mfb.byteOffset,mfb.byteLength),mfat=new Uint32Array(mfb.length>>2);for(let i=0;i<mfat.length;i++)mfat[i]=mdv.getUint32(i*4,true);
  const read=e=>{if(e.size<cutoff){const c=chain(e.st,mfat),out=new Uint8Array(c.length*mss);c.forEach((n,i)=>out.set(mini.subarray(n*mss,(n+1)*mss),i*mss));return out.subarray(0,e.size)}return big(e.st,e.size)};
  const kids=e=>{const o=[],seen=new Set(),go=i=>{if(i>=ents.length||seen.has(i))return;seen.add(i);const x=ents[i];go(x.l);o.push(x);go(x.r)};go(e.c);return o};
  return{root,kids,read}}
const u16=u8=>new TextDecoder('utf-16le').decode(u8).replace(/\0+$/,'');
const CP={65001:'utf-8',1252:'windows-1252',1250:'windows-1250',1251:'windows-1251',1253:'windows-1253',1254:'windows-1254',1255:'windows-1255',1256:'windows-1256',932:'shift_jis',936:'gbk',949:'euc-kr',950:'big5',20127:'utf-8',28591:'iso-8859-1',50220:'iso-2022-jp',51932:'euc-jp',874:'windows-874'};
const RTFPRE='{\\rtf1\\ansi\\mac\\deff0\\deftab720{\\fonttbl;}{\\f0\\fnil \\froman \\fswiss \\fmodern \\fscript \\fdecor MS Sans SerifSymbolArialTimes New RomanCourier{\\colortbl\\red0\\green0\\blue0\r\n\\par \\pard\\plain\\f0\\fs20\\b\\i\\u\\tab\\tx';
function lzfu(b){if(b.length<16)return b;const dv=new DataView(b.buffer,b.byteOffset,b.byteLength),raw=dv.getUint32(4,true),type=dv.getUint32(8,true);
  if(type===0x414C454D)return b.subarray(16,16+raw);
  const dict=new Uint8Array(4096);for(let i=0;i<RTFPRE.length;i++)dict[i]=RTFPRE.charCodeAt(i);let w=RTFPRE.length,i=16;const out=[],end=Math.min(b.length,dv.getUint32(0,true)+4);
  while(i<end){const f=b[i++];for(let bit=0;bit<8&&i<end;bit++){if(f&(1<<bit)){const hi=b[i],lo=b[i+1];i+=2;const off=(hi<<4)|(lo>>4),len=(lo&15)+2;if(off===w)return new Uint8Array(out);for(let k=0;k<len;k++){const c=dict[(off+k)&4095];out.push(c);dict[w]=c;w=(w+1)&4095}}else{const c=b[i++];out.push(c);dict[w]=c;w=(w+1)&4095}}}
  return new Uint8Array(out)}
function rtfToHtml(r){
  if(!/\\fromhtml1/.test(r))return null;
  const cp=CP[(r.match(/\\ansicpg(\d+)/)||[])[1]]||'windows-1252';
  let o='',bytes=[],i=0,htmlrtf=false;const st=[];let inTag=false,uc=1,skipN=0;
  const flush=()=>{if(bytes.length){o+=dec(new Uint8Array(bytes),cp);bytes=[]}};
  const emit=s=>{if(inTag||!htmlrtf){flush();o+=s}};
  const skipGroup=()=>{let d=0;for(;i<r.length;i++){const c=r[i];if(c==='\\'){i++;continue}if(c==='{')d++;else if(c==='}'){if(--d===0){i++;return}}}};
  while(i<r.length){const c=r[i];
    if(skipN>0&&c!=='{'&&c!=='}'){skipN--;if(c==='\\'){const m=r.slice(i).match(/^\\'[0-9a-f]{2}|^\\[a-z]+-?\d* ?|^\\./i);i+=m?m[0].length:1}else i++;continue}
    if(c==='{'){const ahead=r.slice(i,i+40);
      if(/^\{\\\*\\htmltag\d*/.test(ahead)){st.push(inTag);inTag=true;const m=ahead.match(/^\{\\\*\\htmltag\d* ?/);i+=m[0].length;continue}
      if(/^\{\\\*\\|^\{\\(fonttbl|colortbl|stylesheet|info|pict|header|footer)\b/.test(ahead)){skipGroup();continue}
      st.push(inTag);i++;continue}
    if(c==='}'){inTag=st.length?st.pop():false;i++;continue}
    if(c==='\r'||c==='\n'){i++;continue}
    if(c==='\\'){const n=r[i+1];
      if(n==='\\'||n==='{'||n==='}'){if(inTag||!htmlrtf){bytes.push(n.charCodeAt(0))}i+=2;continue}
      if(n==="'"){const h=parseInt(r.substr(i+2,2),16);if(inTag||!htmlrtf)bytes.push(h);i+=4;continue}
      const m=r.slice(i).match(/^\\([a-z]+)(-?\d+)? ?/i);
      if(!m){i+=2;continue}i+=m[0].length;const w=m[1],p=m[2];
      if(w==='htmlrtf'){htmlrtf=p!=='0';continue}
      if(w==='par'||w==='line')emit('\n');else if(w==='tab')emit('\t');
      else if(w==='uc')uc=+p||1;
      else if(w==='u'){let v=+p;if(v<0)v+=65536;emit(String.fromCharCode(v));skipN=uc}
      continue}
    if(inTag||!htmlrtf)bytes.push(c.charCodeAt(0)&255);i++}
  flush();return o}
function rtfToText(r){return r.replace(/\{\\\*[^{}]*(\{[^{}]*\}[^{}]*)*\}/g,'').replace(/\{\\(fonttbl|colortbl|stylesheet|info)[\s\S]*?\}\}/g,'').replace(/\\par[d]? ?/g,'\n').replace(/\\'([0-9a-f]{2})/gi,(m,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\[a-z]+-?\d* ?/gi,'').replace(/[{}]/g,'').replace(/\n{3,}/g,'\n\n').trim()}
function msgParse(buf,meta){
  const u8=new Uint8Array(buf),cf=cfb(u8);
  const m=outlook(cf,cf.root,0);
  m.id=meta.id||(m.mid||meta.name||'msg')+'|'+buf.byteLength;m.name=meta.name||'';m.buf=buf;m.ext='msg';
  m.unread=meta.unread;m.starred=meta.starred;m.added=meta.added;m.sample=!!meta.sample;m.folder=meta.folder||'';return finish(m)}
function outlook(cf,node,depth){
  const items=cf.kids(node);
  const acc=list=>{const g=n=>list.find(x=>x.name===n);return{
    str:id=>{const u=g('__substg1.0_'+id+'001F');if(u)return u16(cf.read(u));const a=g('__substg1.0_'+id+'001E');return a?dec(cf.read(a),'windows-1252').replace(/\0+$/,''):''},
    bin:id=>{const e=g('__substg1.0_'+id+'0102');return e?cf.read(e):null},
    obj:id=>g('__substg1.0_'+id+'000D'),
    fixed:hs=>{const p=g('__properties_version1.0'),o={};if(!p)return o;const b=cf.read(p),dv=new DataView(b.buffer,b.byteOffset,b.byteLength);for(let i=hs;i+16<=b.length;i+=16){const t=dv.getUint32(i,true);o[(t>>>16).toString(16).toUpperCase().padStart(4,'0')]={t:t&0xffff,lo:dv.getUint32(i+8,true),hi:dv.getUint32(i+12,true)}}return o}}};
  const A=acc(items),P=A.fixed(depth?24:32);
  const ft=v=>v&&(v.hi||v.lo)?new Date((v.hi*4294967296+v.lo)/1e4-11644473600000):null;
  const th=A.str('007D'),h=heads(th);
  const em=s=>/@/.test(s)?s:'';
  const from=addrs(h.get('from'))[0]||{name:A.str('0C1A')||A.str('0042'),email:em(A.str('5D01'))||em(A.str('0C1F'))||em(A.str('5D02'))||em(A.str('0065'))};
  if(!from.name)from.name=A.str('0C1A');
  const rec=items.filter(x=>x.type===1&&x.name.startsWith('__recip_version1.0_')).map(r=>{const R=acc(cf.kids(r)),F=R.fixed(8);return{name:R.str('3001'),email:em(R.str('39FE'))||em(R.str('3003')),k:F['0C15']?.lo||1}});
  const pick=k=>rec.filter(r=>r.k===k).map(r=>({name:r.name===r.email?'':r.name,email:r.email}));
  let to=pick(1),cc=pick(2),bcc=pick(3);
  if(!to.length&&h.get('to'))to=addrs(h.get('to'));if(!cc.length&&h.get('cc'))cc=addrs(h.get('cc'));
  const cpv=P['3FDE']?.lo,cs=CP[cpv]||'utf-8';
  let html=null,hb=A.bin('1013');if(hb)html=dec(hb,cs);else{const hs=A.str('1013');if(hs)html=hs}
  let text=A.str('1000')||null;
  if(!html){const rb=A.bin('1009');if(rb){try{const r=bin(lzfu(rb));const hh=rtfToHtml(r);if(hh&&/<\w/.test(hh))html=hh;else if(!text)text=rtfToText(r)}catch(e){}}}
  const atts=[];
  for(const a of items.filter(x=>x.type===1&&x.name.startsWith('__attach_version1.0_'))){
    const k=cf.kids(a),T=acc(k),F=T.fixed(8);const name=T.str('3707')||T.str('3704')||T.str('3001')||'attachment';
    const emb=T.obj('3701');
    if(emb){let sub=null;try{sub=finish(outlook(cf,emb,depth+1))}catch(e){}if(sub){sub.id='emb|'+(sub.mid||sub.subject)+'|'+(+sub.date||0);atts.push({name:(sub.subject||'Attached message').replace(/[\\/:*?"<>|]/g,' ')+'.msg',type:'application/vnd.ms-outlook',bytes:new Uint8Array(),size:0,sub,cid:'',inline:false})}continue}
    const bytes=T.bin('3701')||new Uint8Array();const cid=(T.str('3712')||'').replace(/[<>\s]/g,'');
    if(/winmail\.dat$/i.test(name)){const ex=tnef(bytes);if(ex.atts.length){atts.push(...ex.atts);continue}}
    atts.push({name,type:T.str('370E')||guess(name),bytes,cid,inline:!!cid,size:bytes.length,hidden:!!(F['7FFE']?.lo)})}
  let date=ft(P['0039'])||ft(P['0E06'])||ft(P['3007']);if(!date){const d=new Date(h.get('date')||NaN);date=isNaN(d)?null:d}
  const mid=ids(h.get('message-id'))[0]||(A.str('1035')?'<'+A.str('1035').replace(/[<>]/g,'')+'>':'');
  return{fmt:'Outlook message',raw:'',srcText:(th?th.trim()+'\n\n':'')+(text||(html?'[HTML body]':'')),h,from,to,cc,bcc,reply:addrs(h.get('reply-to')),
    subject:A.str('0037')||dw(h.get('subject')||''),date,html,text,atts:atts.filter(a=>!a.hidden||!a.cid),mid,refs:[...ids(h.get('references')),...ids(h.get('in-reply-to')),...(A.str('1042')?['<'+A.str('1042').replace(/[<>]/g,'')+'>']:[])],ext:'msg'}}

/* =================== winmail.dat (TNEF) =================== */
function tnef(b){
  const out={atts:[],text:''};if(b.length<6)return out;const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);if(dv.getUint32(0,true)!==0x223E9F78)return out;
  let i=6,cur=null;
  while(i+9<=b.length){const lvl=b[i],id=dv.getUint32(i+1,true),len=dv.getUint32(i+5,true);if(i+9+len>b.length)break;const d=b.subarray(i+9,i+9+len);i+=11+len;const a=id&0xffff;
    if(lvl===1&&a===0x800C)out.text=dec(d,'windows-1252').replace(/\0+$/,'');
    if(lvl!==2)continue;
    if(a===0x9002){cur={name:'',type:'',bytes:new Uint8Array(),cid:'',inline:false};out.atts.push(cur)}
    else if(cur&&a===0x8010){if(!cur.name)cur.name=dec(d,'windows-1252').replace(/\0[\s\S]*$/,'')}
    else if(cur&&a===0x800F)cur.bytes=d.slice();
    else if(cur&&a===0x9005){const ln=mapiLong(d);if(ln)cur.name=ln}}
  out.atts=out.atts.filter(a=>a.bytes.length);out.atts.forEach((a,n)=>{a.name=a.name||'attachment-'+(n+1);a.type=guess(a.name);a.size=a.bytes.length});return out}
function mapiLong(d){ // find PR_ATTACH_LONG_FILENAME (0x3707) in a MAPI property block
  try{const dv=new DataView(d.buffer,d.byteOffset,d.byteLength);let n=dv.getUint32(0,true),i=4;
    while(n-->0&&i+4<=d.length){const type=dv.getUint16(i,true),id=dv.getUint16(i+2,true);i+=4;if(id>=0x8000){i+=16;const kind=dv.getUint32(i,true);i+=4;if(kind===0)i+=4;else{const l=dv.getUint32(i,true);i+=4+((l+3)&~3)}}
      const fixed={2:2,3:4,4:4,5:8,6:8,7:8,0xA:4,0xB:2,0x14:8,0x40:8,0x48:16}[type&0xfff];const multi=type&0x1000;
      if(fixed&&!multi){i+=Math.max(4,fixed);continue}
      const cnt=multi||[0x1E,0x1F,0x102,0xD].includes(type)?dv.getUint32(i,true):1;i+=4;
      for(let k=0;k<cnt;k++){if(fixed){i+=fixed;continue}const l=dv.getUint32(i,true);i+=4;const v=d.subarray(i,i+l);i+=(l+3)&~3;
        if(id===0x3707){return(type&0xfff)===0x1F?u16(v):dec(v,'windows-1252').replace(/\0+$/,'')}}}}catch(e){}return''}

/* =================== calendar & contacts =================== */
const isIcs=a=>/calendar/.test(a.type)||/\.ics$/i.test(a.name);
const isVcf=a=>/vcard/.test(a.type)||/\.vcf$/i.test(a.name);
function ics(t){const L=t.replace(/\r?\n[ \t]/g,'').split(/\r?\n/),ev={att:[]};let inE=false,method='';
  for(const l of L){if(/^BEGIN:VEVENT/i.test(l)){inE=true;continue}if(/^END:VEVENT/i.test(l))break;const m=l.match(/^([A-Z-]+)((?:;[^:]*)?):([\s\S]*)$/i);if(!m)continue;const k=m[1].toUpperCase(),v={p:m[2],v:m[3].replace(/\\n/gi,'\n').replace(/\\([,;\\])/g,'$1')};
    if(k==='METHOD')method=v.v.toUpperCase();if(!inE)continue;if(k==='ATTENDEE')ev.att.push(v);else if(!(k in ev))ev[k]=v}
  return{method,ev}}
const icsDate=x=>{if(!x)return null;const m=x.v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/);if(!m)return null;const[,Y,M,D,h,mi,s,z]=m;
  if(!h)return{d:new Date(+Y,M-1,+D),all:true};return{d:z?new Date(Date.UTC(+Y,M-1,+D,+h,+mi,+(s||0))):new Date(+Y,M-1,+D,+h,+mi,+(s||0)),tz:z?'':((x.p.match(/TZID=([^;:]+)/i)||[])[1]||'').replace(/"/g,'')}};
const cn=x=>{if(!x)return'';const n=(x.p.match(/CN=("[^"]*"|[^;:]*)/i)||[])[1];return(n||'').replace(/"/g,'')||x.v.replace(/^mailto:/i,'')};

/* =================== dispatcher =================== */
function parseAny(buf,meta){const u=new Uint8Array(buf,0,Math.min(8,buf.byteLength));
  if(u[0]===0xD0&&u[1]===0xCF&&u[2]===0x11&&u[3]===0xE0)return msgParse(buf,meta);
  if(u[0]===0x78&&u[1]===0x9F&&u[2]===0x3E&&u[3]===0x22){const ex=tnef(new Uint8Array(buf));
    return finish({id:meta.id||'tnef|'+(meta.name||'')+'|'+buf.byteLength,name:meta.name||'winmail.dat',ext:'dat',fmt:'winmail.dat (Outlook TNEF)',tnef:true,buf,raw:'',srcText:ex.text||'',h:heads(''),from:{name:'winmail.dat',email:''},to:[],cc:[],bcc:[],reply:[],
      subject:(meta.name||'winmail.dat')+' — '+ex.atts.length+' file'+(ex.atts.length===1?'':'s')+' inside',date:null,html:null,text:ex.text||(ex.atts.length?'This winmail.dat contained '+ex.atts.length+' attachment(s), unpacked below.':'No attachments were found in this winmail.dat.'),atts:ex.atts,mid:'',refs:[],unread:meta.unread,starred:meta.starred,added:meta.added})}
  return parseEml(buf,meta)}

/* =================== format engine: every input becomes messages =================== */
const utf8=s=>new TextEncoder().encode(s);
const b64e=u8=>{let o='';for(let i=0;i<u8.length;i+=57*600)o+=btoa(bin(u8.subarray(i,i+57*600)));return o.replace(/.{76}/g,'$&\r\n')};
const encW=s=>/[^\x20-\x7e]/.test(s)?'=?UTF-8?B?'+btoa(bin(utf8(s)))+'?=':s;
const fmtAddr=a=>{if(!a)return'';const n=String(a.name||'').replace(/["\\\r\n]/g,'').trim(),e=String(a.email||'').trim();if(!n)return e;const nn=/[^\x20-\x7e]/.test(n)?encW(n):'"'+n+'"';return e?nn+' <'+e+'>':nn};
const toAddrs=v=>{if(v==null||v==='')return[];if(Array.isArray(v))return v.flatMap(toAddrs);if(typeof v==='object'){const e=v.emailAddress||v;return[{name:e.name||e.displayName||'',email:e.address||e.email||e.mail||''}].filter(x=>x.name||x.email)}
  return addrs(String(v).replace(/\[mailto:([^\]]+)\]/gi,'<$1>').replace(/;/g,','))};
function toEml(o){
  const B='mp'+Math.random().toString(36).slice(2,12),L=[],H=(k,v)=>{if(v!=null&&v!=='')L.push(k+': '+String(v).replace(/\r?\n/g,' '))};
  H('From',fmtAddr(o.from));H('To',(o.to||[]).map(fmtAddr).filter(Boolean).join(', '));H('Cc',(o.cc||[]).map(fmtAddr).filter(Boolean).join(', '));H('Bcc',(o.bcc||[]).map(fmtAddr).filter(Boolean).join(', '));
  H('Subject',encW(String(o.subject||'').replace(/\s+/g,' ').trim()));const d=o.date?new Date(o.date):null;if(d&&!isNaN(d))H('Date',d.toUTCString().replace('GMT','+0000'));
  if(o.mid)H('Message-ID',/^</.test(o.mid)?o.mid:'<'+o.mid+'>');
  for(const[k,v]of o.extra||[])H(k,v);
  H('X-MailPeek-Format',o.fmt);if(o.folder)H('X-MailPeek-Folder',encW(o.folder));H('X-MailPeek-Kind',o.kind);
  const fl=(o.unread===false?'S':'')+(o.starred?'F':'');if(fl)H('X-MailPeek-Flags',fl);H('MIME-Version','1.0');
  const part=(type,str)=>[`Content-Type: ${type}; charset=utf-8`,'Content-Transfer-Encoding: base64','',b64e(utf8(str||''))];
  const hasH=o.html!=null&&o.html!=='',hasT=o.text!=null&&o.text!=='';
  const body=hasH&&hasT?[`Content-Type: multipart/alternative; boundary="a${B}"`,'',`--a${B}`,...part('text/plain',o.text),`--a${B}`,...part('text/html',o.html),`--a${B}--`]:hasH?part('text/html',o.html):part('text/plain',o.text||'');
  const atts=(o.atts||[]).filter(a=>a&&a.bytes);
  if(!atts.length)L.push(...body);
  else{L.push(`Content-Type: multipart/mixed; boundary="m${B}"`,'',`--m${B}`,...body);
    for(const a of atts){const n=String(a.name||'file').replace(/[\r\n"]/g,' ');L.push(`--m${B}`,`Content-Type: ${a.type||guess(n)}; name="${encW(n)}"`,`Content-Disposition: ${a.cid?'inline':'attachment'}; filename*=UTF-8''${encodeURIComponent(n)}`,...(a.cid?[`Content-ID: <${String(a.cid).replace(/[<>]/g,'')}>`]:[]),'Content-Transfer-Encoding: base64','',b64e(a.bytes))}
    L.push(`--m${B}--`)}
  return utf8(L.join('\r\n'))}
const emlItem=(o,name)=>({buf:toEml(o).buffer,name:(name||fname0(o.subject)||'message')+'.eml'});
const fname0=s=>String(s||'').replace(/[\\/:*?"<>|]+/g,' ').trim().slice(0,60);
const XE={lt:'<',gt:'>',amp:'&',quot:'"',apos:"'",nbsp:' '};
const xun=s=>String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(m,e)=>e[0]==='#'?String.fromCodePoint(e[1]==='x'||e[1]==='X'?parseInt(e.slice(2),16):+e.slice(1)):(XE[e.toLowerCase()]??m));
const dt=v=>{if(v==null||v==='')return null;if(typeof v==='number')return new Date(v<1e11?v*1000:v);const s=String(v).trim();if(/^\d{10,13}$/.test(s))return dt(+s);const m=s.match(/^D:(\d{4})(\d\d)?(\d\d)?(\d\d)?(\d\d)?(\d\d)?/);if(m)return new Date(Date.UTC(+m[1],(+m[2]||1)-1,+m[3]||1,+m[4]||0,+m[5]||0,+m[6]||0));const d=new Date(s.replace(/\s+at\s+/i,' '));return isNaN(d)?null:d};

/* ---- header lines found in printed / saved emails (PDF, HTML, TXT) ---- */
function headerLines(lines){const o={};for(const l of lines.slice(0,50)){const m=l.match(/^\s*(From|To|Cc|Bcc|Sent|Date|Subject|Reply-To|Received)\s*:\s*(.+)$/i);if(m){const k=m[1].toLowerCase();if(!o[k])o[k]=m[2].trim()}}return o}
function fromHeaderLines(h,fallbackSubject){return{subject:h.subject||fallbackSubject||'',from:toAddrs(h.from)[0]||null,to:toAddrs(h.to),cc:toAddrs(h.cc),bcc:toAddrs(h.bcc),date:dt(h.sent||h.date||h.received)}}

/* ---- records (CSV rows, JSON objects, XML elements) -> message ---- */
const K={subject:/^(subject|title|topic|subj)$/,fromName:/^(from ?\(name\)|from: \(name\)|from[ _]?name|sender[ _]?name|fromname|from display name)$/,
  fromEmail:/^(from|from ?\((address|email)\)|from: \(address\)|from[ _]?(email|address|addr)|sender|sender[ _]?(email|address)|fromemail|fromaddress|author|mailfrom)$/,
  to:/^(to|to ?\((address|email)\)|to: \(address\)|to[ _]?(email|address|addresses|recipients)|recipients?|torecipients|recipient[ _]?email|mailto)$/,toName:/^(to ?\(name\)|to: \(name\))$/,
  cc:/^(cc|cc ?\((address|email)\)|cc: \(address\)|ccrecipients|cc[ _]?(email|address|addresses))$/,bcc:/^(bcc|bcc: \(address\)|bccrecipients)$/,
  date:/^(date|sent|received|date ?sent|date ?received|sent ?(on|at|date|time)|received ?(on|at|date|time)|receiveddatetime|sentdatetime|createddatetime|timestamp|datetime|time|internaldate|delivery ?time|date_sent|date_received|created_at|sent_at)$/,
  text:/^(body|text|plain|body ?text|message|content|body_text|textbody|text_body|body_plain|plaintext|snippet|bodypreview|description|msg)$/,html:/^(html|body ?html|html ?body|htmlbody|body_html|html_body|bodyhtml)$/,
  mid:/^(message[-_ ]?id|internetmessageid|msgid)$/,att:/^(attachments?|attachment ?names?|files?)$/,read:/^(isread|read|seen|is_read)$/,unread:/^(unread|is_unread|isunread)$/,flag:/^(flagged|starred|isflagged|is_starred|flag)$/,folder:/^(folder|mailbox|label|labels|path|parentfolder)$/};
function mapRec(kv,fmt){
  const lk=kv.map(([k,v])=>[String(k).toLowerCase().trim().replace(/\s+/g,' '),v]);
  const g=re=>{for(const[k,v]of lk)if(re.test(k)&&v!=null&&v!=='')return v};
  let from=null;const fe=g(K.fromEmail),fn=g(K.fromName);if(fe!=null)from=toAddrs(fe)[0]||null;if(fn!=null){if(from&&!from.name)from.name=String(fn);if(!from)from={name:String(fn),email:''}}
  const pair=n=>{const N=lk.find(([k])=>new RegExp('^'+n+':? ?\\(name\\)$').test(k)),A=lk.find(([k])=>new RegExp('^'+n+':? ?\\(address\\)$').test(k));if(!N&&!A)return null;const ns=String(N?.[1]||'').split(';'),as=String(A?.[1]||'').split(';');return(as.length>=ns.length?as:ns).map((_,i)=>({name:(ns[i]||'').trim(),email:(as[i]||'').trim()})).filter(x=>x.name||x.email)};
  const to=pair('to')||toAddrs(g(K.to)),cc=pair('cc')||toAddrs(g(K.cc)),bcc=pair('bcc')||toAddrs(g(K.bcc));
  let H=g(K.html),T=g(K.text);
  if(T&&typeof T==='object'&&T.content!=null){if(/html/i.test(T.contentType||'')){H=T.content;T=null}else T=T.content}
  if(typeof H!=='string')H=null;if(T!=null&&typeof T!=='string')T=JSON.stringify(T);
  if(T&&!H&&/<(p|div|br|table|html|body|span)\b[^>]*>/i.test(T)){H=T;T=null}
  const att=g(K.att);if(att&&typeof att==='string'&&att.trim())T=(T||'')+'\n\nAttachments: '+att;
  const r0=g(K.read),u0=g(K.unread),f0=g(K.flag);
  const tf=v=>v===true||/^(true|yes|1|y)$/i.test(String(v));
  const o={fmt,subject:g(K.subject)!=null?String(g(K.subject)):'',from,to,cc,bcc,date:dt(g(K.date)),html:H,text:T,mid:g(K.mid)?String(g(K.mid)):'',
    unread:r0!=null?!tf(r0):u0!=null?tf(u0):undefined,starred:f0!=null?(typeof f0==='object'?/flagged/i.test(f0.flagStatus||''):tf(f0)):false,folder:typeof g(K.folder)==='string'?g(K.folder):''};
  o.ok=[o.subject,o.from,o.date,o.html||o.text].filter(Boolean).length>=2;return o}

/* ---- CSV ---- */
function csvRows(t){t=t.replace(/^\ufeff/,'');const first=t.slice(0,4000).split(/\r?\n/)[0];const d=[',',';','\t','|'].map(c=>[c,first.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const rows=[];let row=[],f='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"'&&f==='')q=true;else if(c===d){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}
  if(f!==''||row.length){row.push(f);rows.push(row)}return rows.filter(r=>r.some(x=>String(x).trim()))}
function csvMsgs(t){const R=csvRows(t);if(R.length<2)return[];const hd=R[0];return R.slice(1).map(r=>mapRec(hd.map((h,i)=>[h,r[i]]),'CSV export')).filter(o=>o.ok)}

/* ---- JSON (Gmail API, Microsoft Graph, generic exports, NDJSON) ---- */
const b64u=s=>b64(String(s).replace(/-/g,'+').replace(/_/g,'/'));
function gmailApi(o){const hs=o.payload.headers||[],out={fmt:'Gmail API export',atts:[],extra:[],html:null,text:null};
  for(const{name,value}of hs){if(!/^(content-|mime-version)/i.test(name))out.extra.push([name,value])}
  const walkP=p=>{if(!p)return;if(p.parts)return p.parts.forEach(walkP);const d=p.body&&p.body.data;if(!d)return;const by=b64u(d);
    if(!p.filename&&p.mimeType==='text/html'&&out.html==null)out.html=dec(by);else if(!p.filename&&p.mimeType==='text/plain'&&out.text==null)out.text=dec(by);else out.atts.push({name:p.filename||'attachment',type:p.mimeType,bytes:by})};
  walkP(o.payload);const lab=o.labelIds||[];out.unread=lab.includes('UNREAD');out.starred=lab.includes('STARRED');
  if(!out.extra.some(([k])=>/^date$/i.test(k))&&o.internalDate)out.date=dt(+o.internalDate);return out}
function jsonMsgs(t){let d=null;try{d=JSON.parse(t.replace(/^\ufeff/,''))}catch(e){const ls=t.split(/\r?\n/).filter(l=>/^\s*\{/.test(l)).map(l=>{try{return JSON.parse(l)}catch(e){return null}}).filter(Boolean);if(ls.length)d=ls}
  if(d==null)return[];const arr=Array.isArray(d)?d:[d.messages,d.value,d.emails,d.mails,d.items,d.data,d.results,d.records].find(Array.isArray)||[d];
  const out=[];for(const o of arr){if(!o||typeof o!=='object')continue;
    if(typeof o.raw==='string'){out.push({raw:b64u(o.raw)});continue}
    if(o.payload&&o.payload.headers){out.push({o:gmailApi(o)});continue}
    const r=mapRec(Object.entries(o).map(([k,v])=>[k,v&&typeof v==='object'&&!Array.isArray(v)&&!('emailAddress' in v)&&!('address' in v)&&!('content' in v)&&!('email' in v)?JSON.stringify(v):v]),'JSON export');
    if(Array.isArray(o.attachments))r.atts=o.attachments.filter(a=>a&&(a.content||a.data||a.contentBytes)).map(a=>({name:a.filename||a.name||'attachment',type:a.contentType||a.mimeType||'',bytes:b64u(a.content||a.data||a.contentBytes)}));
    if(r.ok)out.push({o:r})}
  return out}

/* ---- XML (generic exports) and Outlook for Mac .olm messages ---- */
const xattr=(s,n)=>xun((s.match(new RegExp('\\b'+n+'="([^"]*)"'))||[])[1]||'');
const xtag=(x,n,raw)=>{const m=x.match(new RegExp('<'+n+'\\b[^>]*>([\\s\\S]*?)</'+n+'>','i'));return m?(raw?m[1]:xun(m[1])):''};
const olmAddrs=x=>[...String(x||'').matchAll(/<emailAddress\b([^>]*?)\/?>/gi)].map(m=>({email:xattr(m[1],'OPFContactEmailAddressAddress'),name:xattr(m[1],'OPFContactEmailAddressName')})).filter(a=>a.email||a.name);
function olmMsgs(xml,files,folder){const out=[];
  for(const m of xml.matchAll(/<email\b[^>]*>([\s\S]*?)<\/email>/gi)){const e=m[1];
    const ih=xtag(e,'OPFMessageCopyInternetHeaders');const H=ih?heads(ih):null;
    const o={fmt:'Outlook for Mac (.olm)',folder,subject:xtag(e,'OPFMessageCopySubject')||(H&&dw(H.get('subject')||''))||'',
      from:olmAddrs(xtag(e,'OPFMessageCopySenderAddress',1))[0]||olmAddrs(xtag(e,'OPFMessageCopyFromAddresses',1))[0]||(H&&addrs(H.get('from'))[0])||null,
      to:olmAddrs(xtag(e,'OPFMessageCopyToAddresses',1)),cc:olmAddrs(xtag(e,'OPFMessageCopyCCAddresses',1)),bcc:olmAddrs(xtag(e,'OPFMessageCopyBCCAddresses',1)),
      date:dt(xtag(e,'OPFMessageCopySentTime')||xtag(e,'OPFMessageCopyReceivedTime')),html:xtag(e,'OPFMessageCopyHTMLBody')||null,text:xtag(e,'OPFMessageCopyBody')||null,
      mid:xtag(e,'OPFMessageCopyMessageID'),extra:H?H.L.filter(([k])=>/^(received|authentication-results|dkim-signature|return-path|references|in-reply-to|list-id|list-unsubscribe|x-mailer|reply-to)$/.test(k)):[],atts:[]};
    const rd=xtag(e,'OPFMessageGetIsRead');if(rd)o.unread=!/^(1|true)$/i.test(rd);o.starred=/^(1|true)$/i.test(xtag(e,'OPFMessageGetIsFlagged')||xtag(e,'OPFMessageIsFlagged')||'');
    for(const a of xtag(e,'OPFMessageCopyAttachmentList',1).matchAll(/<messageAttachment\b([^>]*?)\/?>/gi)){const u=xattr(a[1],'OPFAttachmentURL');const f=u&&files&&(files.get(u)||[...files.entries()].find(([k])=>k.endsWith('/'+u)||u.endsWith(k))?.[1]);
      o.atts.push({name:xattr(a[1],'OPFAttachmentName')||u.split('/').pop()||'attachment',type:xattr(a[1],'OPFAttachmentContentType'),cid:xattr(a[1],'OPFAttachmentContentID'),entry:f})}
    out.push(o)}
  return out}
function xmlMsgs(t,name){if(/OPFMessageCopy/.test(t))return olmMsgs(t,null,'');
  const out=[];for(const b of t.matchAll(/<((?:[\w-]+:)?(?:message|email|mail|item|entry|record|row))\b[^>]*>([\s\S]*?)<\/\1>/gi)){
    const kv=[...b[2].matchAll(/<([\w:.-]+)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(c=>[c[1].replace(/^[\w-]+:/,''),xun(c[2].replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g,'')).trim()]);
    const r=mapRec(kv,'XML export');if(r.ok)out.push(r)}
  return out}

/* ---- HTML / TXT saves of an email ---- */
function htmlMsg(t,name){const title=xun((t.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'').trim();
  const lines=htmlText(t.replace(/<(br|\/p|\/div|\/tr|\/h[1-6]|\/li|\/table)\b[^>]*>/gi,'\n$&')).split(/\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
  const o=fromHeaderLines(headerLines(lines),title||name.replace(/\.[^.]+$/,''));return Object.assign(o,{fmt:'Saved web page (HTML)',html:t,kind:'html'})}
function txtMsg(t,name){const lines=t.split(/\r?\n/);const h=headerLines(lines);const o=fromHeaderLines(h,(lines.find(l=>l.trim())||'').trim().slice(0,90)||name);
  return Object.assign(o,{fmt:'Text file',text:t,kind:'text',subject:h.subject||name.replace(/\.[^.]+$/,'')})}

/* ---- uuencode ---- */
const UURE=/^begin(-base64)? ([0-7]{3,4}) ([^\r\n]+)\r?\n([\s\S]*?)^(?:end|====)[ \t]*$/gm;
function uudecode(t){const out=[];for(const m of t.matchAll(UURE)){let bytes;
  if(m[1])bytes=b64(m[4]);else{const o=[];for(const line of m[4].split(/\r?\n/)){if(!line||line==='`')continue;const n=(line.charCodeAt(0)-32)&63;if(!n)continue;const c=i=>(line.charCodeAt(i)-32)&63;let got=0;
    for(let k=1;got<n&&k<line.length;k+=4){const a=c(k),b=c(k+1),cc=c(k+2),d=c(k+3);const tri=[(a<<2|b>>4)&255,(b<<4|cc>>2)&255,(cc<<6|d)&255];for(const x of tri){if(got<n){o.push(x);got++}}}}bytes=new Uint8Array(o)}
  out.push({name:m[3].trim().split(/[\\/]/).pop(),bytes})}return out}

/* ---- .mbox and its variants (mboxo, mboxrd, mboxcl, mboxcl2) ---- */
function splitMbox(u8,name){const s=bin(u8),N=s.length,out=[],low=name.toLowerCase(),cl2=/mboxcl2$/.test(low),onlyOne=/mboxo$/.test(low);let i=0;
  if(!s.startsWith('From ')){const k=s.search(/\nFrom /);if(k<0)return[{buf:u8.slice().buffer,name}];i=k+1}
  while(i<N){const le=s.indexOf('\n',i);if(le<0)break;const st=le+1;let end=-1;
    const hb=s.slice(st,st+262144).search(/\r?\n\r?\n/);
    if(hb>=0){const cl=s.slice(st,st+hb).match(/^Content-Length:\s*(\d+)/im);if(cl){const bs=st+hb+(s[st+hb]==='\r'?4:2),e2=bs+(+cl[1]);const nx=s.slice(e2,e2+7);if(e2>=N-2||/^\r?\n?From /.test(nx))end=e2}}
    if(end<0){const k=s.indexOf('\nFrom ',st);end=k<0?N:k}
    let msg=s.slice(st,end);if(!cl2)msg=onlyOne?msg.replace(/^>From /gm,'From '):msg.replace(/^>(>*From )/gm,'$1');
    if(msg.trim())out.push({buf:lat(msg).buffer,name:name+' #'+(out.length+1)});
    i=end;while(i<N&&(s[i]==='\n'||s[i]==='\r'))i++}
  return out}

/* ---- archives: zip, tar, gzip ---- */
async function unzip(u8){
  const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);let e=-1;
  for(let i=u8.length-22;i>=Math.max(0,u8.length-65557);i--){if(dv.getUint32(i,true)===0x06054b50){e=i;break}}
  if(e<0)return[];
  const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out=[];
  for(let k=0;k<n&&p+46<=u8.length;k++){if(dv.getUint32(p,true)!==0x02014b50)break;
    const fl=dv.getUint16(p+8,true),method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),usize=dv.getUint32(p+24,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
    const nb=u8.subarray(p+46,p+46+nl),path=fl&0x800?new TextDecoder().decode(nb):dec(nb);p+=46+nl+xl+cl;
    if(path.endsWith('/')||/(^|\/)__MACOSX\//.test(path)||/(^|\/)\._/.test(path)||/(^|\/)\.DS_Store$/.test(path))continue;
    out.push({path,name:path.split('/').pop(),size:usize,enc:!!(fl&1),
      get:async()=>{if(fl&1)throw new Error('encrypted');const ln=dv.getUint16(lo+26,true),lx=dv.getUint16(lo+28,true),s=lo+30+ln+lx,d=u8.subarray(s,s+csize);
        if(method===0)return d.slice();if(method===8)return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());throw new Error('zip method '+method)}})}
  return out}
function untar(u8){const out=[];let i=0,long=null,pax=null;const str=(a,b)=>dec(lat(bin(u8.subarray(a,b)).replace(/\0[\s\S]*$/,'')));
  while(i+512<=u8.length){if(u8[i]===0&&u8[i+1]===0)break;const n0=str(i,i+100);
    let size=0;if(u8[i+124]&0x80){for(let k=i+125;k<i+136;k++)size=size*256+u8[k]}else size=parseInt(bin(u8.subarray(i+124,i+136)).replace(/[\0 ]/g,'')||'0',8)||0;
    const type=String.fromCharCode(u8[i+156]||48),prefix=bin(u8.subarray(i+257,i+262))==='ustar'?str(i+345,i+500):'';
    const name=long||(pax&&pax.path)||(prefix?prefix+'/'+n0:n0);
    const d=u8.subarray(i+512,i+512+size);i+=512+Math.ceil(size/512)*512;
    if(type==='L'){long=str(i-Math.ceil(size/512)*512,i-Math.ceil(size/512)*512+size);continue}
    if(type==='x'){pax={};dec(d).replace(/\d+ ([^=]+)=([^\n]*)\n/g,(m,k,v)=>{pax[k]=v;return''});continue}
    long=null;if(type==='g')continue;pax=null;
    if(type==='0'||type==='\0'||type==='7'){if(/(^|\/)\._|(^|\/)\.DS_Store$|(^|\/)__MACOSX\//.test(name))continue;out.push({path:name,name:name.split('/').pop(),size,get:async()=>d.slice()})}}
  return out}
const gunzip=async u8=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());

/* ---- Outlook .pst / .ost (needs vendor/pst.js) ---- */
const KEEP_H=/^(received|authentication-results|dkim-signature|return-path|references|in-reply-to|list-id|list-unsubscribe|x-mailer|user-agent|reply-to)$/;
function pstMsg(e,folder){
  const cls=e.messageClass||'';if(cls&&!/^(IPM\.(Note|Schedule|Post|Outlook\.Recall|Sharing|Document)|IPM$|REPORT)/i.test(cls))return null;
  const th=e.transportMessageHeaders||'',H=th?heads(th):null;
  const em=s=>/@/.test(s||'')?s:'';
  const from=(H&&addrs(H.get('from'))[0])||{name:e.senderName||e.sentRepresentingName||'',email:em(e.senderEmailAddress)||em(e.sentRepresentingEmailAddress)};
  const rc=[];for(let i=0;i<(e.numberOfRecipients||0);i++){try{const r=e.getRecipient(i);if(r)rc.push({name:r.displayName||'',email:em(r.smtpAddress)||em(r.emailAddress),t:r.recipientType||1})}catch(x){}}
  const pick=t=>rc.filter(r=>r.t===t).map(r=>({name:r.name===r.email?'':r.name,email:r.email}));
  let to=pick(1),cc=pick(2),bcc=pick(3);if(!to.length&&H)to=addrs(H.get('to'));if(!cc.length&&H)cc=addrs(H.get('cc'));if(!to.length&&e.displayTo)to=toAddrs(e.displayTo);
  let html=null,text=null;try{html=e.bodyHTML||null}catch(x){}try{text=e.body||null}catch(x){}
  if(!html){try{const r=e.bodyRTF;if(r&&/\\fromhtml1/.test(r)){const hh=rtfToHtml(r);if(hh&&/<\w/.test(hh))html=hh}else if(r&&!text)text=rtfToText(r)}catch(x){}}
  const atts=[];
  for(let i=0;i<(e.numberOfAttachments||0);i++){try{const a=e.getAttachment(i);const nm=a.longFilename||a.filename||a.displayName||'attachment';
    if(a.attachMethod===5){const sub=a.embeddedPSTMessage&&pstMsg(a.embeddedPSTMessage,folder);if(sub)atts.push({name:fname0(sub.subject||'message')+'.eml',type:'message/rfc822',bytes:toEml(sub)});continue}
    const st=a.fileInputStream;if(!st)continue;const parts=[],B=self.MPPST.Buffer.alloc(8176);let n,tot=0,g=0;do{n=st.read(B);if(n>0){parts.push(Uint8Array.from(B.subarray(0,n)));tot+=n}}while(n===8176&&g++<1e6);
    const bytes=new Uint8Array(tot);let o=0;for(const p of parts){bytes.set(p,o);o+=p.length}
    atts.push({name:nm,type:a.mimeTag||guess(nm),bytes,cid:a.contentId||''})}catch(x){}}
  return{fmt:'Outlook data file',folder,subject:e.subject||(H&&dw(H.get('subject')||''))||'',from,to,cc,bcc,date:e.clientSubmitTime||e.messageDeliveryTime||(H&&dt(H.get('date'))),html,text,atts,
    mid:e.internetMessageId||(H&&H.get('message-id'))||'',extra:H?H.L.filter(([k])=>KEEP_H.test(k)):[],unread:typeof e.isRead==='boolean'?!e.isRead:undefined,starred:false}}
function pstItems(u8,name){const f=self.MPPST.open(u8),out=[];const fmt=/\.ost$/i.test(name)?'Outlook offline file (.ost)':'Outlook data file (.pst)';
  const clean=p=>p.split('/').filter(x=>x&&!/^(Top of (Personal Folders|Outlook data file|Information Store)|Root - (Mailbox|Public)|IPM_SUBTREE|Root)$/i.test(x)).join('/');
  const walkF=(fo,path)=>{if(fo.contentCount>0){let e=null;try{e=fo.getNextChild()}catch(x){}let g=0;while(e&&g++<1e6){try{const o=pstMsg(e,clean(path));if(o){o.fmt=fmt;out.push({buf:toEml(o).buffer,name:fname0(o.subject||'message')+'.eml'});if(out.length%100===0&&self.__prog)self.__prog(out.length)}}catch(x){}try{e=fo.getNextChild()}catch(x){e=null}}}
    let kids=[];try{kids=fo.hasSubfolders?fo.getSubFolders():[]}catch(x){}for(const k of kids)walkF(k,path+'/'+(k.displayName||'Folder'))};
  walkF(f.getRootFolder(),'');return out}

/* ---- sniffing ---- */
const MAIL_OK=/\.(eml|emlx|msg|mbox|mbx|mboxrd|mboxo|mboxcl2?|mht|mhtml|mime|mim|rfc822|uue?|tnef|pst|ost|olm|zip|tar|tgz|gz|7z|rar|pdf|html?|txt|csv|json|ndjson|xml|maildir|mdir)$|(^|\/)winmail\.dat$|(^|\/)(cur|new)\/[^/]+$/i;
function looksRfc822(t){const head=t.split(/\r?\n\r?\n/)[0].split(/\r?\n/).slice(0,60);if(!head.length||!/^[A-Za-z][\w-]*:/.test(head[0]))return false;
  let hits=0;for(const l of head){if(/^(From|Subject|Date|Received|Message-ID|MIME-Version|Return-Path|To|Delivered-To|X-[\w-]+):/i.test(l))hits++;else if(!/^[\w-]+:|^[ \t]/.test(l))return false}return hits>=2}
function sniff(u8,name,path){const low=(name||'').toLowerCase(),h=bin(u8.subarray(0,4096)),t=h.replace(/^\xef\xbb\xbf/,'');
  if(u8[0]===0x50&&u8[1]===0x4B&&(u8[2]===3||u8[2]===5))return'zip';
  if(u8[0]===0x1f&&u8[1]===0x8b)return'gz';
  if(u8.length>262&&bin(u8.subarray(257,262))==='ustar')return'tar';
  if(u8[0]===0x37&&u8[1]===0x7A&&u8[2]===0xBC&&u8[3]===0xAF)return'7z';
  if(h.startsWith('Rar!'))return'rar';
  if(h.startsWith('%PDF'))return'pdf';
  if(h.startsWith('!BDN'))return'pst';
  if(u8[0]===0xD0&&u8[1]===0xCF&&u8[2]===0x11&&u8[3]===0xE0)return'msg';
  if(u8[0]===0x78&&u8[1]===0x9F&&u8[2]===0x3E&&u8[3]===0x22)return'tnef';
  if(/\.tar$/.test(low))return'tar';
  if(/^From \S+[^\n]*\r?\n[\w-]+:/.test(t)||/\.(mbox|mbx|mboxrd|mboxo|mboxcl2?)$/.test(low))return'mbox';
  if(/^begin(-base64)? [0-7]{3,4} \S/m.test(t)&&(/\.uue?$/.test(low)||/^\s*begin/.test(t)))return'uue';
  if(/\.emlx$/.test(low)&&/^\d+\s*\r?\n/.test(t))return'eml';
  if(/\.(eml|mht|mhtml|mime|mim|rfc822)$/.test(low)||looksRfc822(t))return'eml';
  if(/\.(json|ndjson)$/.test(low)||(/^\s*[\[{]/.test(t)&&!/\.(html?|xml|csv)$/.test(low)))return'json';
  if(/\.csv$/.test(low))return'csv';
  if(/\.xml$/.test(low)||/^\s*<\?xml/.test(t))return'xml';
  if(/\.html?$/.test(low)||/^\s*(<!doctype html|<html)/i.test(t))return'html';
  if(/\.txt$/.test(low))return'txt';
  return''}
const maildirMeta=path=>{const m=path.match(/(?:^|\/)([^/]*)\/(cur|new)\/([^/]+)$/);if(!m)return null;const fl=(m[3].match(/:2,([A-Za-z]*)$/)||[])[1]||'';
  let folder=m[1]||'';if(!folder||/^(maildir|inbox)$/i.test(folder)||/\.(maildir|mdir)$/i.test(folder))folder='Inbox';else folder=folder.replace(/^\./,'').replace(/\./g,'/');
  return{folder,unread:m[2]==='new'||!/S/.test(fl),starred:/F/.test(fl),trashed:/T/.test(fl)}};
function bundle(name,files,fmt){return emlItem({fmt,kind:'bundle',subject:name,from:{name:fmt,email:''},text:`${name} holds ${files.length} file${files.length===1?'':'s'} and no emails. The files are attached below.`,atts:files.slice(0,300)},name)}

/* ---- expand: any file -> list of single messages ---- */
async function expand(f,depth=0){
  const u8=new Uint8Array(f.buf),name=f.name||'',path=f.path||name,meta=Object.assign({},f.meta||{});
  const md=maildirMeta(path);if(md){Object.assign(meta,{folder:md.folder,unread:md.unread,starred:md.starred})}
  const kind=sniff(u8,name,path);const item=(extra)=>[Object.assign({buf:f.buf,name,meta},extra||{})];
  const txt=()=>dec(u8);
  const many=(list,fmt)=>list.map((o,i)=>o.raw?{buf:o.raw.slice().buffer,name:name+' #'+(i+1),meta}:emlItem(Object.assign({fmt},o.o||o,{folder:(o.o||o).folder||meta.folder||''}),fname0((o.o||o).subject)||name+' #'+(i+1)));
  const container=async(entries,fmt,root)=>{const out=[],other=[];let olm=null;
    if(entries.some(e=>/com\.microsoft\.__Messages\//.test(e.path))){olm=new Map(entries.map(e=>[e.path,e]))}
    for(const e of entries){
      if(olm){if(/com\.microsoft\.__Messages\/.*\.xml$/i.test(e.path)){try{const xml=dec(await e.get());const folder=(e.path.match(/com\.microsoft\.__Messages\/(.+)\/[^/]+$/)||[])[1]||'';
          for(const o of olmMsgs(xml,olm,folder.replace(/\/com\.microsoft\.__Attachments.*$/,''))){for(const a of o.atts){if(a.entry){try{a.bytes=await a.entry.get()}catch(x){}}delete a.entry}out.push(emlItem(o))}}catch(x){}}continue}
      const isMail=MAIL_OK.test(e.path)&&!/\.(pdf|html?|txt|csv|json|ndjson|xml)$/i.test(e.path);
      if(isMail||/(^|\/)(cur|new)\//.test(e.path)||!/\.[a-z0-9]{1,6}$/i.test(e.name)){try{const by=await e.get();const got=await expand({buf:by.buffer,name:e.name,path:e.path,meta:{folder:e.path.includes('/')?e.path.split('/').slice(0,-1).filter(x=>!/^(cur|new|tmp)$/.test(x)).join('/'):''}},depth+1);if(got.length){out.push(...got);continue}other.push({name:e.name,bytes:by})}catch(x){}}
      else if(other.length<300){try{other.push({name:e.name,bytes:await e.get(),type:guess(e.name)})}catch(x){}}}
    if(!out.length&&other.length&&depth===0)out.push(bundle(root,other,fmt));
    return out};
  try{switch(kind){
    case'zip':return depth<4?await container(await unzip(u8),/\.olm$/i.test(name)?'Outlook for Mac (.olm)':'ZIP archive',name):[];
    case'tar':return depth<4?await container(untar(u8),'TAR archive',name):[];
    case'gz':{if(depth>=4)return[];const out=await gunzip(u8);return expand({buf:out.buffer,name:name.replace(/\.tgz$/i,'.tar').replace(/\.gz$/i,''),path:path.replace(/\.gz$/i,''),meta},depth+1)}
    case'7z':case'rar':case'pdf':return[{page:kind,buf:f.buf,name,meta,depth}];
    case'pst':if(typeof importScripts==='function'&&!self.MPPST){try{importScripts('vendor/pst.js')}catch(x){}}if(!self.MPPST)return[{page:'pst',buf:f.buf,name,meta,depth}];return pstItems(u8,name);
    case'mbox':return splitMbox(u8,name).map(x=>Object.assign(x,{meta:{...meta}}));
    case'uue':{const fs=uudecode(txt());const out=[];for(const x of fs){out.push(...await expand({buf:x.bytes.buffer,name:x.name,meta},depth+1))}return out.length?out:(fs.length?[bundle(name,fs,'uuencoded file')]:[])}
    case'msg':case'tnef':case'eml':return item();
    case'csv':return many(csvMsgs(txt()),'CSV export');
    case'json':return many(jsonMsgs(txt()),'JSON export');
    case'xml':return many(xmlMsgs(txt(),name),/OPFMessageCopy/.test(txt().slice(0,5000))?'Outlook for Mac (.olm)':'XML export');
    case'html':return[emlItem(Object.assign(htmlMsg(txt(),name),{folder:meta.folder||''}),name)];
    case'txt':return[emlItem(Object.assign(txtMsg(txt(),name),{folder:meta.folder||''}),name)];
  }}catch(err){return[{error:String(err&&err.message||err),name}]}
  return[]}
