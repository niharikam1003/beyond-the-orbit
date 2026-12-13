import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

type SkyProps = {
  progress: RefObject<{ stars: number; galaxy: number; entered: number }>;
  pointer: RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
};

// A fixed seed keeps the sky stable when returning to the intro.
function makeSky() {
  let seed = 3720858;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const noise = new Uint8Array(256 * 256);
  for (let i = 0; i < noise.length; i++) noise[i] = random() * 256;
  const texture = new THREE.DataTexture(noise, 256, 256, THREE.RedFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  const count = 9200;
  const positions = new Float32Array(count * 3);
  const light = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const band = i < 5600;
    const longitude = random() * Math.PI * 2;
    const latitude = band ? (random() + random() + random() - 1.5) * .21 : Math.asin(random() * 2 - 1);
    const radius = (band ? 73 : 48 + 24 * random());
    const plane = radius * Math.cos(latitude);
    positions.set([plane * Math.sin(longitude), radius * Math.sin(latitude), -plane * Math.cos(longitude)], i * 3);
    light.set([Math.pow(random(), 5) * (band ? .54 : 1), random()], i * 2);
  }
  return { texture, positions, light };
}

const nebula = `
  uniform sampler2D grain;
  uniform float strength;
  varying vec3 direction;
  float cloud(vec2 p) {
    float v = 0.;
    float a = .53;
    for (int i=0; i<6; ++i) {
      v += a * texture2D(grain, p / 256.).r;
      p = mat2(1.66,1.23,-1.23,1.66) * p + vec2(17.,31.);
      a *= .49;
    }
    return v;
  }
  void main(){
    vec3 r = normalize(direction);
    float a = atan(r.x,-r.z);
    vec2 p = vec2(a, r.y) * vec2(8.,13.);
    float warp = cloud(p + 40.) - .5;
    float filaments = cloud(p * 2.65 + 2.4 * warp);
    float y = r.y + .085 * warp + .014 * sin(8.*a);
    float bulge = exp(-pow(abs(a-.21)*2.8,2.));
    float disc = exp(-abs(y) * (14.-6.*bulge));
    float dust = smoothstep(.25,.76,filaments+.25*warp) * exp(-abs(y+.013)*31.);
    float silver = disc * (.32+.68*bulge) * (.34+filaments) * (1.-.94*dust);
    float halo = exp(-abs(y)*5.) * pow(max(0.,filaments + .46*warp),2.);
    float specks = texture2D(grain, p*1.8).r;
    vec3 color = vec3(.014,.011,.034);
    vec3 gas = vec3(.24,.17,.39)*halo + vec3(.34,.31,.41)*silver*(.71+.5*specks);
    gas += vec3(.045,.024,.085) * smoothstep(.38,.84,warp+.5);
    gl_FragColor = vec4(color + strength * gas * (1.-smoothstep(1.25,3.1,abs(a))),1.);
  }`;

export function DeepSpace({ progress, pointer, reducedMotion }: SkyProps) {
  const sky = useMemo(makeSky, []);
  useEffect(() => () => sky.texture.dispose(), [sky]);
  const group = useRef<THREE.Group>(null);
  const stars = useRef<THREE.Points>(null);
  const clouds = useRef<THREE.ShaderMaterial>(null);
  const starlight = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({
    grain: { value: sky.texture }, strength: { value: 0 }, reveal: { value: 0 }, density: { value: 1 },
  }), [sky]);
  useFrame(({camera, gl}, delta) => {
    if (!group.current || !stars.current || !clouds.current || !starlight.current) return;
    const p = progress.current;
    const dt = Math.min(delta,.05);
    const gaze = pointer.current;
    group.current.position.copy(camera.position);
    const angle = reducedMotion ? 0 : gaze.x * .012;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, angle, 3, dt);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, .055 + (reducedMotion ? 0 : gaze.y*.008), 3, dt);
    stars.current.position.copy(camera.position).multiplyScalar(-.024);
    if (!reducedMotion) stars.current.rotation.y += dt * .00075;
    clouds.current.uniforms.strength.value = p.galaxy * (.56 + p.entered * .4);
    starlight.current.uniforms.reveal.value = p.stars;
    starlight.current.uniforms.density.value = gl.getPixelRatio();
  });
  return (
    <group ref={group} rotation={[.055,0,.37]}>
      <mesh renderOrder={-100} frustumCulled={false}>
        <sphereGeometry args={[85,32,18]} />
        <shaderMaterial ref={clouds} side={THREE.BackSide} depthWrite={false} uniforms={uniforms}
          vertexShader={`varying vec3 direction;
            void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
          fragmentShader={nebula} />
      </mesh>
      <points ref={stars} renderOrder={-99} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sky.positions,3]} />
          <bufferAttribute attach="attributes-light" args={[sky.light,2]} />
        </bufferGeometry>
        <shaderMaterial ref={starlight} transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={uniforms}
          vertexShader={`attribute vec2 light; uniform float density; varying vec2 tint;
            void main(){tint=light;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            gl_PointSize=density*(1.5+light.x*3.8);}`}
          fragmentShader={`varying vec2 tint; uniform float reveal;
            void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d);
              vec3 rgb=mix(vec3(.72,.63,1.),vec3(1.,.97,.93),tint.y);
              gl_FragColor=vec4(rgb,reveal*(.21+.76*tint.x)*(exp(-26.*r)+.12*exp(-7.*r)));}`} />
      </points>
    </group>
  );
}
