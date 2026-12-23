// Worked example. Replace this staging for each new story.
// f is an integer. All motion is evaluated from f, including reactions and the loop.
'use strict';
window.makeFilm = function makeFilm(canvas, story, envelope=[]) {
  const {g,W,H,ink,cream,gold,at,begin,box,oval,line,label,map,actor,burst,mix,ease}=createStage(canvas,BORDERS);
  const white='#fffef6',red='#ea2649',sea='#0a465b';
  const motion=f=>Math.sin(f*.17);
  function flag(x,y,size,angle,phase) {
    at(x,y,size,angle,()=>{
      oval(0,24,174,96,'#00081c40');
      const edge=i=>Math.sin(phase*.16+i*.19)*10;
      g.beginPath();
      for(let i=0;i<=40;i++) g.lineTo(-155+7.75*i,-98+edge(i));
      for(let i=40;i>=0;i--) g.lineTo(-155+7.75*i,98+edge(i));
      g.closePath(); g.fillStyle=white; g.fill();
      g.save(); g.clip(); g.beginPath();
      for(let i=0;i<=40;i++) g.lineTo(-155+7.75*i,edge(i));
      g.lineTo(155,120);g.lineTo(-155,120); g.fillStyle=red;g.fill();
      const l=g.createLinearGradient(-155,0,155,0);
      l.addColorStop(0,'#192c4633'); l.addColorStop(.5,'#ffffff20'); l.addColorStop(.8,'#0d1d3c29');
      box(-160,-116,320,236,l);g.restore();
      // Restoring a canvas state doesn't restore a path. Trace the rim once more.
      g.beginPath();
      for(let i=0;i<=40;i++) g.lineTo(-155+7.75*i,-98+edge(i));
      for(let i=40;i>=0;i--) g.lineTo(-155+7.75*i,98+edge(i));
      g.closePath();g.lineWidth=10;g.strokeStyle=ink;g.stroke();
    });
  }
  function glove(x,y,s=1) {
    oval(x,y,27*s,25*s,cream,ink,7*s);
    oval(x+17*s,y-15*s,11*s,13*s,cream,ink,5*s);
  }
  function mask() {
    box(-99,-76,198,37,'#243347',13,ink,6);
    for(let i=-2;i<=2;i++) line([[i*33,-65],[i*33,-49]],'#496377',5);
  }
  function draw(f,hook='A',captions=true) {
    begin();
    const cue=story.cues.find(c=>f>=c[0]&&f<c[1]);
    const mouth=id=>cue?.[2]===id&&envelope.length?envelope[f]:null;
    const go=(a,b)=>ease(f,a,b);
    const route=go(7,55), pull=go(-3,22), zoom=go(44,76);
    const start=hook==='A'?89:59;
    const project=map(19-11.58*route,52-8.26*route,
      mix(start,35,pull)+zoom*32,
      {Poland:'#f05060',France:'#318ebe',Italy:'#54ad7a',Monaco:gold,Germany:'#e8af5c'});
    const [px,py]=project(19,52), [mx,my]=project(7.42,43.74);
    if(f<57) {
      g.save();g.setLineDash([12,22]);g.lineDashOffset=-f*4;
      line([[px,py],[mx,my]],cream,9);g.restore();
      oval(px,py,18,18,gold,ink,6);
      line([[px-132,py-232],[px-132,py+10]],ink,18);
      line([[px-132,py-232],[px-132,py+10]],cream,9);
      oval(px-132,py-232,14,14,gold,ink,5);
    }
    if(f<46) oval(mx,my,19,19,gold,ink,6);
    const lunge=go(-3,10), settle=go(34,65);
    const chase=go(18,57), look=go(60,75), swap=go(202,217), reveal=go(235,242);
    const lean=go(100,116)-go(144,166), insist=go(165,178)-go(190,201);
    const ax=747+71*chase-66*look-34*insist, ay=500+36*lean+128*chase+13*motion(f)-52*Math.sin(Math.PI*look);
    const bx=hook==='B'?mix(866,281,lunge):mix(212,287,settle);
    const by=mix(1180+65*motion(f),671+16*motion(f+26)-55*lean,settle);
    const cx=558-138*Math.sin(Math.PI*route), cy=730+228*route+92*settle-38*lean+10*motion(f);
    const size=1.32-.48*pull+.66*zoom;
    const turn=Math.PI*swap-.33*Math.sin(Math.PI*route)+.06*motion(f);
    const gripX=cx-136*size+143*size*Math.sin(Math.PI*swap), gripY=cy+58*size+51*Math.sin(Math.PI*swap);
    const arm=go(-5,6);
    const hx=mix(bx,gripX,arm),hy=mix(by-35,gripY,arm);
    if(f<60) {
      for(let n=1;n<5;n++) line([[cx+160+n*25,cy-128+n*22],[cx+220+n*31,cy-166+n*22]],cream,7);
    }
    line([[bx,by],[bx-49+85*settle,(by+hy)/2],[hx,hy]],ink,25);
    if(f>65 && f<208) {
      const p=go(65,78)*(1-go(187,204));
      const dx=ax-136*p,dy=ay+74+(101-65*insist)*p;
      line([[ax,ay],[ax+77,ay+133],[dx,dy]],ink,23);
      glove(dx,dy,1.04);
    }
    actor({x:ax,y:ay,flag:[white,red],look:-1,up:.7,size:1.43+.17*look+.18*insist,
      angle:.16-.28*look+.28*swap-.18*insist,face:f<30?'shock':f<208?'angry':'worried',talk:mouth('poland')});
    label('POLAND',ax,ay-190,45);
    actor({x:bx,y:by,angle:-.13+.2*settle-.14*reveal+.23*lean,
      flag:f<236?['#205268','#17364d']:[red,white],size:1.21+.17*zoom+.2*lean,
      face:f<220?'happy':'squint',hat:f<236?mask:null,look:1,up:f<45?-1:.25,talk:mouth('thief')});
    if(reveal) at(bx,by-166,1+.16*Math.sin(Math.PI*reveal),-.05,()=>label('MONACO',0,0,51,gold));
    const recoil=Math.sin(Math.PI*go(0,19));
    flag(cx,cy,size+.18*recoil+.19*Math.sin(Math.PI*swap),
      turn,f);
    glove(hx,hy,1.3);
    burst(410,790,248,(f+2)/14);burst(cx,cy,277,(f-47)/14);
    burst(cx,cy,343,(f-213)/15);burst(bx,by+36,211,(f-235)/15);
    if(f>=57 && f<74) label('!',ax-223,ay-49,110,gold);
    if(f>=217 && f<235) label('?',530,ay-172,112,gold);
    if(captions&&cue) {
      const pop=1+.055*Math.sin(Math.PI*go(cue[0],cue[0]+5));
      at(510,1470,pop,0,()=>label(cue[3],0,0,cue[4]?78:64,cue[4]?gold:cream,840));
    }
  }
  return (f,hook='A',captions=true)=>{
    draw(f,hook,captions);
    const count=story.iris, k=(f-story.frames+1+count)/count;
    if(k>0) {
      g.save();g.beginPath();g.arc(515,856,1300*k*k,0,Math.PI*2);g.clip();
      draw(0,hook,captions);g.restore();
    }
  };
};
