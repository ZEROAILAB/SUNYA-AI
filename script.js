(() => {
  // Pointer coordinates stay in this browser. They are never transmitted or stored.
  const canvas=document.getElementById("field");
  if(!canvas)return;
  const ctx=canvas.getContext("2d",{alpha:true});
  const readout=document.getElementById("coordinates");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pointer={x:-1000,y:-1000,active:false};
  const particles=[];
  let width=0,height=0,dpr=1,last=0;
  const random=(a,b)=>Math.random()*(b-a)+a;
  function resize(){
    dpr=Math.min(window.devicePixelRatio||1,2);
    width=innerWidth;height=innerHeight;
    canvas.width=Math.floor(width*dpr);canvas.height=Math.floor(height*dpr);
    canvas.style.width=width+"px";canvas.style.height=height+"px";
    ctx.setTransform(dpr,0,0,dpr,0,0);
    particles.length=0;
    const count=Math.min(190,Math.max(85,Math.floor(width*height/7600)));
    for(let i=0;i<count;i++)particles.push({
      x:random(0,width),y:random(0,height),
      vx:random(-.18,.18),vy:random(-.18,.18),
      bit:Math.random()>.5?"1":"0",size:random(9,13),alpha:random(.25,.52)
    });
  }
  function move(e){
    pointer.x=e.clientX;pointer.y=e.clientY;pointer.active=true;
    if(readout){
      const x=Math.round(pointer.x/Math.max(width,1)*99).toString().padStart(2,"0");
      const y=Math.round(pointer.y/Math.max(height,1)*99).toString().padStart(2,"0");
      readout.textContent="FIELD / "+x+"."+y;
    }
  }
  function draw(time){
    if(time-last<28&&!reduced){requestAnimationFrame(draw);return;}
    last=time;
    ctx.clearRect(0,0,width,height);
    const radius=Math.min(270,Math.max(190,width*.25));
    for(let i=0;i<particles.length;i++){
      const p=particles[i];
      p.x+=p.vx;p.y+=p.vy;
      if(p.x< -18)p.x=width+18;if(p.x>width+18)p.x=-18;
      if(p.y< -18)p.y=height+18;if(p.y>height+18)p.y=-18;
      let near=0;
      if(pointer.active&&!reduced){
        const dx=p.x-pointer.x,dy=p.y-pointer.y,dist=Math.hypot(dx,dy);
        if(dist<radius&&dist>0){
          near=1-dist/radius;
          const force=near*1.5;
          p.x+=dx/dist*force*2.7;
          p.y+=dy/dist*force*2.7;
          p.bit=(Math.floor(time/380)+i)%2?"1":"0";
        }
      }
      ctx.globalAlpha=Math.min(.9,p.alpha+near*.4);
      ctx.fillStyle=near>.12?"#71836a":"#929c8c";
      ctx.font=p.size+"px 'DM Mono',monospace";
      ctx.fillText(p.bit,p.x,p.y);
      if(near>.2){
        ctx.globalAlpha=near*.24;
        ctx.strokeStyle="#8a9a80";ctx.lineWidth=.8;
        ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(pointer.x,pointer.y);ctx.stroke();
      }
    }
    if(pointer.active&&!reduced){
      ctx.globalAlpha=.55;ctx.strokeStyle="#829276";ctx.lineWidth=.8;
      ctx.beginPath();ctx.arc(pointer.x,pointer.y,13+Math.sin(time/220)*2,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.moveTo(pointer.x-21,pointer.y);ctx.lineTo(pointer.x-8,pointer.y);
      ctx.moveTo(pointer.x+8,pointer.y);ctx.lineTo(pointer.x+21,pointer.y);
      ctx.moveTo(pointer.x,pointer.y-21);ctx.lineTo(pointer.x,pointer.y-8);
      ctx.moveTo(pointer.x,pointer.y+8);ctx.lineTo(pointer.x,pointer.y+21);ctx.stroke();
    }
    ctx.globalAlpha=1;
    if(!reduced)requestAnimationFrame(draw);
  }
  addEventListener("resize",resize,{passive:true});
  addEventListener("pointermove",move,{passive:true});
  addEventListener("pointerleave",()=>{pointer.active=false},{passive:true});
  const year=document.getElementById("year");
  if(year)year.textContent=new Date().getFullYear();
  resize();
  if(reduced)draw(0);else requestAnimationFrame(draw);
})();