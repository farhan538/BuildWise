import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.172.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.172.0/examples/jsm/controls/OrbitControls.js";

const canvas = document.getElementById("designCanvas");
if (canvas) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf1f5f9);
  scene.fog = new THREE.Fog(0xf1f5f9, 35, 85);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  camera.position.set(15, 13, 17);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 1.5, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa8b8, 2.1));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(10, 18, 12); sun.castShadow = true; scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshStandardMaterial({color:0xe8edf3, roughness:1}));
  ground.rotation.x = -Math.PI/2; ground.position.y = -0.16; ground.receiveShadow = true; scene.add(ground);
  const grid = new THREE.GridHelper(50, 50, 0xc2ccd8, 0xd7dee7); grid.position.y=-0.15; scene.add(grid);
  const model = new THREE.Group(); scene.add(model);
  let floorGroups = [], generated = false;

  function clearModel(){ while(model.children.length){const o=model.children.pop();o.traverse?.(x=>{x.geometry?.dispose?.(); if(Array.isArray(x.material))x.material.forEach(m=>m.dispose());else x.material?.dispose?.();});} floorGroups=[]; }
  function addBox(parent,w,h,d,x,y,z,material){
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
  }
  function createDesign(data){
    clearModel();
    const totalArea=Math.max(200,Math.min(50000,data.area));
    const width=Math.sqrt(totalArea*1.18)*0.3048;
    const depth=(totalArea/Math.sqrt(totalArea*1.18))*0.3048;
    const w=Math.max(5,width), d=Math.max(5,depth), wallH=2.75, slab=.16;
    const floors=Math.max(1,Math.min(5,data.floors));
    const roomCounts=[["Bedroom",data.bedrooms],["Bathroom",data.bathrooms],["Kitchen",data.kitchen],["Living / dining",data.living]];
    const roomTotal=roomCounts.reduce((s,r)=>s+r[1],0);
    const floorMat=new THREE.MeshStandardMaterial({color:0xe5eaf0,roughness:.85});
    const wallMat=new THREE.MeshStandardMaterial({color:0xf8fafc,roughness:.9});
    const accentMat=new THREE.MeshStandardMaterial({color:0x8bb8d8,roughness:.55});
    const glassMat=new THREE.MeshPhysicalMaterial({color:0x80b8d4,transparent:true,opacity:.42,roughness:.18,metalness:.12});
    const edgeMat=new THREE.LineBasicMaterial({color:0x607d94});
    for(let f=0;f<floors;f++){
      const group=new THREE.Group(); group.position.y=f*(wallH+slab); group.userData.floor=f+1; model.add(group); floorGroups.push(group);
      addBox(group,w,slab,d,0,slab/2,0,floorMat);
      const y=wallH/2+slab;
      addBox(group,w,.16,.16,0,y,-d/2,wallMat);
      addBox(group,w,.16,.16,0,y,d/2,wallMat);
      addBox(group,.16,.16,d,-w/2,y,0,wallMat);
      addBox(group,.16,.16,d,w/2,y,0,wallMat);
      // A simple room grid distributes the requested room types over the floor plate.
      const count=Math.max(1,Math.ceil(roomTotal/floors));
      const cols=Math.max(1,Math.ceil(Math.sqrt(count)));
      const rows=Math.max(1,Math.ceil(count/cols));
      const cellW=(w-.32)/cols, cellD=(d-.32)/rows;
      const assigned=[];
      roomCounts.forEach(([name,n])=>{for(let i=0;i<n;i++)assigned.push(name);});
      const roomsThisFloor=assigned.slice(f*count,(f+1)*count);
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
        const idx=r*cols+c; if(idx>=count)continue;
        const cx=-w/2+.16+cellW*(c+.5), cz=-d/2+.16+cellD*(r+.5);
        const name=roomsThisFloor[idx]||"Open space";
        const tile=new THREE.Mesh(new THREE.BoxGeometry(cellW-.08,.035,cellD-.08),new THREE.MeshStandardMaterial({color:name==="Bedroom"?0xdce9f5:name==="Bathroom"?0xd8eff0:name==="Kitchen"?0xf4e8d6:name==="Living / dining"?0xe7e2f4:0xe7edf2,roughness:.95}));
        tile.position.set(cx,slab+.02,cz); tile.receiveShadow=true; group.add(tile);
        if(c>0)addBox(group,.09,wallH,cellD,cx-cellW/2,y,cz,wallMat);
        if(r>0)addBox(group,cellW,.09,.09,cx,y,cz-cellD/2,wallMat);
        // A slim blue window strip on the outside-facing rooms.
        if(r===rows-1)addBox(group,Math.max(.5,cellW*.55),.85,.045,cx,slab+1.65,d/2-.03,glassMat);
      }
      const outline=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w,.04,d)),edgeMat);
      outline.position.y=slab+.03; group.add(outline);
      // floor marker block on front edge
      addBox(group,.65,.18,.28,-w/2+.55,slab+.09,d/2+.12,accentMat);
    }
    // roof slab shown only as a light outline to keep rooms visible
    const roof=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w,.08,d)),edgeMat);
    roof.position.y=floors*(wallH+slab)-slab/2; model.add(roof);
    const maxDim=Math.max(w,d,floors*(wallH+slab));
    camera.position.set(maxDim*1.05,maxDim*.9,maxDim*1.2);
    controls.target.set(0,floors*wallH*.38,0); controls.update();
    document.getElementById("designEmpty").classList.add("hidden");
    document.getElementById("designModelTitle").textContent=data.client+" — 3D concept";
    document.getElementById("designModelSubtitle").textContent=`${data.type} · ${totalArea.toLocaleString("en-IN")} sq.ft. · ${floors} floor${floors>1?"s":""}`;
    const totalRooms=roomTotal;
    document.getElementById("designSummary").innerHTML=[
      ["Built-up area",`${totalArea.toLocaleString("en-IN")} sq.ft.`],
      ["Floors",floors],
      ["Rooms",totalRooms],
      ["Footprint",`${(totalArea/floors).toFixed(0)} sq.ft. / floor`]
    ].map(([a,b])=>`<div class="design-summary"><span>${a}</span><b>${b}</b></div>`).join("");
    document.getElementById("designRoomList").innerHTML=roomCounts.filter(x=>x[1]>0).map(([name,n])=>`<div class="design-room-row"><span>${name} <small>· approx. ${(totalArea/(totalRooms||1)).toFixed(0)} sq.ft. each</small></span><b>${n}</b></div>`).join("")+`<div class="design-room-row design-room-total"><span>Total rooms requested</span><b>${totalRooms}</b></div>`;
    const floorSelect=document.getElementById("designFloorView");
    floorSelect.innerHTML='<option value="all">All floors</option>'+floorGroups.map((g,i)=>`<option value="${i}">Floor ${i+1}</option>`).join("");
    generated=true; resize();
  }
  function resize(){
    const box=canvas.parentElement.getBoundingClientRect();
    const width=Math.max(320,box.width),height=Math.max(360,box.height);
    renderer.setSize(width,height,false); camera.aspect=width/height; camera.updateProjectionMatrix();
  }
  document.getElementById("designForm").addEventListener("submit",e=>{
    e.preventDefault();
    const get=id=>Number(document.getElementById(id).value)||0;
    const data={client:document.getElementById("designClient").value.trim(),area:get("designArea"),floors:get("designFloors"),bedrooms:get("designBedrooms"),bathrooms:get("designBathrooms"),kitchen:get("designKitchen"),living:get("designLiving"),type:document.getElementById("designType").value};
    if(!data.client||data.area<200||data.floors<1){alert("Please enter a client name, area of at least 200 sq. ft. and at least one floor.");return;}
    createDesign(data);
  });
  document.getElementById("designFloorView").addEventListener("change",e=>{
    floorGroups.forEach((g,i)=>g.visible=e.target.value==="all"||Number(e.target.value)===i);
  });
  document.getElementById("designReset").addEventListener("click",()=>{
    const max=Math.max(10,...model.children.map(o=>o.position.y+5));
    camera.position.set(max*1.05,max*.9,max*1.2);controls.target.set(0,max*.25,0);controls.update();
  });
  window.addEventListener("resize",resize);
  const observer=new MutationObserver(()=>{if(document.getElementById("page-design").classList.contains("active"))resize();});
  observer.observe(document.getElementById("page-design"),{attributes:true,attributeFilter:["class"]});
  function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}
  resize();animate();
}
