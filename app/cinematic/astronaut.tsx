import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { makeSuit, glass } from "./flight-suit";
import { hostContext, landings, type HostContext, type HostState } from "./astronaut-controller";

export function Astronaut({ state, pointer, reducedMotion, flight, travel, grounded = false }: {
  state: HostState;
  pointer?: RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  flight?: RefObject<{ launch: number }>;
  travel?: RefObject<{ approach: number }>;
  grounded?: boolean;
}) {
  const suit = useMemo(makeSuit, []);
  const upper = useRef<(THREE.Group | null)[]>([]);
  const elbows = useRef<(THREE.Group | null)[]>([]);
  const knees = useRef<(THREE.Group | null)[]>([]);
  const body = useRef<THREE.Group>(null);
  const helmet = useRef<THREE.Group>(null);
  const chest = useRef<THREE.Mesh>(null);
  const animation = useRef<{ context: HostContext | null; elapsed: number }>({ context: null, elapsed: 0 });

  useFrame(({ clock }, delta) => {
    if (!body.current || !helmet.current || !chest.current) return;
    const context = hostContext(state);
    if (animation.current.context !== context) {
      animation.current = { context, elapsed: 0 };
    }
    animation.current.elapsed += context.phase === "welcoming" && (flight?.current.launch ?? 1) < .8 ? 0 : delta;
    const elapsed = animation.current.elapsed;
    const time = clock.elapsedTime;
    const motion = reducedMotion ? 0 : 1;
    const breath = Math.sin(time * 1.65) * motion;
    const launch = flight?.current.launch ?? (grounded ? 1 : 0);
    const jump = Math.sin(Math.PI * launch) * motion;
    const glide = launch * Math.sin(Math.PI * (travel?.current.approach ?? 0)) * motion;
    const gaze = pointer?.current;
    const landing = context.phase === "planet-landing" ? landings[context.planet] : undefined;
    const welcome = context.phase === "welcoming" ? context.visit : undefined;
    const duration = welcome === "first" ? 1.8 : 1.25;
    const gesture = Math.sin(Math.PI * Math.min(elapsed / duration, 1)) * motion;
    const wave = welcome === "first" ? Math.sin(elapsed * 9) * gesture : 0;
    const speech = state.phase === "speaking" ? THREE.MathUtils.clamp(state.playback.activity(), 0, 1) * motion : 0;
    const lift = (welcome === "first" ? 1.95 : welcome ? 1.1 : landing?.salute ?? 0) * gesture;
    const damp = (current: number, target: number) => reducedMotion ? target : THREE.MathUtils.damp(current, target, 9, delta);

    const touchdown = grounded ? gesture * 0.21 : 0;
    body.current.position.y = breath * 0.021 + (grounded ? -touchdown * 0.3 : 0);
    body.current.rotation.x = breath * 0.012 - jump * 0.36 - glide * 0.25 + touchdown;
    body.current.rotation.z = Math.sin(time * 0.55) * 0.025 * motion + glide * 0.12;
    const seated = 1 - THREE.MathUtils.smoothstep(launch, .03, .76);
    for (let i=0; i<2; i++) {
      const side = i ? 1 : -1;
      const hip = i ? rightHip.current : leftHip.current;
      const shin = knees.current[i], arm = upper.current[i], elbow = elbows.current[i];
      if (!hip || !shin || !arm || !elbow) continue;
      const kick = side * (jump * .26 + glide * Math.sin(time * 3) * .09);
      hip.rotation.x = -1.32 * seated - .08 - jump * .36 + kick - touchdown;
      shin.rotation.x = 1.28 * seated + .14 + jump * .65 - kick + touchdown * 1.6;
      const raise = i ? lift : 0;
      arm.rotation.z = damp(arm.rotation.z, side * (.12 + raise*.86 + jump*.57 + glide*.21 + speech*.16 + wave*.14*i));
      arm.rotation.x = damp(arm.rotation.x, -.48*seated - raise*.29 - jump*.55 - speech*.25);
      elbow.rotation.x = damp(elbow.rotation.x, -.24 - seated*.65 - raise*.39 - speech*(i ? .73 : .28) - breath*.035);
      elbow.rotation.z = damp(elbow.rotation.z, i ? raise*.32 + wave*.31 : 0);
    }
    chest.current.scale.y = 1 + breath * 0.018;
    helmet.current.rotation.y = damp(helmet.current.rotation.y, ((gaze?.x ?? 0) * 0.27 + Math.sin(time * 0.73) * 0.065) * motion + (landing?.turn ?? 0) * gesture);
    helmet.current.rotation.x = damp(helmet.current.rotation.x, ((gaze?.y ?? 0) * 0.15 + breath * 0.04) * motion + (landing?.nod ?? (welcome ? 0.18 : 0)) * gesture + speech * 0.085);
  });

  const leftHip = useRef<THREE.Group>(null);
  const rightHip = useRef<THREE.Group>(null);
  const metal = <meshStandardMaterial vertexColors metalness={.43} roughness={.32} />;
  return (
    <group ref={body}>
      <mesh ref={chest} geometry={suit.torso} castShadow receiveShadow>{metal}</mesh>
      <mesh position={[0,.26,.235]}>
        <boxGeometry args={[.108,.024,.009]} />
        <meshBasicMaterial color="#bb84ff" toneMapped={false} />
      </mesh>
      <group ref={helmet} position={[0,.46,.004]}>
        <mesh geometry={suit.head} castShadow>{metal}</mesh>
        <mesh position={[0,.199,.102]} scale={[.207,.152,.184]}>
          <sphereGeometry args={[1,32,20]} />
          <shaderMaterial {...glass} />
        </mesh>
      </group>
      {suit.arms.map(({sleeve,glove},i) => {
        const side = i ? 1 : -1;
        return <group key={side}>
          <group ref={node => { upper.current[i]=node; }} position={[side*.307,.324,0]}>
            <mesh geometry={sleeve} castShadow>{metal}</mesh>
            <mesh position={[0,-.058,0]}>
              <cylinderGeometry args={[.11,.11,.019,16]} />
              <meshBasicMaterial color="#9852ff" toneMapped={false} />
            </mesh>
            <group ref={node => { elbows.current[i]=node; }} position={[0,-.274,0]}>
              <mesh geometry={glove} castShadow>{metal}</mesh>
            </group>
          </group>
          <group ref={i ? rightHip : leftHip} position={[side*.115,-.101,0]} rotation={[0,-side*.08,side*.058]}>
            <mesh geometry={suit.thigh} castShadow>{metal}</mesh>
            <group ref={node => { knees.current[i]=node; }} position={[0,-.387,0]}>
              <mesh geometry={suit.boot} castShadow>{metal}</mesh>
            </group>
          </group>
        </group>;
      })}
    </group>
  );
}
