/* MailPeek background worker: reads email files without freezing the page. */
importScripts('parser.js');
onmessage=async e=>{
  const{job,files}=e.data,items=[];
  self.__prog=n=>postMessage({job,progress:n,total:0});
  for(const f of files){try{items.push(...await expand(f,f.depth||0))}catch(err){items.push({error:String(err&&err.message||err),name:f.name})}}
  const total=items.length;let n=0,out=[],t=Date.now();
  postMessage({job,progress:0,total});
  for(const it of items){
    if(it.error)out.push({error:it.error,name:it.name});
    else if(it.page)out.push({page:it.page,buf:it.buf,name:it.name,meta:it.meta,depth:(it.depth||0)+1});
    else try{out.push(parseAny(it.buf,Object.assign({name:it.name},it.meta||{})))}catch(err){out.push({error:String(err&&err.message||err),name:it.name})}
    n++;
    if(out.length>=250||Date.now()-t>250){postMessage({job,batch:out,progress:n,total});out=[];t=Date.now()}}
  postMessage({job,batch:out,progress:n,total,done:true})};
