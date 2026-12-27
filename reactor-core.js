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
    this.pulseGlow=this.makeHalo(64,'242,248,255',.52);
    this.contactGlow=this.makeHalo(22,'255,255,255',.82);
    this.time=0;
    this.lastTick=null;
    this.lastFrame=null;
    this.ready=false;
    this.fast=false;
    this.audioLevel=0;
    // Палитра плавного дыхания центрального ядра (гаснет -> меняет цвет -> набирает яркость).
    this.palette=['102,239,242','167,139,250','52,211,153','251,191,36','251,113,133','96,165,250','237,245,255'];
    this.activeRgb=this.palette[0];
    this.breath=1;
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
    body.addColorStop(0,'rgba(216,228,240,.34)');
    body.addColorStop(.38,'rgba(72,88,108,.68)');
    body.addColorStop(.78,'rgba(16,24,36,.92)');
    body.addColorStop(1,'rgba(164,186,208,.52)');
    ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.fillStyle=body;ctx.fill();
    return canvas;
  }

  // Блики и подсветка ограничены стеклянной оболочкой и не образуют внешнюю ауру.
  makeRim() {
    const canvas=this.sprite(160),ctx=canvas.getContext('2d'),c=80,r=76;
    const edge=ctx.createRadialGradient(c,c,r*.71,c,c,r);
    edge.addColorStop(0,'rgba(235,244,255,0)');
    edge.addColorStop(.65,'rgba(235,244,255,.10)');
    edge.addColorStop(.88,'rgba(248,252,255,.32)');
    edge.addColorStop(1,'rgba(225,238,255,.16)');
    ctx.fillStyle=edge;ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='rgba(242,248,255,.92)';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.arc(c,c,r-.7,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='rgba(210,226,242,.30)';ctx.lineWidth=.75;
    ctx.beginPath();ctx.arc(c,c,r-4,0,Math.PI*2);ctx.stroke();
    ctx.lineCap='round';
    for(const [start,end,width,color] of [[-2.86,-1.02,2.3,'#ffffff'],[-.83,-.20,.9,'#eaf3ffbf'],[.42,1.24,1.3,'#d4e4f4aa'],[1.52,2.08,.65,'#c8d8eb88']]) {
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
    const axis=ring.world,r=ring.radius*(1+this.audioLevel*.085);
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
    const b=this.audioLevel,br=this.breath,rgb=this.activeRgb;
    ctx.lineCap='round';ctx.lineJoin='round';
    if(!this.fast){ctx.lineWidth=4.6+b*3.2;ctx.strokeStyle=front?`rgba(${rgb},${((.20+b*.24)*br).toFixed(2)})`:`rgba(${rgb},${(.12*br).toFixed(2)})`;ctx.stroke(body);}
    ctx.lineWidth=2.0+b*.8;ctx.strokeStyle=front?`rgba(${rgb},${(.84*br).toFixed(2)})`:`rgba(${rgb},${(.40*br).toFixed(2)})`;ctx.stroke(body);
    ctx.lineWidth=.85+b*.35;ctx.strokeStyle=front?`rgba(255,255,255,${(.22+.76*br).toFixed(2)})`:`rgba(${rgb},${(.65*br).toFixed(2)})`;ctx.stroke(body);
    ctx.lineWidth=2.4+b*.6;ctx.strokeStyle=front?`rgba(255,255,255,${(.24+.72*br).toFixed(2)})`:`rgba(${rgb},${(.58*br).toFixed(2)})`;ctx.stroke(contacts);
    for(const ring of this.rings) {
      const [x,y,z]=ring.pulse;
      if((z>=0)!==front)continue;
      if(!this.fast){ctx.globalAlpha=br;ctx.drawImage(this.contactGlow,x-11,y-11);ctx.globalAlpha=1;}
      ctx.beginPath();ctx.arc(x,y,(front?2.25:1.7)+b*.9,0,Math.PI*2);ctx.fillStyle=front?`rgba(255,255,255,${(.28+.72*br).toFixed(2)})`:`rgba(${rgb},${(.75*br).toFixed(2)})`;ctx.fill();
    }
  }

  drawNeuralCore(pulse) {
    const ctx=this.ctx,t=this.time,bass=this.audioLevel,br=this.breath,rgb=this.activeRgb;
    // Видимая звуковая ударная волна внутри сферы в такт басу.
    if(bass>.06&&!this.fast) {
      ctx.beginPath();
      ctx.arc(110,110,28+bass*42,0,Math.PI*2);
      ctx.strokeStyle=`rgba(${rgb},${(bass*.54*br).toFixed(2)})`;
      ctx.lineWidth=1+bass*2.2;
      ctx.stroke();
    }
    const spin=t*(.45+bass*.35),cs=Math.cos(spin),sn=Math.sin(spin);
    const scale=1+bass*.34;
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
      ctx.lineWidth=.9+bass*.75;
      const limit=720*scale;
      for(let i=0;i<pts.length;i++) {
        for(let j=i+1;j<pts.length;j++) {
          const dx=pts[i].x-pts[j].x,dy=pts[i].y-pts[j].y;
          if(dx*dx+dy*dy<limit) {
            const depth=(pts[i].z+pts[j].z+64)/128;
            ctx.strokeStyle=`rgba(${rgb},${Math.min(.95,(.18+depth*.44+bass*.32)*br).toFixed(2)})`;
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
      ctx.arc(p.x,p.y,isHot?(3.0+bass*1.6)*Math.min(1.25,pulse):1.25+front*1.15+bass*.9,0,Math.PI*2);
      ctx.fillStyle=isHot?`rgba(255,255,255,${(.30+.70*br).toFixed(2)})`:`rgba(${rgb},${Math.min(1,(.46+front*.54)*br).toFixed(2)})`;
      ctx.fill();
    }
  }

  render(now) {
    // Для компактной сферы 32 сегмента дают плавный контур на обеих платформах.
    const ctx=this.ctx,stride=this.fast?4:2;
    ctx.clearRect(0,0,220,220);
    const bass=this.audioLevel;
    // Цикл 5.4с: плавно набирает яркость -> пик -> плавно гаснет -> смена цвета в минимуме.
    const cycle=5.4,pos=(this.time%cycle)/cycle;
    const idx=Math.floor(this.time/cycle)%this.palette.length;
    const rgb=this.palette[idx];
    const wave=.5-.5*Math.cos(pos*Math.PI*2);
    const br=Math.min(1,.18+.82*wave+bass*.18);
    this.activeRgb=rgb;this.breath=br;

    // Внешняя цветная аура, плавно гаснущая и разгорающаяся в такт циклу.
    const auraR=86+wave*18+bass*16;
    const aura=ctx.createRadialGradient(110,110,64,110,110,auraR);
    aura.addColorStop(0,`rgba(${rgb},${(.06+.36*wave+bass*.22).toFixed(2)})`);
    aura.addColorStop(.55,`rgba(${rgb},${(.02+.14*wave).toFixed(2)})`);
    aura.addColorStop(1,`rgba(${rgb},0)`);
    ctx.fillStyle=aura;ctx.beginPath();ctx.arc(110,110,108,0,Math.PI*2);ctx.fill();

    ctx.drawImage(this.sphere,30,30);
    // Все кольца и контактные импульсы остаются внутри сферы при любом ракурсе.
    ctx.save();ctx.clip(this.innerClip);
    for(let i=0;i<this.rings.length;i++)this.prepareRing(this.rings[i],i,stride);
    this.drawRingHalf(false,stride);

    // Внутреннее цветное свечение центра.
    const gs=46+wave*34+bass*22;
    const innerGlow=ctx.createRadialGradient(110,110,0,110,110,gs);
    innerGlow.addColorStop(0,`rgba(${rgb},${(.10+.52*wave+bass*.18).toFixed(2)})`);
    innerGlow.addColorStop(.45,`rgba(${rgb},${(.04+.20*wave).toFixed(2)})`);
    innerGlow.addColorStop(1,`rgba(${rgb},0)`);
    ctx.fillStyle=innerGlow;ctx.beginPath();ctx.arc(110,110,gs,0,Math.PI*2);ctx.fill();

    const pulse=.82+.18*wave+bass*.22;
    this.drawNeuralCore(pulse);
    this.drawRingHalf(true,stride);
    ctx.restore();

    ctx.globalAlpha=.36+.64*br;
    ctx.drawImage(this.rim,30,30);
    ctx.globalAlpha=1;
    // Цветной ободок сферы, синхронный с текущим цветом и яркостью.
    ctx.strokeStyle=`rgba(${rgb},${(.18+.72*wave).toFixed(2)})`;
    ctx.lineWidth=1.5;
    ctx.beginPath();ctx.arc(110,110,75.3,0,Math.PI*2);ctx.stroke();
    this.lastFrame=now;
  }
}
