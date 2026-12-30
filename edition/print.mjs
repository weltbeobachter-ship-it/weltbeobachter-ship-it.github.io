const tones=['#53223f','#103d50','#843e29','#233858','#443565','#205048','#674931','#703043']
export function printArt(p,escape,photo=''){
 const seed=[...p.id].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0)
 const ink=tones[seed%8],x=35+seed%230,y=50+(seed>>>8)%200
 const name=p.name.split('·')[0].trim(),size=Math.min(27,410/Math.max(1,name.length))
 const motif=Array.from({length:16},(_,i)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+(30+i*6)+'" ry="'+(95+i*5)+'" transform="rotate('+(i*(3+seed%9))+' '+x+' '+y+')" />').join('')
 return '<svg class="folio" viewBox="0 0 300 340" aria-hidden="true" dir="ltr"><rect width="300" height="340" fill="'+ink+'"/><g stroke="#ffe0bd" stroke-opacity=".46" stroke-width=".75" fill="none">'+motif+'</g><rect x="14" y="14" width="272" height="312" stroke="#ffe0bd" stroke-opacity=".5" fill="none"/><rect x="28" y="'+(photo?31:105)+'" width="244" height="'+(photo?278:130)+'" fill="'+(photo?'white':'#fcf3df')+'"/>'+(photo?'<image x="50" y="42" width="200" height="198" href="'+escape(photo)+'"/>':'')+'<g text-anchor="middle" fill="#231b1c" font-family="Georgia,serif"><text x="150" y="'+(photo?262:155)+'" font-size="'+Math.min(15,370/p.brand.length)+'">'+escape(p.brand)+'</text><text x="150" y="'+(photo?291:193)+'" font-size="'+size+'">'+escape(name)+'</text></g></svg>'
}
