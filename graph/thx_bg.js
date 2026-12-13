/* 웨비나 맺음 1·3단계의 개념도. 가운데 ASTRA와 오른쪽 자막 영역은 비워 둔다. */
(function(){
  'use strict';
  const W = 1600, H = 900, X = 335, Y = 392, TAU = Math.PI*2;
  const font = '"Inter","Noto Sans KR","Malgun Gothic",sans-serif';
  const smooth = t => (t = Math.max(0,Math.min(1,t)), t*t*(3-2*t));
  function label(g, text, x, y, size, color, weight=700) {
    g.font = weight+' '+size+'px '+font;
    g.fillStyle = color;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text,x,y);
  }
  function stroke(g, path, color, width=1) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke(path);
  }
  function circle(x,y,r) {
    const p = new Path2D();
    p.arc(x,y,r,0,TAU);
    return p;
  }
  function halo(g,x,y,r,color) {
    const light = g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color);
    light.addColorStop(1,color.slice(0,7)+'00');
    g.fillStyle = light;
    g.fillRect(x-r,y-r,r*2,r*2);
  }
  function backdrop(g, asset) {
    g.fillStyle='#071423';
    g.fillRect(0,0,W,H);
    halo(g,330,370,650,asset?'#38445eff':'#123f5fff');
    halo(g,820,550,430,'#1a466799');
    halo(g,1440,130,510,'#24456055');
    // 등고선은 장면 진입 시 한 번만 그린다.
    for(let i=0;i<42;i++) {
      const p=new Path2D();
      p.moveTo(-30,660+i*10);
      p.bezierCurveTo(430,960+i*9,520,360+i*20,905,620+i*8);
      p.bezierCurveTo(1260,870+i*9,1450,500+i*14,1660,610+i*8);
      stroke(g,p,i%6 ? '#82bdd512':'#82bdd524');
    }
  }
  function outcome(g,title,color,icon) {
    g.save();
    g.translate(X,776);
    stroke(g,new Path2D('M-254 0H-184 M184 0H254'),color+'66',1.5);
    g.translate(-143,0);
    stroke(g,new Path2D(icon),color,2.8);
    label(g,title,166,1,26,'#f2f8ff');
    g.restore();
  }

  // 왼쪽 위부터 자료 조회, 계산, 도면, 보고서. 업무명은 신호와 관계없이 같은 자리에 둔다.
  const tasks = [
    [-1,-1,'자료 조회','M-18 -12C-18 -23 15 -23 15 -12C15 -2 -18 -2 -18 -12V11C-18 17 -7 19 1 18 M15 -12V-4 M-18 0Q-12 6 -4 6 M16 8A8 8 0 1 1 0 8A8 8 0 1 1 16 8 M14 14L22 22'],
    [1,-1,'계산','M-20 -10H-4 M-12 -18V-2 M5 -10H20 M-18 5L-6 17 M-6 5L-18 17 M5 8H20 M5 15H20'],
    [-1,1,'도면','M-21 -13L-7 -19L7 -13L21 -19V13L7 19L-7 13L-21 19Z M-7 -19V13 M7 -13V19 M-16 5L-2 -7L10 5L16 0'],
    [1,1,'보고서','M-15 -21H5L16 -10V21H-15Z M5 -21V-10H16 M-8 -4H0 M-8 4H9 M-8 12H7']
  ].map(([sx,sy,name,d])=>({dx:sx*193,dy:sy*173,name,icon:new Path2D(d)}));

  function agents(g,t) {
    label(g,'목표 입력',X,115,32,'#b2ecff',800);
    stroke(g,new Path2D('M335 159V259L326 249M335 259L344 249'),'#78dfff99',2);
    const phase=(t%6)/6;
    const input=smooth(phase/.12);
    halo(g,X,159+100*input,14,'#78dfff88');
    g.fillStyle='#c4f6ff';
    g.fill(circle(X,159+100*input,3.5));
    const returning=phase>.5;
    const u=smooth(returning ? (1-phase)*2.6 : (phase-.12)*2.7);
    const color=returning?'#72ebbe':'#78dfff';
    g.save();
    g.translate(X,Y);
    for (const task of tasks) {
      const {dx,dy,name,icon}=task;
      g.save();
      g.rotate(Math.atan2(dy,dx));
      stroke(g,new Path2D('M106 0H209'),'#7299b5aa',2);
      const x=106+u*102;
      const trail=g.createLinearGradient(x+(returning?39:-39),0,x,0);
      trail.addColorStop(0,color+'00');
      trail.addColorStop(1,color);
      g.fillStyle=trail;
      g.fillRect(x-(returning?0:39),-1.5,39,3);
      halo(g,x,0,15,color+'88');
      g.fillStyle='#efffff';
      g.fill(circle(x,0,3.6));
      g.restore();

      g.save();
      g.translate(dx,dy);
      const lit=smooth((u-.62)/.38);
      g.save();
      g.globalAlpha=.32+.68*lit;
      halo(g,0,0,84,color+'42');
      g.restore();
      g.fillStyle='#0a2135';
      g.fill(circle(0,0,49));
      stroke(g,circle(0,0,49),'#5687a6',1.5);
      g.save();
      g.globalAlpha=lit;
      stroke(g,circle(0,0,49),color,2.7);
      g.restore();
      stroke(g,icon,'#d5f5ff',2.7);
      label(g,name,0,80,24,'#eaf6ff');
      g.restore();
    }
    // 회전하는 광섬유 형태의 중심부
    halo(g,0,0,156,'#137bcfa6');
    for(let i=0;i<22;i++) {
      const angle=i*TAU/22;
      const p=new Path2D();
      p.ellipse(0,0,83+15*Math.cos(3*angle+t*.68),64+7*Math.sin(angle*2+t),angle,0,TAU);
      stroke(g,p,i%3?'#68dbff56':'#b7fcff99',1.4);
    }
    label(g,'AI',0,0,54,'#ffffff',800);
    label(g,'오케스트레이터',0,132,23,'#a8e5ff');
    g.restore();

    const handoff=smooth((phase-.78)/.16);
    stroke(g,new Path2D('M335 557V702L326 692M335 702L344 692'),'#6ab4ca80',2);
    halo(g,X,557+145*handoff,16,'#72ebbe88');
    g.fillStyle='#90ffcf';
    g.fill(circle(X,557+145*handoff,3.7));
    outcome(g,'평가 기술자의 검토 · 판단','#72ebbe','M-13 0L-4 9L14 -10');
  }

  // 문서는 위치를 바꾸지 않고 아래에서 위로 순서대로 강조한다.
  const layers=['사후조사','결정 기록','협의 의견','한글 평가서'];
  function archive(g,t) {
    const face=new Path2D('M-235 0L0 87V151L-235 64Z');
    const side=new Path2D('M0 87L235 0V64L0 151Z');
    const top=new Path2D('M-235 0L0 -87L235 0L0 87Z');
    for(let i=3;i>=0;i--) {
      const enter=smooth((t-.94*(3-i))/.85);
      g.save();
      g.translate(X,285+85*i+10*(1-enter));
      g.globalAlpha=.45+.55*enter;
      const grad=g.createLinearGradient(-235,0,235,0);
      grad.addColorStop(0,'#476279');
      grad.addColorStop(.5,'#26455e');
      grad.addColorStop(1,'#172c46');
      g.fillStyle=grad;
      g.fill(face);
      g.fill(side);
      g.fillStyle='#07182855';
      g.fill(side);
      g.fillStyle=i?'#51667b':'#456681';
      g.fill(top);
      stroke(g,top,'#90a8ba',1.8);
      g.save();
      g.globalAlpha=enter;
      stroke(g,top,'#ffd584',1.8);
      g.restore();
      stroke(g,face,'#bad7e54d');
      stroke(g,side,'#bad7e54d');
      g.save();
      g.transform(1,.37,0,1,-235,0);
      label(g,layers[i],117,33,25,'#ffffff');
      g.restore();
      g.save();
      g.transform(1,-.37,0,1,0,87);
      for(let k=0;k<6;k++){
        g.fillStyle='#a0c2d03d';
        g.fillRect(18,14+k*7,198,1.4);
      }
      g.fillStyle='#ffda92';
      g.fillRect(181,0,28,32*enter);
      g.restore();
      if(!i) {
        // 위에서 내려다본 조사 지점과 지형선
        g.save();
        g.clip(top);
        for(let j=0;j<16;j++) {
          const p=new Path2D();
          p.ellipse(-64,-15,32+j*13,10+j*5,-.12,0,TAU);
          stroke(g,p,'#a3d5e550',1.2);
        }
        stroke(g,new Path2D('M-215 70C-80 -6 -25 73 35 10S100 6 186 -41'),'#d5f2ffad',3);
        g.restore();
        const pulse=(t*.45)%1;
        halo(g,35,10,65,'#ffc86366');
        g.save();
        g.globalAlpha=1-pulse;
        const ring=new Path2D();
        ring.ellipse(35,10,18+49*pulse,7+18*pulse,0,0,TAU);
        stroke(g,ring,'#ffde99',2);
        g.restore();
        g.translate(35,10);
        g.fillStyle='#ffdb8d';
        g.fill(new Path2D('M0 0Q-22 -23 -22 -37A22 22 0 1 1 22 -37Q22 -23 0 0'));
        g.fillStyle='#253e54';
        g.fill(circle(0,-37,8));
      }
      g.restore();
    }
    label(g,'지식 자산',X,122,39,'#ffe0a1',800);
    outcome(g,'다음 평가의 근거','#ffda92','M-14 0H14M4 -10L14 0L4 10');
  }

  function create(box) {
    const cv=document.createElement('canvas');
    cv.className='thxv';
    cv.width=W;
    cv.height=H;
    cv.setAttribute('aria-hidden','true');
    const fr=box.querySelector('iframe');
    box.insertBefore(cv,fr ? fr.nextSibling : null);
    const g=cv.getContext('2d');
    g.lineJoin=g.lineCap='round';
    let mode=null, raf=0;
    return {
      show(m) {
        if(m===mode) return;
        cancelAnimationFrame(raf);
        mode=m;
        cv.classList.toggle('on',!!m);
        if(!m) return;
        const draw=m==='auto'?agents:archive;
        const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        backdrop(g,m==='asset');
        const cache=document.createElement('canvas');
        cache.width=690;
        cache.height=H;
        cache.getContext('2d').drawImage(cv,0,0);
        const start=performance.now();
        let last=-100;
        function frame(now) {
          if(!reduced) raf=requestAnimationFrame(frame);
          if(now-last<32) return;
          last=now;
          g.drawImage(cache,0,0);
          draw(g,reduced?4.5:(now-start)/1000);
        }
        frame(start);
      },
      get mode(){ return mode; }
    };
  }
  window.ThxBg={create};
})();
