// Small, dependency-free Canvas stage. Coordinates always refer to 1080 x 1920.
'use strict';
window.createStage = function createStage(canvas, atlas) {
  const g = canvas.getContext('2d', { alpha: false });
  const W = 1080, H = 1920;
  const ink = '#102536', cream = '#fff9e8', gold = '#ffda4b';
  const clamp = n => Math.max(0, Math.min(1,n));
  const mix = (a,b,k) => a+(b-a)*k;
  function ease(f,a,b) {
    const k=clamp((f-a)/(b-a));
    return k*k*(3-2*k);
  }
  function at(x,y,s,r,fn) {
    g.save();
    try { g.translate(x,y); g.rotate(r); g.scale(s,s); fn(); }
    finally { g.restore(); }
  }
  function paint(fill,stroke,width) {
    if(fill) { g.fillStyle=fill; g.fill('evenodd'); }
    if(stroke && width) { g.strokeStyle=stroke; g.lineWidth=width; g.stroke(); }
  }
  function box(x,y,w,h,c,r=0,edge=null,lw=6) {
    g.beginPath(); g.roundRect(x,y,w,h,r); paint(c,edge,lw);
  }
  function oval(x,y,rx,ry,c,edge=null,lw=6) {
    g.beginPath(); g.ellipse(x,y,rx,ry,0,0,Math.PI*2); paint(c,edge,lw);
  }
  function line(points,c,w) {
    g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    paint(null,c,w);
  }
  function label(text,x,y,size,color=cream,limit=896) {
    g.font='900 '+size+'px "Arial Black", Arial, "Liberation Sans", sans-serif';
    g.textBaseline='middle'; g.textAlign='center';
    if(g.measureText(text).width>limit) throw Error('Split or shorten this label: '+text);
    g.lineWidth=size*.16; g.strokeStyle=ink; g.strokeText(text,x,y);
    g.fillStyle=color; g.fillText(text,x,y);
  }
  // Dequantize the shared edges once. Negative arc ids mean reverse traversal.
  const {scale,translate}=atlas.transform;
  const arcs=atlas.arcs.map(arc=>{
    let x=0,y=0;
    return arc.map(([dx,dy])=>[(x+=dx)*scale[0]+translate[0],-((y+=dy)*scale[1]+translate[1])]);
  });
  const paths=atlas.countries.map(([name,polygons],i)=>{
    const path=new Path2D();
    for(const poly of polygons) for(const ring of poly) {
      let start=true;
      for(const id of ring) {
        const pts=arcs[id<0?~id:id];
        for(let j=0;j<pts.length;j++) {
          const [x,y]=pts[id<0?pts.length-j-1:j];
          if(start) path.moveTo(x,y); else path.lineTo(x,y);
          start=false;
        }
      }
      path.closePath();
    }
    return {name,path,i};
  });
  // Hand-inked atlas texture stays registered to the map as the camera moves.
  const tile=document.createElement('canvas');
  tile.width=tile.height=256;
  const t=tile.getContext('2d');
  let seed=187;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<9000;j++) {
    t.fillStyle=j%2?'#fff9de1a':'#1a182d1f';
    t.fillRect(random()*256,random()*256,1+random()*4,1+random()*2);
  }
  const texture=g.createPattern(tile,'repeat');
  function map(lon,lat,zoom,colors={},anchor=[540,860]) {
    const ky=zoom/Math.max(.32,Math.cos(lat*Math.PI/180));
    const ox=anchor[0]-lon*zoom, oy=anchor[1]+lat*ky;
    const sea=g.createLinearGradient(0,0,400,H);
    sea.addColorStop(0,'#145f86'); sea.addColorStop(1,'#092946');
    box(0,0,W,H,sea);
    const land=['#4a7e70','#668867','#ba8056','#77789a','#9d6a74','#48808d'];
    g.save(); g.translate(ox,oy); g.scale(zoom,ky);
    for(const {name,path,i} of paths) {
      g.fillStyle=Object.hasOwn(colors,name)?colors[name]:land[i%land.length];
      g.fill(path,'evenodd');
      g.strokeStyle='#fff3cf94'; g.lineWidth=1.5/zoom; g.stroke(path);
    }
    g.restore();
    g.save(); g.translate(ox%256,oy%256);
    g.fillStyle=texture; g.fillRect(-256,-256,W+512,H+512); g.restore();
    const shade=g.createLinearGradient(0,0,0,H);
    for(const [u,c] of [[0,'#091e38a8'],[.32,'#06183208'],[.58,'#06183212'],[1,'#061832d9']]) shade.addColorStop(u,c);
    box(0,0,W,H,shade);
    return (x,y)=>[ox+x*zoom,oy-y*ky];
  }
  // A flag painter can draw arbitrary stripes, crosses or a custom symbol inside the clip.
  function actor({x,y,size=1,angle=0,flag,look=0,up=0,face='happy',talk=null,hat}) {
    at(x,y,size,angle,()=>{
      box(-109,-64,218,147,'#02192a65',24);
      box(-107,-72,214,144,ink,22);
      g.save(); g.beginPath(); g.roundRect(-100,-65,200,130,16); g.clip();
      if(typeof flag==='function') flag(g);
      else flag.forEach((c,i)=>box(-100,-65+130*i/flag.length,200,131/flag.length,c));
      const shine=g.createLinearGradient(0,-65,0,65);
      shine.addColorStop(0,'#ffffff42'); shine.addColorStop(.6,'#ffffff00'); shine.addColorStop(1,'#091d3840');
      box(-100,-65,200,130,shine); g.restore();
      if(hat) hat(g);
      for(const side of [-1,1]) {
        const cx=side*36, cy=-10;
        if(face==='squint') { line([[cx-22,-5],[cx,-18],[cx+22,-5]],ink,8); continue; }
        oval(cx,cy,32,face==='shock'?38:33,'white',ink,6);
        const px=cx+look*12,py=cy+up*10;
        oval(px,py,14,19,ink); oval(px+5,py-6,4,5,'white');
        if(face==='angry'||face==='worried') {
          const tilt=side*(face==='angry'?10:-10);
          line([[cx-27,-46+tilt],[cx+27,-46-tilt]],ink,9);
        }
      }
      if(talk!==null||face==='shock') {
        const h=talk===null?16:4+18*clamp(talk);
        oval(0,38,18,h,ink);
        if(h>14) oval(0,46,10,5,'#ff7174');
      } else {
        g.beginPath(); g.moveTo(-19,35);
        g.quadraticCurveTo(0,['worried','angry'].includes(face)?17:55,19,35);
        paint(null,ink,7);
      }
    });
  }
  function burst(x,y,r,k) {
    if(k<0||k>=1) return;
    for(let i=0;i<13;i++) {
      const a=i*2*Math.PI/13;
      const point=l=>[x+Math.cos(a)*l,y+Math.sin(a)*l];
      line([point(r*(.48+.93*k)),point(r*(1+.41*k))],i%2?cream:gold,12*(1-k));
    }
  }
  function begin() {
    g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    g.lineJoin='round'; g.lineCap='round';
  }
  return {g,W,H,ink,cream,gold,mix,ease,clamp,at,box,oval,line,label,map,actor,burst,begin};
};
