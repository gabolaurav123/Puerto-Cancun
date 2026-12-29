"use strict";

const PDFDocument = require("pdfkit");
const sharp = require("sharp");
const { locationLabel } = require("./external-property-utils");
const { publicPriceText } = require("./inventory-contract");
const { drawDevelopmentActions } = require("./pdf-property-sheet");

// Draw from the private gallery, never from a remote URL or the contact record.
async function renderExternalPdf(p, images, decode, links) {
  const doc = new PDFDocument({size:"A4", margin:0, autoFirstPage:false, info:{
    Title:"Propiedad compartida", Subject:p.titleEs, Author:"", Creator:"", Producer:"PDF"
  }});
  const chunks = [];
  const output = new Promise((resolve,reject) => {
    doc.on("data", chunk => chunks.push(chunk));
    doc.on("error",reject);
    doc.on("end",()=>resolve(Buffer.concat(chunks)));
  });
  const ink="#183c3c", muted="#51655f", gold="#886a36", x=36, width=523, bottom=788;
  let y=0, page=0;
  function label(value, left, top, size, font="Helvetica", color=ink, opts={}) {
    doc.font(font).fontSize(size).fillColor(color).text(String(value),left,top,{width,...opts});
  }
  function line(top) {
    doc.strokeColor("#ced9d4").lineWidth(.75).moveTo(x,top).lineTo(x+width,top).stroke();
  }
  function next(section) {
    doc.addPage();
    label("PROPIEDAD COMPARTIDA",x,29,9,"Helvetica-Bold",ink,{characterSpacing:1.4});
    label(section,x,29,9,"Helvetica",muted,{align:"right"});
    line(49); line(805);
    label(String(++page).padStart(2,"0"),x,815,9,"Helvetica",muted,{align:"right"});
    y=66;
  }
  function room(h) { if (y+h>bottom) next("Detalles"); }
  function heading(title) {
    room(53);
    label(title,x,y,18,"Times-Bold");
    y+=25;
  }
  function prose(text) {
    if (!text) return;
    // Wrap long descriptions, including unbroken words, at the printable edge.
    doc.font("Helvetica").fontSize(11);
    for(const paragraph of text.trim().split(/\n+/)) {
      let row="";
      const flush=()=>{
        if(!row) return;
        room(16);
        label(row,x,y,11,"Helvetica",ink,{lineBreak:false});
        row=""; y+=15;
      };
      for(const word of paragraph.trim().split(/\s+/)) {
        if(doc.widthOfString(row+" "+word)>width) flush();
        if(row) row+=" ";
        for(const letter of word) {
          if(doc.widthOfString(row+letter)>width) flush();
          row+=letter;
        }
      }
      flush(); y+=6;
    }
    y+=6;
  }
  async function photo(i,left,top,w,h) {
    const input=decode(images[i])?.buffer;
    if(!input) throw new Error("No se pudo leer una foto de la ficha.");
    const data=await sharp(input).rotate().resize({width:Math.round(2.6*w),height:Math.round(2.6*h),fit:"inside",withoutEnlargement:true})
      .flatten({background:"#ffffff"}).jpeg({quality:88}).toBuffer();
    doc.save().roundedRect(left,top,w,h,6).fill("#eff3f0").restore();
    doc.image(data,left,top,{fit:[w,h],align:"center",valign:"center"});
  }
  next(p.operation==="rent"?"En renta":"En venta");
  const coverHeight=links?.url ? 246 : 277;
  if(images.length) { await photo(0,x,y,width,coverHeight); y+=18+coverHeight; }
  for(const [value,size,font,color] of [
    [p.titleEs,24,"Times-Bold",ink],
    [locationLabel(links?.name ? {...p,neighborhood:""} : p),11,"Helvetica",muted],
    [publicPriceText(p,null,"es"),17,"Helvetica-Bold",ink]
  ]) {
    if(!value) continue;
    const h=doc.font(font).fontSize(size).heightOfString(value,{width});
    room(h+9);
    label(value,x,y,size,font,color);
    y+=h+8;
  }
  const facts=[["Superficie",p.area && p.area+" m²"],["Terreno",p.lot && p.lot+" m²"],
    ["Recámaras",p.beds],["Baños",p.baths],["Estacionamiento",p.parking]].filter(([,v])=>v);
  if (facts.length) {
    room(64);
    doc.roundedRect(x,y,width,49,6).fill("#eef4f1");
    facts.forEach(([name,value],i)=>{
      const left=x+12+i*width/facts.length;
      label(name,left,y+10,9,"Helvetica",muted,{lineBreak:false});
      label(value,left,y+25,12,"Helvetica-Bold",ink,{lineBreak:false});
    });
    y+=64;
  }
  if (links?.url) {
    room(62);
    drawDevelopmentActions(doc,links,x,y,width);
    y+=62;
  }
  if (p.descriptionEs || p.additionalInformation) {
    heading("Sobre la propiedad");
    prose(p.descriptionEs);
    prose(p.additionalInformation);
  }
  for(const [title,list] of [["Características",p.features],["Amenidades",p.amenities]]) {
    if (!list?.length) continue;
    heading(title);
    for(let i=0;i<list.length;i+=3) {
      const row=list.slice(i,i+3);
      const h=Math.max(...row.map(v=>doc.font("Helvetica").fontSize(10).heightOfString(v,{width:155})))+6;
      room(h);
      row.forEach((v,j)=>{
        const left=x+j*177;
        doc.circle(left+2,y+4,1.8).fill(gold);
        label(v,left+10,y,10,"Helvetica",ink,{width:155});
      });
      y+=h;
    }
    y+=8;
  }
  // A few lines overflowing the cover must not consume a whole page on their own.
  let start=1;
  if (page>1 && y<bottom-210 && images.length>1) {
    y+=12;
    await photo(start++,x,y,width,bottom-y);
  }
  for(;start<images.length;) {
    next("Galería");
    const remaining=images.length-start;
    if (remaining%2) {
      const height=remaining===1 ? 600 : remaining===3 ? 370 : 224;
      await photo(start++,x,y,width,height);
      y+=height+10;
    }
    const rows=Math.min(4, (images.length-start)/2, y>66 ? 3 : 4);
    const height=Math.min(300,(bottom-y+10)/rows-10);
    for(let r=0;r<rows;r++){
      for(let col=0;col<2;col++) await photo(start++,x+col*267,y,256,height);
      y+=height+10;
    }
  }
  doc.end();
  return output;
}
module.exports={ renderExternalPdf };
