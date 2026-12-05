import * as THREE from 'three';
import { stations } from './stations.js';
import { STEP, block, buildStation, disc, graphic, material, paint, poseStation, range, textureEvents } from './exhibit-art.js';

const ASSEMBLY_TIME = 2.5;

function rail(scene) {
  const center = STEP * 3;
  for (const z of [3.82,4.45]) {
    block(scene,STEP*7.45,.093,.083,'#506f83',center,-.25,z);
    block(scene,STEP*7.45,.031,.098,'#deca9e',center,-.197,z);
  }
  const railCount = 145;
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.16,.08,1.1),material('#9a805f'),railCount);
  const pivot = new THREE.Object3D();
  for(let i=0;i<railCount;i++){
    pivot.position.set(-11+i*.85,-.33,4.13); pivot.updateMatrix(); mesh.setMatrixAt(i,pivot.matrix);
  }
  mesh.receiveShadow=true;
  scene.add(mesh);
  const trolley=new THREE.Group();
  trolley.position.set(4.1,-.15,4.14);scene.add(trolley);
  const carrier=block(trolley,1.78,.28,1.03,paint.vermilion,0,.235,0,.082);
  carrier.material=carrier.material.clone();
  block(trolley,1.42,.145,.81,paint.cream,0,.432,0,.074);
  block(trolley,.79,.27,.49,paint.honey,.17,.606,-.035,.06);
  for(const x of [-.58,.58])for(const z of [-.44,.44]){
    disc(trolley,.165,.092,paint.dark,x,.069,z,16).rotation.x=Math.PI/2;
    disc(trolley,.071,.079,paint.brass,x,.069,z*1.05,12).rotation.x=Math.PI/2;
  }
  for(const x of [-.9,.9])block(trolley,.102,.062,1.03,paint.dark,x,.211,0,.017);
  return { trolley, carrier };
}

function floorGraphic() {
  const texture = graphic(960,960,(g,w,h)=>{
    g.fillStyle='#dbe4e8'; g.fillRect(0,0,w,h);
    let seed=737;
    for(let i=0;i<21000;i++){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const x=seed%w;
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const y=seed%h;
      g.fillStyle=i%2?'#647f9620':'#ffffff3e';g.fillRect(x,y,2,1);
    }
    for(let i=0;i<=w;i+=48){
      g.strokeStyle=i%240===0?'#5f82a063':'#6c8ca43e';g.lineWidth=i%240===0?2:1;
      g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();
      g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke();
    }
    g.strokeStyle='#7394b1aa';g.lineWidth=2;
    for(const x of [240,720])for(const y of [240,720]){
      g.beginPath();g.arc(x,y,14,0,7);g.moveTo(x-22,y);g.lineTo(x+22,y);g.moveTo(x,y-22);g.lineTo(x,y+22);g.stroke();
    }
  });
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(22,16);
  return texture;
}

export function buildExhibition(canvas, context, getPosition, shouldMove, available) {
  const area = canvas.parentElement;
  const stage = area.closest('.stage');
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0x000000,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;

  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(34,1,.1,230);
  const floorMat=new THREE.MeshStandardMaterial({ color:'#c4d8e6',map:floorGraphic(),roughness:1 });
  const surface=new THREE.Mesh(new THREE.PlaneGeometry(260,170),floorMat);
  surface.rotation.x=-Math.PI/2; surface.position.set(STEP*3,-.398,0); surface.receiveShadow=true; scene.add(surface);
  const stationsArt=stations.map(buildStation);
  stationsArt.forEach((exhibit) => scene.add(exhibit.root));
  const { trolley, carrier }=rail(scene);

  scene.add(new THREE.HemisphereLight('#fbf4df','#718fbc',2.0));
  const key=new THREE.DirectionalLight('#fff0d4',2.55);
  key.castShadow=true; key.shadow.mapSize.set(1536,1536);
  key.shadow.camera.left=key.shadow.camera.bottom=-13;
  key.shadow.camera.right=key.shadow.camera.top=13;
  key.shadow.camera.near=1;key.shadow.camera.far=62;
  key.shadow.normalBias=.028;key.shadow.bias=-.00011;key.shadow.radius=3;
  const fill=new THREE.DirectionalLight('#a7c9ef',.63); fill.position.set(5,8,-12);
  scene.add(key,key.target,fill);

  const tones=stations.map(station=>new THREE.Color(station.paper));
  const carrierTones=stationsArt.map(({ theme }) => new THREE.Color(theme.parts[0]));
  const entryTime=stations.map(() => 0);
  let travel=getPosition();
  let active=-1;
  let wasMoving=false;
  let frame=0;
  let last=0;
  let spin=0;
  let pitch=0;
  let yaw=0;
  let drag;
  let enabled=true;

  function draw(now) {
    frame=0;
    if(!enabled || document.hidden) return;
    const dt=last?Math.min(.08,(now-last)/1000):.016;
    last=now;
    const motion=shouldMove();
    const requested=getPosition();
    travel=motion?travel+(requested-travel)*(1-Math.exp(-12*dt)):requested;
    if(Math.abs(requested-travel)<.0008)travel=requested;
    if(motion)spin+=dt;
    const baseIndex=Math.min(stations.length-2,Math.floor(travel));
    const between=travel-baseIndex;
    const rise=Math.sin(Math.PI*between);
    const focus=travel*STEP;
    const nearest=Math.round(travel);
    if (nearest !== active || (motion && !wasMoving)) {
      active=nearest;
      entryTime[nearest]=0;
    }
    wasMoving=motion;

    yaw+=((drag?.yaw ?? yaw)-yaw)*.24;
    const aspect=camera.aspect;
    const distance=Math.max(10.7,15.2/aspect);
    const scale=distance/11;
    const horizontal=5.47+yaw*5.4+(motion && !drag ? .17*Math.sin(spin*.58) : 0);
    camera.position.set(focus+horizontal*scale, (7.94+pitch*3.1)*scale+rise*.49, 12.4*scale);
    camera.lookAt(focus-.07,1.49+rise*.17,-.43);
    key.position.set(focus-4.9,12.2,7.1);
    key.target.position.set(focus,0,0);
    floorMat.color.copy(tones[baseIndex]).lerp(tones[baseIndex+1],between);
    trolley.position.x=focus+4.45;
    trolley.position.y=-.18+(motion?Math.sin(spin*3)*.013:0);
    carrier.material.color.copy(carrierTones[baseIndex]).lerp(carrierTones[baseIndex+1],between);

    stationsArt.forEach((model,index)=>{
      const distance=Math.abs(travel-index);
      model.root.visible=distance<1.55;
      if(!model.root.visible)return;
      if (motion && index === active) entryTime[index]=Math.min(ASSEMBLY_TIME,entryTime[index]+dt);
      poseStation(model,motion ? entryTime[index] : ASSEMBLY_TIME);
    });
    renderer.render(scene,camera);
    if (drag || (motion && (Math.abs(requested-travel)>.0008 || entryTime[active]<ASSEMBLY_TIME))) refresh();
  }

  function refresh() {
    if(!frame&&enabled&&!document.hidden)frame=requestAnimationFrame(draw);
  }

  function replay() {
    active = Math.round(getPosition());
    travel = active;
    entryTime[active] = 0;
    last = 0;
    refresh();
  }

  function resize() {
    const width=area.clientWidth, height=area.clientHeight;
    if(!width||!height)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1,1.45));
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    refresh();
  }

  canvas.setAttribute('aria-label','Live 3D exhibit. Drag or use arrow keys to change the view. Home resets the camera.');
  canvas.addEventListener('pointerdown',(event)=>{
    if(!event.isPrimary || event.button!==0)return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,yaw};
    canvas.setPointerCapture(event.pointerId);stage.dataset.grabbing='';refresh();
  });
  canvas.addEventListener('pointermove',(event)=>{
    if(drag?.id!==event.pointerId)return;
    drag.yaw=range(drag.yaw+(event.clientX-drag.x)*.004,-.66,.66);
    pitch=range(pitch+(event.clientY-drag.y)*.004,-.62,.62);
    drag.x=event.clientX;drag.y=event.clientY;refresh();
  },{passive:true});
  canvas.addEventListener('lostpointercapture',()=>{
    if(drag)yaw=drag.yaw;
    drag=null;stage.removeAttribute('data-grabbing');refresh();
  });
  canvas.addEventListener('keydown',(event)=>{
    if(event.key==='ArrowLeft')yaw=range(yaw-.13,-.66,.66);
    else if(event.key==='ArrowRight')yaw=range(yaw+.13,-.66,.66);
    else if(event.key==='ArrowUp')pitch=range(pitch+.13,-.62,.62);
    else if(event.key==='ArrowDown')pitch=range(pitch-.13,-.62,.62);
    else if(event.key==='Home')yaw=pitch=0;
    else return;
    event.preventDefault();refresh();
  });
  canvas.addEventListener('webglcontextlost',()=>{enabled=false;available(false);});
  canvas.addEventListener('webglcontextrestored',()=>{enabled=true;available(true);resize();});
  document.addEventListener('visibilitychange',()=>{last=0;refresh();});
  textureEvents.addEventListener('ready', refresh);
  new ResizeObserver(resize).observe(area);
  available(true);
  resize();
  return {refresh, replay};
}
