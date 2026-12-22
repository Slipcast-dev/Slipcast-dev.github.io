'use strict';

// Обе доли строятся один раз. При движении камеры пересчитывается только
// проекция небольшого неизменного графа; импульсы используют готовые экранные рёбра.
class HolographicBrain {
  constructor() {
    this.desktop = this.makeMesh(5, 4);
    this.mobile = this.makeMesh(3, 3);
    this.projected = null;
  }

  makeMesh(sliceCount, steps) {
    const outline = [
      [[0.07,-0.65],[0.07,-0.85],[0.42,-0.94],[0.58,-0.77]],
      [[0.58,-0.77],[0.83,-0.80],[0.96,-0.58],[0.92,-0.35]],
      [[0.92,-0.35],[1.14,-0.23],[1.10,0.10],[0.94,0.24]],
      [[0.94,0.24],[1.01,0.48],[0.77,0.70],[0.54,0.65]],
      [[0.54,0.65],[0.33,0.89],[0.12,0.72],[0.065,0.53]],
      [[0.065,0.53],[0.01,0.30],[0.075,0.10],[0.045,-0.12]],
      [[0.045,-0.12],[0.025,-0.34],[0.07,-0.50],[0.07,-0.65]],
    ];
    const contour = [];
    for (const [a,b,c,d] of outline) {
      for (let i=0;i<steps;i++) {
        const t=i/steps,u=1-t;
        contour.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],
          u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]);
      }
    }

    const points=[],edges=[],shells=[],inner=[];
    const count=contour.length;
    const add=(p)=>{points.push(p);return points.length-1};
    const connect=(a,b,kind)=>edges.push({a,b,kind});
    for (const side of [-1,1]) {
      const rings=[];
      for (let layer=0;layer<sliceCount;layer++) {
        const z=-0.66+1.32*layer/(sliceCount-1);
        // Передняя и задняя оболочки сужаются, средняя задаёт силуэт мозга.
        const scale=Math.sqrt(1-(z/0.92)**2);
        const ring=contour.map(([x,y],i)=>add({
          x:side*(0.47+(x-0.47)*scale),
          y:y*scale,
          z:z+0.035*Math.sin(i*2.4+side),
        }));
        rings.push(ring);
        shells.push({ring,side,z});
        for (let j=0;j<count;j++){
          connect(ring[j],ring[(j+1)%count],'outline');
          if(layer>0&&j%2===0)connect(rings[layer-1][j],ring[j],'depth');
        }
      }

      // Внутренний синаптический граф: объёмные точки, локальные связи и выходы к оболочке.
      const cells=[];
      const cellCount=sliceCount===3?8:11;
      for(let j=0;j<cellCount;j++){
        const angle=j*2.399963+side*0.8;
        const r=0.16+0.065*(j%4);
        const id=add({x:side*(0.46+Math.cos(angle)*r),y:Math.sin(angle)*0.53,
          z:0.52*Math.sin(j*2.13+side*0.4)});
        cells.push(id);inner.push(id);
        if(j>0){
          const previous=cells.slice(0,-1).sort((a,b)=>{
            const p=points[id],q=points[a],w=points[b];
            return Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)-Math.hypot(p.x-w.x,p.y-w.y,p.z-w.z);
          });
          connect(id,previous[0],'synapse');
          if(j>2)connect(id,previous[1],'synapse');
        }
        const ring=rings[Math.min(sliceCount-1,Math.max(0,Math.round((points[id].z+0.66)/1.32*(sliceCount-1))))];
        connect(id,ring[(j*7+3)%count],'synapse');
      }
    }
    const mid=Math.floor(inner.length/2);
    for(let j=0;j<Math.min(4,mid);j++)connect(inner[j],inner[j+mid],'synapse');
    return {points,edges,shells,inner};
  }

  paint(ctx,center,diameter,orientation,mobile){
    const mesh=mobile?this.mobile:this.desktop;
    const radius=diameter*0.43;
    const {cy,sy,cp,sp}=orientation;
    const project=(p)=>{
      const x=p.x*cy+p.z*sy,z0=-p.x*sy+p.z*cy;
      const y=p.y*cp-z0*sp,z=p.y*sp+z0*cp;
      const perspective=3.8/(3.8-z);
      return {x:center.x+x*radius*perspective,y:center.y+y*radius*perspective,z};
    };
    const points=mesh.points.map(project);
    const edges=mesh.edges.map(edge=>{
      const a=points[edge.a],b=points[edge.b];
      return {a,b,kind:edge.kind,z:(a.z+b.z)/2};
    });

    ctx.save();
    // Мягкий ореол рисуется один раз на смену ракурса. Canvas-фильтры не нужны.
    const halo=ctx.createRadialGradient(center.x,center.y,radius*0.14,center.x,center.y,radius*1.65);
    halo.addColorStop(0,'rgba(41,201,222,.22)');
    halo.addColorStop(.48,'rgba(27,116,150,.18)');
    halo.addColorStop(1,'rgba(21,90,118,0)');
    ctx.fillStyle=halo;
    ctx.fillRect(center.x-radius*1.65,center.y-radius*1.65,radius*3.3,radius*3.3);

    const glass=ctx.createRadialGradient(center.x-radius*.30,center.y-radius*.5,0,center.x,center.y,radius*1.17);
    glass.addColorStop(0,'rgba(50,191,216,.15)');
    glass.addColorStop(.64,'rgba(12,44,66,.22)');
    glass.addColorStop(1,'rgba(8,20,35,.30)');
    const shells=mesh.shells.map(shell=>{
      const ring=shell.ring.map(i=>points[i]);
      return {ring,z:ring.reduce((sum,p)=>sum+p.z,0)/ring.length};
    }).sort((a,b)=>a.z-b.z);
    for(const shell of shells){
      const [first,...rest]=shell.ring;
      ctx.beginPath();ctx.moveTo(first.x,first.y);
      for(const p of rest)ctx.lineTo(p.x,p.y);
      ctx.closePath();ctx.fillStyle=glass;ctx.fill();
    }

    // Рёбра объединяются по глубине и типу, чтобы не запускать сотни отдельных stroke.
    const kinds=['depth','outline','synapse'];
    const groups=Array.from({length:15},()=>[]);
    for(const edge of edges){
      const depth=Math.max(0,Math.min(4,Math.floor((0.5+edge.z*0.58)*5)));
      groups[depth*3+kinds.indexOf(edge.kind)].push(edge);
    }
    for(let i=0;i<groups.length;i++){
      if(!groups[i].length)continue;
      const depth=(Math.floor(i/3)+.5)/5,kind=kinds[i%3];
      const alpha=kind==='synapse'?0.22+depth*.46:kind==='outline'?.13+depth*.51:.08+depth*.22;
      ctx.strokeStyle='rgba(104,238,248,'+alpha+')';
      ctx.lineWidth=kind==='synapse'?0.85+depth*.35:kind==='outline'?0.8+depth*.43:0.65;
      ctx.beginPath();
      for(const edge of groups[i]){ctx.moveTo(edge.a.x,edge.a.y);ctx.lineTo(edge.b.x,edge.b.y)}
      ctx.stroke();
    }

    const cells=mesh.inner.map(i=>points[i]).sort((a,b)=>a.z-b.z);
    for(const p of cells){
      const depth=Math.max(0,Math.min(1,0.5+p.z*.6));
      const r=0.8+depth*1.05;
      ctx.fillStyle='rgba(113,246,255,'+(0.13+depth*.16)+')';
      ctx.beginPath();ctx.arc(p.x,p.y,r*2.7,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(202,255,255,'+(0.38+depth*.53)+')';
      ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();
    }

    // Тонкая голографическая оболочка подчёркивает объём, не перекрывая сам мозг.
    ctx.strokeStyle='rgba(104,225,244,.28)';ctx.lineWidth=0.8;
    ctx.beginPath();ctx.arc(center.x,center.y,diameter*.51,0,Math.PI*2);ctx.stroke();
    ctx.restore();
    const pulseEdges=edges.filter(edge=>edge.kind==='synapse'&&edge.z>-.36);
    this.projected={center,diameter,pulseEdges,mobile};
  }

  animate(ctx,now){
    const scene=this.projected;
    if(!scene||!scene.pulseEdges.length)return;
    const {center,diameter,pulseEdges,mobile}=scene;
    const t=now/1000;
    const count=mobile?5:8;
    ctx.save();
    for(let i=0;i<count;i++){
      const cycle=t*.42+i*0.173;
      const phase=cycle%1;
      const edge=pulseEdges[(Math.floor(cycle)*7+i*13)%pulseEdges.length];
      const x=edge.a.x+(edge.b.x-edge.a.x)*phase;
      const y=edge.a.y+(edge.b.y-edge.a.y)*phase;
      const alpha=Math.sin(phase*Math.PI);
      ctx.fillStyle='rgba(77,238,249,'+(alpha*.24)+')';
      ctx.beginPath();ctx.arc(x,y,4.8,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(220,255,255,'+(alpha*.9)+')';
      ctx.beginPath();ctx.arc(x,y,1.65,0,Math.PI*2);ctx.fill();
    }
    // Медленное дыхание светящегося ядра и сканирующий контур.
    const breath=0.5+0.5*Math.sin(t*1.05);
    ctx.strokeStyle='rgba(93,240,253,'+(0.12+breath*.18)+')';
    ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(center.x,center.y,diameter*.51,diameter*(0.22+breath*.10),t*.17,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='rgba(115,250,255,'+(0.14+breath*.19)+')';
    ctx.beginPath();ctx.arc(center.x,center.y,4+breath*3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(219,255,255,'+(0.58+breath*.3)+')';
    ctx.beginPath();ctx.arc(center.x,center.y,2.3,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
}
