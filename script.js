(function(){
var canvas=document.getElementById('c');
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
renderer.shadowMap.enabled=true;
var scene=new THREE.Scene();
var camera=new THREE.PerspectiveCamera(45,1,0.1,200);
var startPos=new THREE.Vector3(8,6,10);
camera.position.copy(startPos);

var controls=new THREE.OrbitControls(camera,canvas);
controls.enableDamping=true;
controls.dampingFactor=0.08;
controls.minDistance=4;
controls.maxDistance=28;
controls.maxPolarAngle=Math.PI/2-0.03;
controls.target.set(0,1.2,-.8);
controls.autoRotate=true;
controls.autoRotateSpeed=1.2;

scene.add(new THREE.HemisphereLight(0xffffff,0x88aa77,0.7));
var sun=new THREE.DirectionalLight(0xffffff,0.8);
sun.position.set(8,14,6);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
var s=sun.shadow.camera;s.left=-10;s.right=10;s.top=10;s.bottom=-10;
scene.add(sun);

function mat(c){return new THREE.MeshStandardMaterial({color:c,roughness:.85});}
var curPart=null;
function box(w,h,d,c,x,y,z){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));
  if(curPart)m.userData.part=curPart;
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
}

// Alas / tanah
var base=new THREE.Mesh(new THREE.CylinderGeometry(9,9,0.4,64),mat(0x6fae5a));
base.position.y=-0.2;base.receiveShadow=true;scene.add(base);

// Dinding
var W=4,H=2.4,D=3.2;
var t=.15,wc=0xf2e3c6;
var E=1.6,L=D+E,zc=-E/2; // E = tambahan panjang ke belakang
box(W,.1,L,0xb98b5e,0,.05,zc); // lantai
box(1.6,H,t,wc,-1.2,H/2,D/2-t/2); // dinding depan kiri
box(1.6,H,t,wc,1.2,H/2,D/2-t/2); // dinding depan kanan
box(.8,H-1.5,t,wc,0,1.5+(H-1.5)/2,D/2-t/2); // di atas pintu
box(W,H,t,wc,0,H/2,zc-L/2+t/2); // dinding belakang
box(t,H,L-2*t,wc,W/2-t/2,H/2,zc); // dinding kanan
box(t,H,L-2*t,wc,-W/2+t/2,H/2,zc); // dinding kiri

// Komponen elektronik di dalam rumah
function cyl(r,h,c,x,y,z,rz){
  var m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,24),mat(c));
  if(curPart)m.userData.part=curPart;
  m.position.set(x,y,z);if(rz)m.rotation.z=rz;m.castShadow=true;scene.add(m);return m;
}
function wire(pts,c,r){
  var cv=new THREE.CatmullRomCurve3(pts.map(function(p){return new THREE.Vector3(p[0],p[1],p[2]);}));
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(cv,40,r||.014,6,false),mat(c)));
}
var ay=.1;
// Arduino Uno (pojok belakang)
curPart='arduino';
box(1.0,.04,1.3,0x00878f,-1.1,ay+.02,-2.1);
box(.28,.14,.3,0xb0b0b0,-.8,ay+.11,-2.85); // port USB
box(.24,.16,.28,0x1a1a1a,-1.45,ay+.12,-2.85); // jack DC
box(.1,.05,.5,0x111111,-1.1,ay+.065,-2.0); // chip
box(.04,.06,.9,0x111111,-.68,ay+.07,-2.0); // header pin
box(.04,.06,.9,0x111111,-1.52,ay+.07,-2.0);
// Relay (memanjang ke arah samping)
curPart='relay';
box(1.0,.04,.45,0x1f4fb0,.44,ay+.02,-.55);
box(.4,.22,.3,0x2a6bd6,.4,ay+.15,-.55); // kubus relay
box(.24,.16,.38,0x3b6fd8,.82,ay+.12,-.55); // terminal sekrup
box(.2,.08,.3,0x111111,.07,ay+.08,-.55); // pin
// Jack DC (barrel + terminal hijau)
curPart='dcjack';
box(.24,.22,.3,0x1a1a1a,.49,ay+.11,-2.0);
box(.24,.2,.22,0x2e9b4a,.49,ay+.1,-1.72);
// Buzzer module
curPart='buzzer';
box(.85,.04,.33,0x1a3a9a,-1.17,ay+.02,.05);
cyl(.16,.18,0x111111,-1.42,ay+.13,.05);
cyl(.04,.01,0x555555,-1.42,ay+.225,.05);
box(.3,.1,.1,0x222222,-.85,ay+.09,.05); // pin
// Solenoid (menempel di tembok dalam, sisi gagang pintu)
curPart='solenoid';
cyl(.11,.5,0x555555,-.75,.9,1.34,Math.PI/2); // badan
cyl(.125,.3,0xb87333,-.75,.9,1.34,Math.PI/2); // kumparan
var plunger=cyl(.035,.6,0xcccccc,-.4,.9,1.34,Math.PI/2); // plunger penahan pintu
// RFID scanner (menempel di tembok, tepat di atas solenoid)
curPart='rfid';
box(.4,.55,.04,0x1a6e3a,-.75,1.4,1.43);
box(.3,.3,.03,0xf2f2f2,-.75,1.43,1.395); // area scan
box(.3,.04,.04,0x111111,-.75,1.16,1.395); // pin
curPart=null;
// Kabel hitam keluar lewat tembok belakang
wire([[.49,.2,-2.15],[.49,.2,-3.3],[.6,.03,-3.7],[1.8,.03,-3.8]],0x111111,.03); // dari jack DC
wire([[-1.45,.2,-2.95],[-1.45,.2,-3.3],[-1.6,.03,-3.7],[-2.8,.03,-3.8]],0x111111,.03); // dari Arduino

// Atap pelana
var sh=new THREE.Shape();
sh.moveTo(-W/2-.3,0);sh.lineTo(W/2+.3,0);sh.lineTo(0,1.7);sh.closePath();
var rg=new THREE.ExtrudeGeometry(sh,{depth:L+.6,bevelEnabled:false});
rg.translate(0,0,-(L+.6)/2);
var roofG=new THREE.Group();
roofG.position.set(0,H,zc);scene.add(roofG);
var roof=new THREE.Mesh(rg,mat(0xb5523b));
roof.castShadow=true;roofG.add(roof);

// Cerobong (ikut atap)
var ch=box(.5,1.3,.5,0x8a5a44,1.1,1.1,-.2);
scene.remove(ch);roofG.add(ch);

// Pintu (engsel di kanan, gagang di kiri, membuka ke dalam)
var doorG=new THREE.Group();
doorG.position.set(.4,0,D/2-.08);
scene.add(doorG);
var dp=box(.8,1.5,.08,0x6b4226,-.4,.75,0);scene.remove(dp);doorG.add(dp);
[.06,-.06].forEach(function(dz){
  var k=new THREE.Mesh(new THREE.SphereGeometry(.05,16,16),mat(0xe0b84a));
  k.position.set(-.65,.75,dz);k.castShadow=true;doorG.add(k);
});
var lp=box(.14,.3,.05,0x888888,-.55,.9,-.065);scene.remove(lp);doorG.add(lp); // pelat pengait
cyl(.03,.22,0x888888,.4,.3,D/2); // engsel kanan
cyl(.03,.22,0x888888,.4,1.2,D/2);

// Jendela
function windowAt(x,y,z,ry){
  var g=new THREE.Group();
  var f=new THREE.Mesh(new THREE.BoxGeometry(.9,.8,.08),mat(0xffffff));
  var gl=new THREE.Mesh(new THREE.BoxGeometry(.75,.65,.1),new THREE.MeshStandardMaterial({color:0x8fd0ff,roughness:.1,metalness:.3}));
  g.add(f);g.add(gl);
  g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);
}
windowAt(-1.2,1.3,D/2+.02,0);
windowAt(1.2,1.3,D/2+.02,0);

// Jalan setapak
for(var i=0;i<4;i++){box(.9,.06,.6,0xc9c2b4,0,.03,D/2+.9+i*.8);}

// Pohon
function tree(x,z,sc){
  var t=new THREE.Mesh(new THREE.CylinderGeometry(.12*sc,.16*sc,.9*sc,10),mat(0x7a5233));
  t.position.set(x,.45*sc,z);t.castShadow=true;scene.add(t);
  var l=new THREE.Mesh(new THREE.ConeGeometry(.7*sc,1.8*sc,12),mat(0x2f7d3b));
  l.position.set(x,1.7*sc,z);l.castShadow=true;scene.add(l);
}
tree(-4,-1,1.2);tree(4.5,1.5,1);tree(-3.5,3.5,.8);tree(3.5,-3.5,1.1);

// Pagar
for(var a=-5;a<=5;a+=.8){
  box(.1,.7,.1,0xffffff,a,.35,6.2);
}
box(10.2,.08,.06,0xffffff,0,.55,6.2);
box(10.2,.08,.06,0xffffff,0,.25,6.2);

function resize(){
  var w=window.innerWidth,h=window.innerHeight;
  renderer.setSize(w,h,false);
  camera.aspect=w/h;camera.updateProjectionMatrix();
}
window.addEventListener('resize',resize);resize();

var rotBtn=document.getElementById('rot');
rotBtn.addEventListener('click',function(){
  controls.autoRotate=!controls.autoRotate;
  rotBtn.textContent='Putar otomatis: '+(controls.autoRotate?'ON':'OFF');
});
document.getElementById('reset').addEventListener('click',function(){
  camera.position.copy(startPos);controls.target.set(0,1.2,-.8);controls.update();
});
// Info komponen (klik untuk melihat penjelasan)
var INFO={
  arduino:['Arduino Uno','Papan mikrokontroler yang jadi "otak" sistem. Membaca kartu dari RFID, lalu mengatur relay dan buzzer.'],
  relay:['Modul Relay','Saklar elektronik. Arduino memakainya untuk menyalakan solenoid yang butuh daya lebih besar.'],
  dcjack:['Jack DC (adaptor)','Colokan daya untuk menyambungkan adaptor sebagai sumber listrik seluruh rangkaian.'],
  buzzer:['Buzzer','Pengeluar bunyi. Berbunyi sebagai tanda kartu diterima atau ditolak.'],
  solenoid:['Solenoid (kunci pintu)','Kumparan yang menarik batang logam (plunger) saat dialiri listrik. Plunger menahan pintu agar terkunci dan mundur untuk membukanya.'],
  rfid:['RFID Scanner','Pembaca kartu tanpa kontak. Membaca ID kartu yang ditempelkan, lalu mengirimnya ke Arduino.']
};
var raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2(),downPos=null;
var panel=document.getElementById('info'),pTitle=document.getElementById('infoTitle'),pText=document.getElementById('infoText');
function setSel(p){
  scene.children.forEach(function(o){
    if(o.userData&&o.userData.part)o.material.emissive.setHex(o.userData.part===p?0x2244aa:0x000000);
  });
  if(p){pTitle.textContent=INFO[p][0];pText.textContent=INFO[p][1];panel.style.display='block';}
  else panel.style.display='none';
}
canvas.addEventListener('pointerdown',function(e){downPos=[e.clientX,e.clientY];});
canvas.addEventListener('pointerup',function(e){
  if(!downPos||Math.hypot(e.clientX-downPos[0],e.clientY-downPos[1])>6)return;
  var r=canvas.getBoundingClientRect();
  mouse.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
  raycaster.setFromCamera(mouse,camera);
  var hits=raycaster.intersectObjects(scene.children,true);
  var h=hits.length?hits[0].object:null;
  setSel(h&&h.userData.part?h.userData.part:null);
});
document.getElementById('infoClose').addEventListener('click',function(){setSel(null);});

// Buka / tutup atap
var roofOpen=false,roofT=0,ROOF_LIFT=7,camTween=false,camGoal=new THREE.Vector3(3.5,7.5,6);
var roofBtn=document.getElementById('roofBtn');
roofBtn.addEventListener('click',function(){
  roofOpen=!roofOpen;
  roofBtn.textContent=roofOpen?'Tutup atap':'Buka atap';
  if(roofOpen){
    controls.autoRotate=false;rotBtn.textContent='Putar otomatis: OFF';
    camTween=true;
  }
});
// Simulasi kunci pintu RFID
var card=new THREE.Mesh(new THREE.BoxGeometry(.3,.2,.015),mat(0x2f6fe0));
var chip=new THREE.Mesh(new THREE.BoxGeometry(.06,.045,.02),mat(0xe0b84a));
chip.position.set(-.08,.03,0);card.add(chip);
card.position.set(-.75,1.43,.7);card.visible=false;scene.add(card);
// Gantungan kunci RFID (tag biru bentuk tetesan) untuk percobaan tidak valid
var fs=new THREE.Shape();
fs.moveTo(0,.2);
fs.bezierCurveTo(.07,.12,.13,.06,.13,-.03);
fs.bezierCurveTo(.13,-.1,.07,-.14,0,-.14);
fs.bezierCurveTo(-.07,-.14,-.13,-.1,-.13,-.03);
fs.bezierCurveTo(-.13,.06,-.07,.12,0,.2);
var fh=new THREE.Path();fh.absarc(0,.12,.025,0,Math.PI*2,true);fs.holes.push(fh);
var fg=new THREE.ExtrudeGeometry(fs,{depth:.02,bevelEnabled:false});
fg.translate(0,0,-.01);
var fobG=new THREE.Group();
fobG.add(new THREE.Mesh(fg,mat(0x2a5fd0)));
var ring=new THREE.Mesh(new THREE.TorusGeometry(.045,.008,8,24),new THREE.MeshStandardMaterial({color:0xc8c8c8,metalness:.6,roughness:.3}));
ring.position.set(0,.165,0);ring.rotation.y=Math.PI/2;fobG.add(ring);
fobG.rotation.z=.35;fobG.scale.setScalar(.85);
fobG.position.set(-.75,1.43,.7);fobG.visible=false;scene.add(fobG);
var tag=card;
var simValid=true,simOn=false,simStart=0,simStep=-1,actx=null,tgtTween=false,tgtGoal=new THREE.Vector3(-.2,1.1,1.0);
var simBtn=document.getElementById('simBtn'),simText=document.getElementById('simText'),cardBtn=document.getElementById('cardBtn');
var MSG=['1/6 Kartu ditempelkan ke RFID scanner.','2/6 RFID membaca ID kartu dan mengirimnya ke Arduino.','3/6 Arduino memeriksa ID kartu: valid.','4/6 Buzzer berbunyi dan relay mengaktifkan solenoid.','5/6 Plunger solenoid tertarik, kunci terbuka dan pintu terdorong ke dalam.','Pintu terbuka. Akses diterima.','6/6 Pintu menutup, solenoid mengunci kembali.'];
function glow(list,hex){
  scene.children.forEach(function(o){
    if(o.userData&&o.userData.part)o.material.emissive.setHex(list.indexOf(o.userData.part)>=0?hex:0x000000);
  });
}
function beep(freq,dur,delay){
  try{
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!actx)actx=new AC();
    var o=actx.createOscillator(),g=actx.createGain();
    o.type='square';o.frequency.value=freq;g.gain.value=.08;
    o.connect(g);g.connect(actx.destination);
    var s=actx.currentTime+delay;o.start(s);o.stop(s+dur);
  }catch(e){}
}
var MSG_BAD=['1/4 Tag RFID (gantungan kunci) ditempelkan ke RFID scanner.','2/4 RFID membaca ID kartu dan mengirimnya ke Arduino.','3/4 Arduino memeriksa ID tag: TIDAK VALID.','4/4 Buzzer berbunyi panjang. Relay tidak aktif, solenoid tetap mengunci, pintu tidak terbuka.','Akses ditolak. Pintu tetap terkunci.'];
var logEl=document.getElementById('logBody');
var logBox=document.getElementById('log'),logArrow=document.getElementById('logArrow');
document.getElementById('logHead').addEventListener('click',function(){
  var c=logBox.classList.toggle('collapsed');
  logArrow.textContent=c?'▲ Buka':'▼ Tutup';
});
function logLine(txt){
  var d=document.createElement('div');
  d.textContent='['+((performance.now()-simStart)/1000).toFixed(1)+'s] '+txt;
  logEl.appendChild(d);logEl.scrollTop=logEl.scrollHeight;
}
var LOGV=[['Kartu terdeteksi.'],['Membaca UID: A1 B2 C3 D4'],['Memeriksa UID... COCOK'],['Buzzer: bip bip','Relay: ON -> solenoid aktif'],['Solenoid: plunger ditarik, kunci terbuka'],['Pintu terbuka. Akses diterima.'],['Relay: OFF -> solenoid mengunci kembali']];
var LOGB=[['Tag terdeteksi.'],['Membaca UID: 9F 00 12 7C'],['Memeriksa UID... TIDAK COCOK'],['Buzzer: bunyi panjang','Relay: tetap OFF, pintu tetap terkunci'],['Akses ditolak.']];
function onStep(s){
  var M=simValid?MSG:MSG_BAD;
  if(s>=M.length)return;
  simText.textContent=M[s];
  (simValid?LOGV:LOGB)[s].forEach(logLine);
  var ok=0x118833,bad=0xaa2222;
  if(s===1)glow(['rfid'],ok);
  else if(s===2)glow(['arduino'],simValid?ok:bad);
  else if(s===3){
    if(simValid){glow(['buzzer','relay','solenoid'],ok);beep(1200,.15,0);beep(1200,.15,.28);}
    else{glow(['buzzer'],bad);beep(300,1,0);}
  }
  else if(s===4&&simValid)glow(['solenoid'],ok);
  else glow([],0);
}
function ease(a,b,t){var u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u);}
function startSim(){
  if(simOn)return;
  simOn=true;simStart=performance.now();simStep=-1;
  simBtn.disabled=true;cardBtn.disabled=true;simBtn.textContent='Simulasi berjalan...';
  simText.style.display='block';
  logEl.innerHTML='';logLine('Simulasi dimulai. Mode kartu: '+(simValid?'valid':'tidak valid'));
  setSel(null);
  roofOpen=true;roofBtn.textContent='Tutup atap';
  controls.autoRotate=false;rotBtn.textContent='Putar otomatis: OFF';
  camGoal.set(2.5,6,-3.5);camTween=true;
  tgtTween=true;
  tag=simValid?card:fobG;tag.position.set(-.75,1.43,.7);tag.visible=true;
}
function endSim(){
  simOn=false;card.visible=false;fobG.visible=false;glow([],0);
  doorG.rotation.y=0;plunger.position.x=-.4;
  simBtn.disabled=false;cardBtn.disabled=false;simBtn.textContent='▶ Mulai simulasi';
  simText.textContent='Simulasi selesai.';logLine('Selesai. Menunggu kartu...');
  setTimeout(function(){if(!simOn)simText.style.display='none';},2500);
}
function updateSim(){
  if(!simOn)return;
  var t=(performance.now()-simStart)/1000;
  tag.position.z=.7+ease(0,1.4,t)*(1.37-.7);
  var s;
  if(simValid){
    s=t<1.4?0:t<2.8?1:t<4.2?2:t<5.6?3:t<8?4:t<10?5:t<13.2?6:7;
  }else{
    s=t<1.4?0:t<2.8?1:t<4.2?2:t<6?3:t<8?4:5;
  }
  if(s!==simStep){simStep=s;onStep(s);}
  if(simValid){
    plunger.position.x=-.4-.3*(ease(4.4,5.2,t)-ease(11.8,12.4,t));
    doorG.rotation.y=-1.4*(ease(5.4,7.4,t)-ease(10,11.8,t));
    if(t>=13.2)endSim();
  }else{
    // pintu bergetar sedikit karena tetap terkunci
    var r=(t>4.2&&t<5.2)?(1-(t-4.2))*.03*Math.sin(t*50):0;
    doorG.rotation.y=-Math.abs(r);
    if(t>=8)endSim();
  }
}
simBtn.addEventListener('click',startSim);
cardBtn.addEventListener('click',function(){
  simValid=!simValid;
  cardBtn.textContent=simValid?'Kartu: Valid ✓':'Gantungan: Tidak valid ✗';
});

// Berhenti putar otomatis saat disentuh
canvas.addEventListener('pointerdown',function(){
  camTween=false;tgtTween=false;
  if(controls.autoRotate){controls.autoRotate=false;rotBtn.textContent='Putar otomatis: OFF';}
});

(function loop(){
  requestAnimationFrame(loop);
  roofT+=((roofOpen?1:0)-roofT)*0.08;
  if(Math.abs((roofOpen?1:0)-roofT)<0.001)roofT=roofOpen?1:0;
  var e=roofT*roofT*(3-2*roofT);
  roofG.position.y=H+e*ROOF_LIFT;
  roofG.rotation.y=e*Math.PI/6;
  if(camTween){camera.position.lerp(camGoal,.05);if(camera.position.distanceTo(camGoal)<.05)camTween=false;}
  if(tgtTween){controls.target.lerp(tgtGoal,.05);if(controls.target.distanceTo(tgtGoal)<.02)tgtTween=false;}
  updateSim();
  controls.update();
  renderer.render(scene,camera);
})();
})();