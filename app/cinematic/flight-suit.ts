import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Batch the armour, seals and hardware into one vertex-coloured mesh per moving part.
const carbon = 0x202334, joint = 0x10111c, pearl = 0xedf2ff, steel = 0x929eb9, alloy = 0x515973;
function part() {
  const pieces: THREE.BufferGeometry[] = [];
  function add(shape: THREE.BufferGeometry, color: number, x: number, y: number, z: number, roll = 0) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    g.rotateZ(roll).translate(x,y,z);
    const tint = new THREE.Color(color);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors,i);
    g.setAttribute("color", new THREE.BufferAttribute(colors,3));
    pieces.push(g);
  }
  function plate(color:number,x:number,y:number,z:number,w:number,h:number,d:number,r=.018,roll=0) {
    add(new RoundedBoxGeometry(w,h,d,1,r),color,x,y,z,roll);
  }
  function band(color:number,y:number,top:number,bottom:number,h:number,depth=1,x=0,z=0) {
    add(new THREE.CylinderGeometry(top,bottom,h,16).scale(1,1,depth),color,x,y,z);
  }
  function oval(color:number,x:number,y:number,z:number,w:number,h:number,d:number) {
    add(new THREE.SphereGeometry(1,20,14).scale(w,h,d),color,x,y,z);
  }
  return { plate, band, oval, finish:()=>mergeGeometries(pieces) };
}

function torso() {
  const {plate,band,oval,finish}=part();
  plate(carbon,0,.18,-.184,.436,.61,.205,.057);
  plate(steel,0,.2,-.289,.346,.43,.04);
  band(carbon,.15,.274,.18,.47,.67);
  oval(carbon,0,-.048,0,.225,.15,.155);
  for(let i=0;i<4;i++) band(i===3?steel:alloy,.025+i*.044,.193+i*.009,.19+i*.009,.031,.8);
  band(joint,-.017,.225,.223,.072,.78);
  plate(steel,0,-.018,.174,.117,.069,.026);
  plate(carbon,0,-.018,.191,.073,.041,.012);
  for(const s of [-1,1]){
    band(steel,.18,.056,.055,.45,1,s*.227,-.18);
    band(carbon,.32,.06,.06,.054,1,s*.227,-.18);
    plate(alloy,s*.176,-.039,.099,.084,.11,.124);
    plate(pearl,s*.131,.314,.122,.239,.153,.082,.031,s*.27);
    plate(steel,s*.176,.218,.104,.11,.124,.067,.022,-s*.32);
    plate(carbon,s*.131,.296,.172,.097,.019,.012,.004,s*.27);
    plate(pearl,s*.192,.385,.02,.135,.095,.196,.034,-s*.21);
  }
  plate(joint,0,.245,.178,.199,.171,.061,.024);
  plate(steel,0,.248,.206,.173,.135,.026);
  plate(joint,0,.259,.223,.144,.085,.018);
  for(let i=0;i<4;i++)plate(carbon,-.047+i*.031,.199,.222,.02,.013,.014,.003);
  band(steel,.414,.188,.204,.043,.93);
  band(joint,.454,.161,.166,.057);
  return finish();
}
function head(){
  const {plate,band,oval,finish}=part();
  oval(pearl,0,.194,0,.205,.225,.209);
  oval(alloy,0,.18,.047,.215,.198,.202);
  oval(joint,0,.192,.073,.212,.183,.199);
  band(steel,.025,.167,.15,.049,.97);
  plate(pearl,0,.038,.151,.2,.076,.102,.027);
  plate(joint,0,.046,.205,.124,.022,.013);
  for(const s of [-1,1]){
    oval(carbon,.205*s,.165,-.001,.039,.103,.099);
    oval(steel,.231*s,.165,-.001,.024,.077,.078);
    plate(carbon,s*.142,.078,.145,.054,.125,.042,.016,-s*.56);
    plate(steel,s*.094,.391,0,.033,.038,.119);
  }
  return finish();
}
function sleeve(s:number){
  const {plate,band,oval,finish}=part();
  oval(carbon,0,0,0,.112,.115,.119);
  oval(pearl,.012*s,.026,.003,.119,.097,.13);
  band(alloy,-.033,.12,.112,.031);
  band(carbon,-.146,.101,.077,.206);
  plate(steel,s*.061,-.128,.04,.08,.146,.089,.025);
  for(let i=0;i<4;i++)band(i===2?alloy:joint,-.236-i*.023,.083,.083,.02);
  return finish();
}
function gauntlet(s:number){
  const {plate,band,oval,finish}=part();
  band(carbon,-.125,.087,.064,.258);
  plate(pearl,0,-.122,.048,.145,.19,.081,.03);
  plate(alloy,0,-.107,.087,.078,.089,.019);
  band(steel,-.232,.084,.079,.039);
  band(joint,-.272,.067,.068,.045);
  plate(carbon,0,-.333,.018,.133,.132,.124,.034);
  plate(steel,0,-.324,.078,.108,.078,.02);
  oval(carbon,-s*.064,-.35,.057,.032,.063,.034);
  for(let i=0;i<4;i++)plate(i%2?carbon:alloy,-.045+i*.03,-.398,.043,.026,.075,.066,.012);
  return finish();
}
function thigh(){
  const {plate,band,finish}=part();
  band(carbon,-.18,.115,.095,.36,.99);
  plate(pearl,0,-.195,.067,.173,.253,.089,.038);
  plate(alloy,0,-.16,.115,.112,.048,.012);
  band(joint,-.335,.107,.105,.043);
  return finish();
}
function boot(){
  const {plate,band,oval,finish}=part();
  oval(joint,0,0,0,.11,.12,.11);
  plate(steel,0,.006,.084,.161,.146,.098,.039);
  plate(carbon,0,0,.136,.099,.073,.014);
  band(carbon,-.21,.106,.078,.298);
  plate(pearl,0,-.206,.061,.149,.217,.074,.029);
  for(let i=0;i<3;i++)band(i===0?steel:joint,-.34-i*.027,.094,.094,.024);
  plate(carbon,0,-.43,.043,.201,.158,.32,.045);
  plate(alloy,0,-.443,.152,.2,.087,.127,.031);
  plate(joint,0,-.509,.045,.212,.053,.343,.013);
  return finish();
}

export function makeSuit(){
  return { torso:torso(), head:head(), thigh:thigh(), boot:boot(),
    arms:[-1,1].map(s=>({sleeve:sleeve(s),glove:gauntlet(s)})) };
}

// View-space reflections keep the horizon moving as the explorer turns.
export const glass = {
  vertexShader: `
    varying vec3 ray;
    void main(){
      vec4 p = modelViewMatrix * vec4(position,1.);
      ray = reflect(normalize(p.xyz),normalize(normalMatrix * normal));
      gl_Position = projectionMatrix * p;
    }`,
  fragmentShader: `
    varying vec3 ray;
    void main(){
      vec3 r=normalize(ray);
      float h=r.y-.22*r.x+.08*sin(5.*r.x);
      float glow=exp(-abs(h)*5.);
      vec2 cell=floor(r.xy*58.);
      float stars=step(.974,fract(sin(dot(cell,vec2(17.13,93.71)))*4375.54));
      vec3 c=vec3(.004,.007,.021)+vec3(.19,.045,.49)*glow;
      c+=vec3(.64,.58,1.)*(stars*glow+.52*pow(1.-abs(r.z),5.));
      c+=vec3(.7,.83,1.)*smoothstep(.93,.995,dot(r,normalize(vec3(-.5,.6,.54))));
      c+=vec3(.35,.14,.75)*exp(-abs(h+.38)*65.);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
};
