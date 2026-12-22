'use strict';

// Реактор использует маленький независимый Canvas. Геометрия колец вращается
// в трёх измерениях, сфера и ореолы заранее растрированы в небольшие спрайты.
class QuantumReactor {
  constructor(canvas) {
    this.canvas=canvas;
    this.ctx=canvas.getContext('2d');
    this.orientation={cy:1,sy:0,cp:1,sp:0};
    this.samples=64;
    this.cosines=new Float32Array(this.samples);
    this.sines=new Float32Array(this.samples);
    for(let i=0;i<this.samples;i++) {
      const angle=i*Math.PI*2/this.samples;
      this.cosines[i]=Math.cos(angle);this.sines[i]=Math.sin(angle);
    }
    this.rings=[76,70,64].map((radius,i)=>({
      radius,angle:i*Math.PI/3,tilt:.33+i*.065,speed:[.15,-.12,.18][i],
      world:new Float32Array(6),points:new Float32Array(this.samples*3),pulse:new Float32Array(3),
    }));
    this.halo=this.makeHalo(220,'54,200,241',.29);
    this.sphere=this.makeSphere();
    this.pulseGlow=this.makeHalo(64,'127,244,255',.72);
    this.contactGlow=this.makeHalo(22,'182,254,255',.72);
    this.time=0;
    this.lastTick=null;
    this.lastFrame=null;
    this.ready=false;
    this.fast=false;
  }

  sprite(size) {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    return canvas;
  }

  makeHalo(size,rgb,alpha) {
    const canvas=this.sprite(size),ctx=canvas.getContext('2d'),r=size/2;
    const glow=ctx.createRadialGradient(r,r,0,r,r,r);
    glow.addColorStop(0,`rgba(${rgb},${alpha})`);
    glow.addColorStop(.38,`rgba(${rgb},${alpha*.38})`);
    glow.addColorStop(1,`rgba(${rgb},0)`);
    ctx.fillStyle=glow;ctx.fillRect(0,0,size,size);
    return canvas;
  }

  makeSphere() {
    const canvas=this.sprite(96),ctx=canvas.getContext('2d'),c=48;
    const body=ctx.createRadialGradient(c-13,c-14,1,c,c,35);
    body.addColorStop(0,'#e0ffff');body.addColorStop(.21,'#74eaff');
    body.addColorStop(.46,'#177fa9');body.addColorStop(.75,'#0d3858');body.addColorStop(1,'#071823');
    ctx.beginPath();ctx.arc(c,c,35,0,Math.PI*2);ctx.fillStyle=body;ctx.fill();
    ctx.lineWidth=1.25;ctx.strokeStyle='#a1f5ff';ctx.stroke();
    ctx.beginPath();ctx.arc(c,c,40,0,Math.PI*2);ctx.strokeStyle='#54dcee66';ctx.lineWidth=.85;ctx.stroke();
    ctx.beginPath();ctx.arc(c,c,33,-2.7,-.95);ctx.strokeStyle='#d5fcffb0';ctx.lineWidth=1.4;ctx.stroke();
    return canvas;
  }

  setView(center,diameter,orientation,mobile,fast,now=performance.now()) {
    // Размер буфера не зависит от DPR дисплея и не растёт при масштабировании.
    const backing=mobile?192:264,cssSize=mobile?172:220;
    const resized=this.canvas.width!==backing||this.canvas.height!==backing||!this.ready;
    const changedOrientation=orientation.cy!==this.orientation.cy||orientation.sy!==this.orientation.sy||
      orientation.cp!==this.orientation.cp||orientation.sp!==this.orientation.sp;
    const redraw=resized||changedOrientation||this.fast!==fast;
    if(resized) {
      this.canvas.width=this.canvas.height=backing;
      this.ctx.setTransform(backing/220,0,0,backing/220,0,0);
      this.canvas.style.width=cssSize+'px';this.canvas.style.height=cssSize+'px';
    }
    const scale=diameter*1.44/cssSize;
    const transform=`translate3d(${Math.round(center.x*10)/10}px,${Math.round(center.y*10)/10}px,0) translate(-50%,-50%) scale(${scale.toFixed(4)})`;
    if(this.transform!==transform){this.canvas.style.transform=transform;this.transform=transform;}
    Object.assign(this.orientation,orientation);
    this.mobile=mobile;this.fast=fast;this.ready=true;
    this.lastTick=now;
    // Перенос и масштабирование используют готовое изображение; рендер нужен только при новом ракурсе.
    if(redraw)this.render(now);
  }

  animate(now) {
    if(!this.ready||this.fast||this.lastFrame===now)return;
    if(this.lastTick!==null)this.time+=Math.min(.05,Math.max(0,(now-this.lastTick)/1000));
    this.lastTick=now;
    this.render(now);
  }

  // Преобразуем две ортонормированные оси каждой плоскости в координаты камеры.
  // Вращение собственного реактора и камера графа используют один проектор.
  projectAxis(x,y,z,target,offset) {
    const {cy,sy,cp,sp}=this.orientation;
    const depth=-x*sy+z*cy;
    target[offset]=x*cy+z*sy;
    target[offset+1]=y*cp-depth*sp;
    target[offset+2]=y*sp+depth*cp;
  }

  projectPoint(ring,c,s,target,offset) {
    const axis=ring.world,r=ring.radius;
    const x=r*(c*axis[0]+s*axis[3]),y=r*(c*axis[1]+s*axis[4]),z=r*(c*axis[2]+s*axis[5]);
    const perspective=330/(330-z);
    target[offset]=110+x*perspective;target[offset+1]=110+y*perspective;target[offset+2]=z;
  }

  prepareRing(ring,index,stride) {
    const angle=ring.angle+this.time*ring.speed,ca=Math.cos(angle),sa=Math.sin(angle);
    const tilt=ring.tilt+.11*Math.sin(this.time*.24+index*.7);
    const z=Math.sqrt(1-tilt*tilt);
    this.projectAxis(ca,sa,0,ring.world,0);
    this.projectAxis(-sa*tilt,ca*tilt,z,ring.world,3);
    for(let i=0;i<this.samples;i+=stride) {
      this.projectPoint(ring,this.cosines[i],this.sines[i],ring.points,i*3);
    }
    const pulseAngle=this.time*(.7+index*.11)+ring.angle;
    this.projectPoint(ring,Math.cos(pulseAngle),Math.sin(pulseAngle),ring.pulse,0);
  }

  // Разбиваем каждый отрезок в точке пересечения плоскости глубины, чтобы
  // ближние кольца могли перекрывать сферу, а дальние скрывались за ней.
  appendSegment(path,p,a,b,front) {
    const za=p[a+2],zb=p[b+2];
    const visibleA=front?za>=0:za<0,visibleB=front?zb>=0:zb<0;
    if(!visibleA&&!visibleB)return;
    let x=p[a],y=p[a+1],xx=p[b],yy=p[b+1];
    if(visibleA!==visibleB) {
      const mix=za/(za-zb),crossX=x+(xx-x)*mix,crossY=y+(yy-y)*mix;
      if(visibleA){xx=crossX;yy=crossY;}else{x=crossX;y=crossY;}
    }
    path.moveTo(x,y);path.lineTo(xx,yy);
  }

  drawRingHalf(front,stride) {
    const ctx=this.ctx,body=new Path2D(),contacts=new Path2D();
    for(let r=0;r<this.rings.length;r++) {
      const ring=this.rings[r],p=ring.points;
      for(let i=0;i<this.samples;i+=stride) {
        const a=i*3,b=((i+stride)%this.samples)*3;
        this.appendSegment(body,p,a,b,front);
        // Световые площадки крепятся к вращающимся кольцам.
        if((i+r*4)%16<4)this.appendSegment(contacts,p,a,b,front);
      }
    }
    ctx.lineCap='round';ctx.lineJoin='round';
    if(!this.fast){ctx.lineWidth=5;ctx.strokeStyle=front?'#126c9648':'#126c9630';ctx.stroke(body);}
    ctx.lineWidth=2.65;ctx.strokeStyle=front?'#328da5b0':'#328da575';ctx.stroke(body);
    ctx.lineWidth=.95;ctx.strokeStyle=front?'#a7f4ff':'#77d3e7cc';ctx.stroke(body);
    ctx.lineWidth=2.35;ctx.strokeStyle=front?'#d6fbffe0':'#93daed99';ctx.stroke(contacts);
    for(const ring of this.rings) {
      const [x,y,z]=ring.pulse;
      if((z>=0)!==front)continue;
      if(!this.fast)ctx.drawImage(this.contactGlow,x-11,y-11);
      ctx.beginPath();ctx.arc(x,y,front?2.15:1.7,0,Math.PI*2);ctx.fillStyle=front?'#e6ffff':'#95e9f6';ctx.fill();
    }
  }

  render(now) {
    const ctx=this.ctx,stride=this.fast?4:this.mobile?2:1;
    ctx.clearRect(0,0,220,220);
    ctx.drawImage(this.halo,0,0);
    ctx.beginPath();ctx.arc(110,110,86,0,Math.PI*2);ctx.strokeStyle='#318ca73a';ctx.lineWidth=.75;ctx.stroke();
    for(let i=0;i<this.rings.length;i++)this.prepareRing(this.rings[i],i,stride);
    this.drawRingHalf(false,stride);
    ctx.drawImage(this.sphere,62,62);
    const pulse=.87+.13*Math.sin(this.time*1.45);
    ctx.globalAlpha=pulse;ctx.drawImage(this.pulseGlow,78,78);ctx.globalAlpha=1;
    ctx.beginPath();ctx.arc(110,110,6.2*pulse,0,Math.PI*2);ctx.fillStyle='#edffff';ctx.fill();
    this.drawRingHalf(true,stride);
    this.lastFrame=now;
  }
}
