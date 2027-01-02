"use strict";
(()=>{
  const en=document.documentElement.lang==="en", tr=(es,eng)=>en?eng:es;
  for(const form of document.querySelectorAll("[data-pc-submit]")){
    form.addEventListener("submit",async e=>{
      e.preventDefault();
      const button=form.querySelector("button"),out=form.querySelector("[role=status]");
      if(button.disabled)return;
      button.disabled=true;out.textContent=tr("Enviando…","Sending…");
      try{
        const body=Object.fromEntries(new FormData(form));
        await api("/api/community",{method:"POST",body:{...body,lang:en?"en":"es"},retry:false});
        form.reset();
        out.textContent=body.kind==="referral"?tr("Recibimos tu mensaje privado.","We received your private message."):tr("Gracias. Revisaremos tu envío antes de publicarlo.","Thank you. We’ll review your submission before publishing it.");
      }catch(error){out.textContent=error.message;}
      finally{button.disabled=false;}
    });
  }
  const share=document.querySelector("[data-share-view]");
  if(share){
    const title=document.querySelector(".pc-public h1").textContent,url=location.origin+location.pathname;
    const out=share.parentElement.querySelector("[role=status]");
    const copy=async()=>{
      try{await navigator.clipboard.writeText(url);out.textContent=tr("Enlace copiado","Link copied");}
      catch{out.textContent=url;}
    };
    document.querySelector("[data-pc-wa]").href="https://wa.me/?text="+encodeURIComponent(`${title}\n${url}`);
    document.querySelector("[data-copy-view]").onclick=copy;
    let file;
    if(navigator.canShare && document.querySelector(".pc-photo img").getAttribute("src").startsWith("/media/")){
      fetch(document.querySelector(".pc-photo img").src).then(r=>{if(!r.ok)throw Error();return r.blob();}).then(blob=>{
        if(!/^image\/(png|jpeg|webp)$/.test(blob.type))return;
        file=new File([blob],location.pathname.split("/").at(-1)+"."+blob.type.split("/")[1],{type:blob.type});
      }).catch(()=>{});
    }
    if(!navigator.share)share.hidden=true;
    share.onclick=async()=>{
      try{
        const data=file && navigator.canShare?.({files:[file]})?{files:[file],title,text:title+"\n"+url}:{title,url};
        await navigator.share(data);
      }catch(error){if(error.name!=="AbortError") await copy();}
    };
  }
  const footer=document.getElementById("portalAffiliations");
  if(footer&&document.body.dataset.page!=="panel"){
    const load=async()=>{
      try{
        const rows=await api("/api/community/affiliations",{retry:false});
        if(!rows.length)return;
        footer.className="pc-logos";
        for(const row of rows){
          const img=new Image();img.src=row.src;img.alt=row.label;
          const figure=document.createElement("figure");figure.append(img);
          if(row.member){
            const name=document.createElement("figcaption");name.textContent=row.member;figure.append(name);
          }
          footer.append(figure);
        }
        footer.hidden=false;
      }catch{/* The footer remains usable during maintenance. */}
    };
    if(window.IntersectionObserver){
      const io=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){io.disconnect();void load();}},{rootMargin:"600px"});
      io.observe(footer.parentElement);
    }else void load();
  }
  const id=document.querySelector('meta[name="pcc-ga"]')?.content;
  if(!id || !/^G-[A-Z0-9]+$/.test(id))return;
  let enabled=false;
  function analytics(choice){
    window["ga-disable-"+id]=choice!=="all";
    if(choice!=="all"||enabled)return;
    enabled=true;
    window.dataLayer=window.dataLayer||[];
    function tag(){window.dataLayer.push(arguments);}
    tag("js",new Date());
    tag("config",id,{page_location:location.origin+location.pathname,page_referrer:document.referrer.split(/[?#]/)[0],
      allow_google_signals:false,allow_ad_personalization_signals:false});
    const script=document.createElement("script");script.async=true;
    script.src="https://www.googletagmanager.com/gtag/js?id="+id;document.head.append(script);
  }
  window.addEventListener("pcc-analytics-consent",e=>analytics(e.detail));
  try{analytics(localStorage.getItem("pcc-cookie-consent"));}catch{}
})();
