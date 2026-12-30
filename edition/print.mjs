export function printArt(p,escape,photo='',atlas='/art/materials.webp'){
 const x=['k-beauty','personal-care','beauty-skincare'].includes(p.category)?-340:0
 const y=['personal-care','makeup'].includes(p.category)?-340:0
 const lines=[]
 for(const word of p.name.split('·')[0].trim().split(/\s+/)){
  if(!lines.length||lines.at(-1).length+word.length>20)lines.push(word)
  else lines[lines.length-1]+=' '+word
 }
 const text=(s,pos,max,width)=>'<text x="150" y="'+pos+'" font-size="'+Math.min(max,width/Math.max(1,s.length))+'">'+escape(s)+'</text>'
 const title=lines.map((s,i)=>text(s,174+(i-(lines.length-1)/2)*23,21,366)).join('')
 const h=Math.max(138,lines.length*23+90)
 return '<svg class="folio" viewBox="0 0 300 340" aria-hidden="true" dir="ltr"><image x="'+(x-22)+'" y="'+(y-2)+'" width="684" height="684" href="'+escape(atlas)+'"/><rect x="11" y="11" width="278" height="318" stroke="#fff6dc" fill="none"/><g text-anchor="middle" fill="#231b1c" font-family="Georgia,serif">'+(photo?'<rect x="47" y="36" width="206" height="268" fill="white"/><image x="53" y="42" width="194" height="195" href="'+escape(photo)+'"/>'+text(p.brand,260,14,310)+text(p.name.split('·')[0].trim(),283,18,310):'<rect x="33" y="'+(170-h/2)+'" width="234" height="'+h+'" fill="#fffaf0" fill-opacity=".95"/>'+text(p.brand.toUpperCase(),199-h/2,12,315)+title+text(p.name.split('·').slice(1).join(' · ').trim(),150+h/2,13,340))+'</g></svg>'
}
