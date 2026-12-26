'use strict';

// Реактор использует маленький независимый Canvas. Геометрия колец вращается
// в трёх измерениях внутри сферы; оболочка и световые контакты кэшируются.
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
    this.rings=[64,56,47].map((radius,i)=>({
      radius,angle:[-.35,1,2.1][i],tilt:[.37,.49,.42][i],speed:[.18,-.24,.29][i],
      world:new Float32Array(6),points:new Float32Array(this.samples*3),pulse:new Float32Array(3),
    }));
    this.sphere=this.makeSphere();
    this.rim=this.makeRim();
    this.innerClip=new Path2D();
    this.innerClip.arc(110,110,75,0,Math.PI*2);
    this.pulseGlow=this.makeHalo(64,'127,244,255',.72);
    this.contactGlow=this.makeHalo(22,'182,254,255',.72);
    this.time=0;
    this.lastTick=null;
    this.lastFrame=null;
    this.ready=false;
    this.fast=false;
    this.audioLevel=0;
    // Фрактальная нейросфера (сфера Фибоначчи внутри центрального ядра).
    this.coreNodes=Array.from({length:22},(_,i)=>{
      const y=1-(i/21)*2,r=Math.sqrt(1-y*y),a=i*2.399963;
      return {x:Math.cos(a)*r*31,y:y*31,z:Math.sin(a)*r*31};
    });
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
    const canvas=this.sprite(160),ctx=canvas.getContext('2d'),c=80,r=76;
    const body=ctx.createRadialGradient(c-23,c-28,2,c,c,r);
    body.addColorStop(0,'rgba(36,127,169,.75)');
    body.addColorStop(.39,'rgba(17,62,105,.84)');
    body.addColorStop(.8,'rgba(6,26,55,.94)');
    body.addColorStop(1,'rgba(17,58,88,.98)');
    ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.fillStyle=body;ctx.fill();
    return canvas;
  }

  // Блики и подсветка ограничены стеклянной оболочкой и не образуют внешнюю ауру.
  makeRim() {
    const canvas=this.sprite(160),ctx=canvas.getContext('2d'),c=80,r=76;
    const edge=ctx.createRadialGradient(c,c,r*.71,c,c,r);
    edge.addColorStop(0,'rgba(26,173,222,0)');
    edge.addColorStop(.65,'rgba(45,190,234,.09)');
    edge.addColorStop(.88,'rgba(111,240,255,.26)');
    edge.addColorStop(1,'rgba(82,217,255,.12)');
    ctx.fillStyle=edge;ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='rgba(109,230,250,.88)';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.arc(c,c,r-.7,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='rgba(78,172,226,.25)';ctx.lineWidth=.75;
    ctx.beginPath();ctx.arc(c,c,r-4,0,Math.PI*2);ctx.stroke();
    ctx.lineCap='round';
    for(const [start,end,width,color] of [[-2.86,-1.02,2.2,'#d7ffff'],[-.83,-.20,.85,'#9deeffb0'],[.42,1.24,1.3,'#49c5ee99'],[1.52,2.08,.6,'#aebdff88']]) {
      ctx.beginPath();ctx.arc(c,c,r-1.2,start,end);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    return canvas;
  }

  setView(center,diameter,orientation,mobile,fast,now=performance.now()) {
    // Размер буфера не зависит от DPR дисплея и не растёт при масштабировании.
    const backing=mobile?160:216,cssSize=mobile?136:170;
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
    // При начале/завершении жеста сохраняем фазу, не учитывая время паузы.
    if(!this.ready||fast||this.fast)this.lastTick=now;
    else if(redraw)this.advance(now);
    this.fast=fast;this.ready=true;
    // Перенос и масштабирование используют готовое изображение; рендер нужен только при новом ракурсе.
    if(redraw)this.render(now);
  }

  pause() {this.lastTick=null;}

  setAudioLevel(level) {this.audioLevel=Math.max(0,Math.min(1,level||0));}

  advance(now) {
    const delta=this.lastTick===null?0:now-this.lastTick;
    // Обычные пропущенные кадры учитываем по реальному времени. Длительное
    // бездействие не должно приводить к скачку колец после возврата.
    if(delta>0&&delta<=150)this.time+=delta/1000;
    this.lastTick=now;
  }

  animate(now) {
    if(!this.ready||this.fast||this.lastFrame===now)return;
    this.advance(now);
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
    const tilt=ring.tilt+.12*Math.sin(this.time*.28+index*.9);
    const z=Math.sqrt(1-tilt*tilt);
    this.projectAxis(ca,sa,0,ring.world,0);
    this.projectAxis(-sa*tilt,ca*tilt,z,ring.world,3);
    for(let i=0;i<this.samples;i+=stride) {
      this.projectPoint(ring,this.cosines[i],this.sines[i],ring.points,i*3);
    }
    const pulseAngle=this.time*(.72+index*.16)+index*2;
    this.projectPoint(ring,Math.cos(pulseAngle),Math.sin(pulseAngle),ring.pulse,0);
  }

  // Разбиваем каждый отрезок в точке пересечения плоскости глубины, чтобы
  // ближние кольца могли перекрывать внутренний источник энергии.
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
    if(!this.fast){ctx.lineWidth=5;ctx.strokeStyle=front?'#19a5e33d':'#0b62b22e';ctx.stroke(body);}
    ctx.lineWidth=2.1;ctx.strokeStyle=front?'#54bde6ac':'#449bc067';ctx.stroke(body);
    ctx.lineWidth=.8;ctx.strokeStyle=front?'#b6faff':'#73c9e2af';ctx.stroke(body);
    ctx.lineWidth=2.35;ctx.strokeStyle=front?'#d8ffffd9':'#92cde9a4';ctx.stroke(contacts);
    for(const ring of this.rings) {
      const [x,y,z]=ring.pulse;
      if((z>=0)!==front)continue;
      if(!this.fast)ctx.drawImage(this.contactGlow,x-11,y-11);
      ctx.beginPath();ctx.arc(x,y,front?2.15:1.7,0,Math.PI*2);ctx.fillStyle=front?'#e6ffff':'#95e9f6';ctx.fill();
    }
  }

  drawNeuralCore(pulse) {
    const ctx=this.ctx,t=this.time,bass=this.audioLevel;
    const spin=t*.45,cs=Math.cos(spin),sn=Math.sin(spin);
    const scale=1+bass*.2;
    const {cy,sy,cp,sp}=this.orientation;
    const pts=this.coreNodes.map((n,i)=>{
      const nx=n.x*scale,ny=n.y*scale,nz=n.z*scale;
      const rx=nx*cs-nz*sn,rz=nx*sn+nz*cs;
      const bx=rx*cy+rz*sy,bz=-rx*sy+rz*cy;
      const by=ny*cp-bz*sp,z=ny*sp+bz*cp;
      const p=330/(330-z);
      return {x:110+bx*p,y:110+by*p,z,i};
    });
    if(!this.fast) {
      ctx.lineWidth=.85+bass*.45;
      const limit=680*scale;
      for(let i=0;i<pts.length;i++) {
        for(let j=i+1;j<pts.length;j++) {
          const dx=pts[i].x-pts[j].x,dy=pts[i].y-pts[j].y;
          if(dx*dx+dy*dy<limit) {
            const depth=(pts[i].z+pts[j].z+64)/128;
            ctx.strokeStyle=`rgba(116,242,255,${Math.min(.9,.1+depth*.34+bass*.24).toFixed(2)})`;
            ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);ctx.stroke();
          }
        }
      }
    }
    const active=Math.floor(t*4.5)%pts.length;
    pts.sort((a,b)=>a.z-b.z);
    for(const p of pts) {
      const front=(p.z+32)/64;
      const isHot=p.i===active||p.i===(active+7)%pts.length;
      ctx.beginPath();
      ctx.arc(p.x,p.y,isHot?(2.9+bass*1.2)*pulse:1.1+front*1.1+bass*.55,0,Math.PI*2);
      ctx.fillStyle=isHot?'#ffffff':`rgba(145,246,255,${Math.min(1,.35+front*.65+bass*.18).toFixed(2)})`;
      ctx.fill();
    }
  }

  render(now) {
    // Для компактной сферы 32 сегмента дают плавный контур на обеих платформах.
    const ctx=this.ctx,stride=this.fast?4:2;
    ctx.clearRect(0,0,220,220);
    ctx.drawImage(this.sphere,30,30);
    // Все кольца и контактные импульсы остаются внутри сферы при любом ракурсе.
    ctx.save();ctx.clip(this.innerClip);
    for(let i=0;i<this.rings.length;i++)this.prepareRing(this.rings[i],i,stride);
    this.drawRingHalf(false,stride);
    const pulse=.87+.13*Math.sin(this.time*1.45)+this.audioLevel*.22;
    ctx.globalAlpha=Math.min(1,pulse);const gs=64+this.audioLevel*26;ctx.drawImage(this.pulseGlow,110-gs/2,110-gs/2,gs,gs);ctx.globalAlpha=1;
    this.drawNeuralCore(pulse);
    this.drawRingHalf(true,stride);
    ctx.restore();
    ctx.drawImage(this.rim,30,30);
    this.lastFrame=now;
  }
}
