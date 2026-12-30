/* Independent magazine. Never accepts arbitrary outbound URLs or private catalog fields. */
(function(root){
  'use strict';
  const labels={fragrance:'Duft & Parfum',fragrances:'Düfte',skincare:'Hautpflege','beauty-skincare':'Hautpflege',makeup:'Make-up',haircare:'Haarpflege','personal-care':'Körperpflege','k-beauty':'Korean Beauty','bags-travel':'Taschen & Reisen','tech-accessories':'Technik & Accessoires',beauty:'Beauty',hair:'Haarpflege',skin:'Hautpflege'};
  const text=(v,max)=>typeof v==='string'&&v.trim()&&v.length<=max&&!/[\u0000-\u001f]/.test(v);
  const validId=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,159}$/.test(v);
  const validImage=(v,id)=>typeof v==='string'&&v===`assets/products/${id}.webp`;
  function decode(data){
    if(!data||data.schema!==1||!['pending','preview','published'].includes(data.mode)||!Array.isArray(data.products)||data.products.length>10000||Object.keys(data).some(k=>!['schema','mode','linksEnabled','products'].includes(k))||data.linksEnabled!==undefined&&typeof data.linksEnabled!=='boolean'||data.linksEnabled===true&&data.mode!=='published')throw Error('Ungültiger Katalog');
    if(data.mode==='pending'&&data.products.length)throw Error('Freigabe fehlt');
    const seen=new Set();
    return {mode:data.mode,linksEnabled:data.mode==='published'&&data.linksEnabled===true,products:data.products.map(p=>{
      if(!p||!validId(p.id)||seen.has(p.id)||!text(p.name,240)||!text(p.brand,100)||!validId(p.category)||Object.keys(p).some(k=>!['id','name','brand','category','approved','image','imageApproved'].includes(k))||data.mode==='published'&&p.approved!==true||p.image!==undefined&&(!validImage(p.image,p.id)||(data.mode==='published'&&p.imageApproved!==true)))throw Error('Ungültiges Produkt');
      seen.add(p.id);return {id:p.id,name:p.name,brand:p.brand,category:p.category,...(p.image?{image:p.image}:{})};
    })};
  }
  function productLink(id){if(!validId(id))throw Error('Ungültiger Produktlink');return 'https://beqva.de/app/product?product='+encodeURIComponent(id);}
  function group(category){if(/fragrance|perfume/.test(category))return 'fragrance';if(/skin|korean|k-beauty/.test(category))return 'skin';if(/hair/.test(category))return 'hair';if(/make.?up|beauty/.test(category))return 'beauty';return category;}
  root.BeqvaFeed={decode,productLink,group};})(globalThis);
