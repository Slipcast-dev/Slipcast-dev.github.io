'use strict';

// Извилины и внутренние аксоны строятся один раз в трёхмерных координатах.
// При повороте камеры обновляется проекция, а в обычном кадре движутся только импульсы.
class HolographicBrain {
  constructor() {
    this.desktop = this.makeMesh(9, 48);
    this.mobile = this.makeMesh(7, 32);
    this.projected = null;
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
      const shellRows = bands === 7 ? 8 : 12;
      const shellCols = bands === 7 ? 12 : 24;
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
      for (let i = 0; i < (bands === 7 ? 10 : 14); i++) {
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

  // Внешний контур строится из уже спроецированной оболочки.
  hull(points) {
    const sorted = points.slice().sort((a,b) => a.x-b.x || a.y-b.y);
    const cross = (a,b,c) => (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
    const chain = list => {
      const result = [];
      for (const p of list) {
        while (result.length>1 && cross(result[result.length-2],result[result.length-1],p)<=0) result.pop();
        result.push(p);
      }
      result.pop();
      return result;
    };
    return chain(sorted).concat(chain(sorted.reverse()));
  }

  paint(ctx,center,diameter,orientation,mobile) {
    const mesh = mobile ? this.mobile : this.desktop;
    const radius = diameter * .47;
    const {cy,sy,cp,sp} = orientation;
    const project = p => {
      const x = p.x*cy+p.z*sy, z0 = -p.x*sy+p.z*cy;
      const y = p.y*cp-z0*sp, z = p.y*sp+z0*cp;
      const perspective = 3.8/(3.8-z);
      return {x:center.x+x*radius*perspective,y:center.y+y*radius*perspective,z,
        facing:p.ny*sp+(-p.nx*sy+p.nz*cy)*cp};
    };
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const halo = ctx.createRadialGradient(center.x,center.y,radius*.08,center.x,center.y,radius*1.65);
    halo.addColorStop(0,'rgba(40,204,231,.23)');
    halo.addColorStop(.54,'rgba(24,118,150,.14)');
    halo.addColorStop(1,'rgba(21,90,118,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(center.x-radius*1.65,center.y-radius*1.65,radius*3.3,radius*3.3);

    const groups = Array.from({length:5},()=>[]);
    const shells = mesh.hemispheres.map(hemisphere => {
      const shell = hemisphere.shell.map(project);
      for (const fold of hemisphere.folds) {
        const points = fold.map(project);
        for (let i=1;i<points.length;i++) {
          const a=points[i-1], b=points[i];
          const facing=(a.facing+b.facing)*.5;
          const group=facing<-.14?0:Math.min(4,1+Math.floor(Math.max(0,facing)*3.5));
          groups[group].push({a,b});
        }
      }
      return {hull:this.hull(shell),z:shell.reduce((sum,p)=>sum+p.z,0)/shell.length};
    }).sort((a,b)=>a.z-b.z);

    const glass = ctx.createRadialGradient(center.x-radius*.34,center.y-radius*.48,0,center.x,center.y,radius*1.23);
    glass.addColorStop(0,'rgba(52,191,216,.23)');
    glass.addColorStop(.55,'rgba(17,96,123,.29)');
    glass.addColorStop(1,'rgba(8,29,46,.55)');
    for (const {hull} of shells) {
      ctx.beginPath();ctx.moveTo(hull[0].x,hull[0].y);
      for (let i=1;i<hull.length;i++) ctx.lineTo(hull[i].x,hull[i].y);
      ctx.closePath();ctx.fillStyle=glass;ctx.fill();
      ctx.strokeStyle='rgba(104,231,246,.52)';ctx.lineWidth=.85;ctx.stroke();
    }

    const foldPath = edges => {
      ctx.beginPath();
      for (const {a,b} of edges) {ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);}
    };
    // Сквозь поверхность видны дальние извилины и внутренние аксоны.
    foldPath(groups[0]);ctx.strokeStyle='rgba(62,165,200,.13)';ctx.lineWidth=.65;ctx.stroke();
    const pulseEdges = mesh.axons.map(axon=>axon.map(project));
    ctx.beginPath();
    for (const [a,c,b] of pulseEdges) {ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(c.x,c.y,b.x,b.y);}
    ctx.strokeStyle='rgba(106,241,255,.35)';ctx.lineWidth=.72;ctx.stroke();
    const cells=mesh.cells.map(project).sort((a,b)=>a.z-b.z);
    for (const p of cells) {
      const depth=Math.max(0,Math.min(1,.5+p.z*.6)), r=.65+depth*.85;
      ctx.fillStyle='rgba(113,246,255,'+(.10+depth*.15)+')';
      ctx.beginPath();ctx.arc(p.x,p.y,r*2.5,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(202,255,255,'+(.45+depth*.47)+')';
      ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();
    }

    // Тёмное основание борозды и тонкий освещённый гребень создают рельеф.
    for (let i=1;i<groups.length;i++) {
      if (!groups[i].length) continue;
      const light=i/4;
      foldPath(groups[i]);
      ctx.strokeStyle='rgba(3,22,35,'+(.42+light*.30)+')';
      ctx.lineWidth=2.1+light*1.45;ctx.stroke();
      ctx.strokeStyle='rgba(42,151,183,'+(.20+light*.31)+')';
      ctx.lineWidth=1.3+light*.8;ctx.stroke();
      ctx.strokeStyle='rgba(131,239,250,'+(.30+light*.40)+')';
      ctx.lineWidth=.65+light*.45;ctx.stroke();
    }
    ctx.strokeStyle='rgba(104,225,244,.20)';ctx.lineWidth=.7;
    ctx.beginPath();ctx.arc(center.x,center.y,diameter*.51,0,Math.PI*2);ctx.stroke();
    ctx.restore();
    this.projected={center,diameter,pulseEdges,mobile};
  }

  animate(ctx,now) {
    const scene=this.projected;
    if (!scene||!scene.pulseEdges.length) return;
    const {center,diameter,pulseEdges,mobile}=scene;
    const t=now/1000, count=mobile?5:8;
    const position=(a,c,b,p)=>{
      const u=1-p;
      return {x:u*u*a.x+2*u*p*c.x+p*p*b.x,y:u*u*a.y+2*u*p*c.y+p*p*b.y};
    };
    ctx.save();ctx.lineCap='round';
    for (let i=0;i<count;i++) {
      const cycle=t*.52+i*.173, phase=cycle%1;
      const [a,c,b]=pulseEdges[(Math.floor(cycle)*7+i*13)%pulseEdges.length];
      const p=position(a,c,b,phase), tail=position(a,c,b,Math.max(0,phase-.17));
      const alpha=Math.sin(phase*Math.PI);
      ctx.strokeStyle='rgba(123,247,255,'+(alpha*.72)+')';ctx.lineWidth=1.15;
      ctx.beginPath();ctx.moveTo(tail.x,tail.y);ctx.lineTo(p.x,p.y);ctx.stroke();
      ctx.fillStyle='rgba(77,238,249,'+(alpha*.30)+')';
      ctx.beginPath();ctx.arc(p.x,p.y,4.3,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='rgba(225,255,255,'+(alpha*.95)+')';
      ctx.beginPath();ctx.arc(p.x,p.y,1.65,0,Math.PI*2);ctx.fill();
    }
    const breath=.5+.5*Math.sin(t*1.05);
    ctx.strokeStyle='rgba(93,240,253,'+(.08+breath*.12)+')';ctx.lineWidth=.8;
    ctx.beginPath();ctx.ellipse(center.x,center.y,diameter*.51,diameter*(.22+breath*.1),t*.17,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
}
