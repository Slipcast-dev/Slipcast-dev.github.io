'use strict';

// Извилины и внутренние аксоны строятся один раз в трёхмерных координатах.
// При повороте камеры обновляется проекция, а в обычном кадре движутся только импульсы.
class HolographicBrain {
  constructor() {
    this.desktop = this.makeMesh(9, 48);
    this.mobile = this.makeMesh(7, 32);
    this.fast = this.makeMesh(5, 24);
    this.scene = null;
    this.center = {x:0,y:0};
    this.diameter = 0;
    this.mobileView = false;
  }

  makeMesh(bands, samples) {
    const hemispheres = [];
    const cells = [];
    const axons = [];
    for (const side of [-1, 1]) {
      const surface = (lat, lon) => {
        const width = Math.cos(lat);
        const lateral = Math.cos(lon);
        const depth = Math.sin(lon);
        const ripple = 1 + .027 * Math.sin(lon * 9 + lat * 13 + side) * Math.cos(lat * 5 - lon * 3);
        // Внутренняя стенка полушария почти плоская, наружная округлена.
        const x = .045 + .45 * (1 + lateral) * width * ripple + .12 * (1 - width);
        const y = .91 * Math.sin(lat) + .04 * depth * width - .035;
        const z = .76 * depth * width * ripple + .09 * Math.sin(lat);
        return {x: side * x, y, z, nx: side * lateral * width, ny: Math.sin(lat), nz: depth * width};
      };
      const shell = [];
      const shellRows = bands <= 5 ? 6 : bands === 7 ? 8 : 12;
      const shellCols = bands <= 7 ? 12 : 24;
      for (let row = 0; row <= shellRows; row++) {
        const lat = -Math.PI / 2 + Math.PI * row / shellRows;
        for (let col = 0; col < shellCols; col++) shell.push(surface(lat, col * Math.PI * 2 / shellCols));
      }
      const folds = [];
      for (let row = 0; row < bands; row++) {
        const base = -1.16 + 2.32 * row / (bands - 1);
        const phase = row * 1.7 + side * .72;
        const latitude = lon => {
          const wave = .13 * Math.sin(lon * 4 + phase) + .045 * Math.sin(lon * 9 - phase * .83);
          return base + wave * (.8 + .2 * Math.cos(base));
        };
        const fold = [];
        for (let col = 0; col <= samples; col++) {
          const lon = col * Math.PI * 2 / samples;
          fold.push(surface(latitude(lon), lon));
        }
        folds.push(fold);
        // Короткие ответвления образуют неоднородные борозды коры.
        for (let sector = 0; sector < 3; sector++) {
          const start = sector * Math.PI * 2 / 3 + phase * .37;
          const branch = [];
          for (let step = 0; step <= 5; step++) {
            const t = step / 5;
            const lon = start + t * .34 + .11 * Math.sin(t * Math.PI);
            const lat = latitude(lon) + (row % 2 ? -1 : 1) * .18 * Math.sin(t * Math.PI * .76);
            branch.push(surface(Math.max(-1.48, Math.min(1.48, lat)), lon));
          }
          folds.push(branch);
        }
      }
      hemispheres.push({shell, folds});

      const local = [];
      for (let i = 0; i < (bands <= 5 ? 8 : bands === 7 ? 10 : 14); i++) {
        const angle = i * 2.399963 + side * .8;
        const r = .14 + .075 * (i % 4);
        const cell = {x: side * (.46 + Math.cos(angle) * r), y: Math.sin(angle) * .63,
          z: .52 * Math.sin(i * 2.13 + side * .4)};
        cells.push(cell);
        if (i > 0) {
          const nearest = local.slice().sort((a,b) => this.distance(cell,a) - this.distance(cell,b));
          axons.push(this.axon(cell, nearest[0], angle));
          if (i > 2) axons.push(this.axon(cell, nearest[1], angle + 1.3));
        }
        local.push(cell);
      }
    }
    const half = cells.length / 2;
    for (let i = 0; i < 5; i++) axons.push(this.axon(cells[i], cells[half + i], i * 1.4));
    return {hemispheres, cells, axons};
  }

  distance(a,b) {
    return (a.x-b.x)**2 + (a.y-b.y)**2 + (a.z-b.z)**2;
  }

  axon(a,b,angle) {
    const bend = .12;
    return [a, {x:(a.x+b.x)/2 + Math.cos(angle)*bend, y:(a.y+b.y)/2 + Math.sin(angle)*bend,
      z:(a.z+b.z)/2 + Math.sin(angle*1.7)*bend}, b];
  }

  // Проекция нормализована к единичному радиусу. Перемещение и масштабирование
  // переиспользуют те же контуры, а вращение меняет только координаты.
  project(p, orientation, out) {
    const {cy,sy,cp,sp}=orientation;
    const x=p.x*cy+p.z*sy, z0=-p.x*sy+p.z*cy;
    const y=p.y*cp-z0*sp, z=p.y*sp+z0*cp;
    const perspective=3.8/(3.8-z);
    out.x=x*perspective;out.y=y*perspective;out.z=z;
    out.facing=p.nx===undefined?0:p.ny*sp+(-p.nx*sy+p.nz*cy)*cp;
    return out;
  }

  // Повторно сортируем массив ссылок на спроецированные точки, уже почти
  // упорядоченный при плавном вращении. Буфер контура также переиспользуется.
  hull(sorted, buffer) {
    sorted.sort((a,b)=>a.x-b.x || a.y-b.y);
    const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
    let length=0;
    for (const p of sorted) {
      while (length>1 && cross(buffer[length-2],buffer[length-1],p)<=0) length--;
      buffer[length++]=p;
    }
    const boundary=length;
    for (let i=sorted.length-2;i>=0;i--) {
      const p=sorted[i];
      while (length>boundary && cross(buffer[length-2],buffer[length-1],p)<=0) length--;
      buffer[length++]=p;
    }
    return length-1;
  }

  projectList(list, projected, orientation) {
    for (let i=0;i<list.length;i++) this.project(list[i],orientation,projected[i]);
  }

  prepare(mesh, orientation) {
    // Объекты проекций закреплены за вершинами и не выделяются заново на кадр.
    if (!mesh.cache) {
      const allocate=list=>list.map(()=>({x:0,y:0,z:0,facing:0}));
      mesh.cache={
        hemispheres:mesh.hemispheres.map(hemisphere=>{
          const shell=allocate(hemisphere.shell);
          return {shell, sorted:shell.slice(), hull:[], folds:hemisphere.folds.map(allocate),z:0,path:null};
        }),
        cells:allocate(mesh.cells), pulseEdges:mesh.axons.map(allocate),
        orientation:null, groups:null, axonPath:null,
      };
    }
    const cache=mesh.cache, previous=cache.orientation;
    const {cy,sy,cp,sp}=orientation;
    if (previous && cy===previous.cy && sy===previous.sy && cp===previous.cp && sp===previous.sp) return cache;
    cache.orientation={cy,sy,cp,sp};
    const groups=Array.from({length:5},()=>({path:new Path2D(),count:0}));
    for (let s=0;s<mesh.hemispheres.length;s++) {
      const hemisphere=mesh.hemispheres[s], target=cache.hemispheres[s];
      this.projectList(hemisphere.shell,target.shell,orientation);
      let depth=0;
      for (const p of target.shell) depth+=p.z;
      target.z=depth/target.shell.length;
      const length=this.hull(target.sorted,target.hull);
      const outline=new Path2D();
      outline.moveTo(target.hull[0].x,target.hull[0].y);
      for(let i=1;i<length;i++) outline.lineTo(target.hull[i].x,target.hull[i].y);
      outline.closePath();target.path=outline;
      for (let f=0;f<hemisphere.folds.length;f++) {
        const points=target.folds[f];
        this.projectList(hemisphere.folds[f],points,orientation);
        for(let i=1;i<points.length;i++) {
          const a=points[i-1],b=points[i],facing=(a.facing+b.facing)*.5;
          const group=groups[facing<-.14?0:Math.min(4,1+Math.floor(Math.max(0,facing)*3.5))];
          group.path.moveTo(a.x,a.y);group.path.lineTo(b.x,b.y);group.count++;
        }
      }
    }
    cache.groups=groups;
    const axons=new Path2D();
    for (let i=0;i<mesh.axons.length;i++) {
      const edge=cache.pulseEdges[i];
      this.projectList(mesh.axons[i],edge,orientation);
      const [a,c,b]=edge;
      axons.moveTo(a.x,a.y);axons.quadraticCurveTo(c.x,c.y,b.x,b.y);
    }
    cache.axonPath=axons;
    this.projectList(mesh.cells,cache.cells,orientation);
    return cache;
  }

  paint(ctx,center,diameter,orientation,mobile,fast=false) {
    // Маленькая сетка нужна только во время активного вращения; при остановке
    // восстанавливаются все извилины и полноценная внутренняя сеть.
    const mesh=fast ? this.fast : mobile ? this.mobile : this.desktop;
    const scene=this.prepare(mesh,orientation);
    const radius=diameter*.47;
    this.scene=scene;this.center.x=center.x;this.center.y=center.y;
    this.diameter=diameter;this.mobileView=mobile;
    ctx.save();
    ctx.translate(center.x,center.y);ctx.scale(radius,radius);
    ctx.lineCap='round';ctx.lineJoin='round';
    const halo=ctx.createRadialGradient(0,0,.08,0,0,1.65);
    halo.addColorStop(0,'rgba(40,204,231,.23)');
    halo.addColorStop(.54,'rgba(24,118,150,.14)');
    halo.addColorStop(1,'rgba(21,90,118,0)');
    ctx.fillStyle=halo;ctx.fillRect(-1.65,-1.65,3.3,3.3);

    const glass=ctx.createRadialGradient(-.34,-.48,0,0,0,1.23);
    glass.addColorStop(0,'rgba(52,191,216,.23)');
    glass.addColorStop(.55,'rgba(17,96,123,.29)');
    glass.addColorStop(1,'rgba(8,29,46,.55)');
    const [left,right]=scene.hemispheres;
    const back=left.z<right.z?left:right,front=back===left?right:left;
    ctx.fillStyle=glass;ctx.strokeStyle='rgba(104,231,246,.52)';ctx.lineWidth=.85/radius;
    ctx.fill(back.path);ctx.stroke(back.path);ctx.fill(front.path);ctx.stroke(front.path);

    const groups=scene.groups;
    ctx.strokeStyle='rgba(62,165,200,.13)';ctx.lineWidth=.65/radius;ctx.stroke(groups[0].path);
    ctx.strokeStyle='rgba(106,241,255,.35)';ctx.lineWidth=.72/radius;ctx.stroke(scene.axonPath);
    // Внутренние точки объединены по глубине в четыре батча, чтобы уменьшить
    // число заливок и смен состояния Canvas с десятков до восьми.
    for(let bucket=0;bucket<4;bucket++) {
      const depth=(bucket+.5)/4,r=(.65+depth*.85)/radius;
      for(let glow=1;glow>=0;glow--) {
        const size=glow?r*2.5:r;
        ctx.beginPath();
        for (const p of scene.cells) {
          const band=Math.max(0,Math.min(3,Math.floor((.5+p.z*.6)*4)));
          if (band!==bucket) continue;
          ctx.moveTo(p.x+size,p.y);ctx.arc(p.x,p.y,size,0,Math.PI*2);
        }
        ctx.fillStyle=glow?'rgba(113,246,255,'+(.10+depth*.15)+')':'rgba(202,255,255,'+(.45+depth*.47)+')';
        ctx.fill();
      }
    }
    // Контуры извилин используются для всех проходов освещения, без повторного
    // построения линий. Толщина сохраняется в экранных пикселях при масштабе.
    for(let i=1;i<groups.length;i++) {
      const {path,count}=groups[i];if(!count)continue;
      const light=i/4;
      ctx.strokeStyle='rgba(3,22,35,'+(.42+light*.30)+')';ctx.lineWidth=(2.1+light*1.45)/radius;ctx.stroke(path);
      if(!fast) {
        ctx.strokeStyle='rgba(42,151,183,'+(.20+light*.31)+')';ctx.lineWidth=(1.3+light*.8)/radius;ctx.stroke(path);
      }
      ctx.strokeStyle='rgba(131,239,250,'+(.30+light*.40)+')';ctx.lineWidth=(.65+light*.45)/radius;ctx.stroke(path);
    }
    ctx.strokeStyle='rgba(104,225,244,.20)';ctx.lineWidth=.7/radius;
    ctx.beginPath();ctx.arc(0,0,.51/.47,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }

  animate(ctx,now) {
    if (!this.scene) return;
    const {pulseEdges}=this.scene,{x:cx,y:cy}=this.center,diameter=this.diameter;
    const radius=diameter*.47,t=now/1000,count=this.mobileView?5:8;
    ctx.save();ctx.lineCap='round';
    for(let i=0;i<count;i++) {
      const cycle=t*.52+i*.173,phase=cycle%1;
      const [a,c,b]=pulseEdges[(Math.floor(cycle)*7+i*13)%pulseEdges.length];
      const u=1-phase,tail=Math.max(0,phase-.17),v=1-tail;
      const x=cx+radius*(u*u*a.x+2*u*phase*c.x+phase*phase*b.x);
      const y=cy+radius*(u*u*a.y+2*u*phase*c.y+phase*phase*b.y);
      const tx=cx+radius*(v*v*a.x+2*v*tail*c.x+tail*tail*b.x);
      const ty=cy+radius*(v*v*a.y+2*v*tail*c.y+tail*tail*b.y);
      const alpha=Math.sin(phase*Math.PI);
      ctx.strokeStyle='rgba(123,247,255,'+(alpha*.72)+')';ctx.lineWidth=1.15;
      ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(x,y);ctx.stroke();
      ctx.fillStyle='rgba(77,238,249,'+(alpha*.30)+')';
      ctx.beginPath();ctx.arc(x,y,4.3,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(225,255,255,'+(alpha*.95)+')';
      ctx.beginPath();ctx.arc(x,y,1.65,0,Math.PI*2);ctx.fill();
    }
    const breath=.5+.5*Math.sin(t*1.05);
    ctx.strokeStyle='rgba(93,240,253,'+(.08+breath*.12)+')';ctx.lineWidth=.8;
    ctx.beginPath();ctx.ellipse(cx,cy,diameter*.51,diameter*(.22+breath*.1),t*.17,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
}
