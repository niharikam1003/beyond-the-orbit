import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import * as THREE from "three";
import { hostContext, landings, type HostContext, type HostState } from "./astronaut-controller";

export function Astronaut({ state, pointer, reducedMotion, flight, travel, grounded = false }: {
  state: HostState;
  pointer?: RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  flight?: RefObject<{ launch: number }>;
  travel?: RefObject<{ approach: number }>;
  grounded?: boolean;
}) {
  const body = useRef<THREE.Group>(null);
  const helmet = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const oppositeArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const chest = useRef<THREE.Mesh>(null);
  const animation = useRef<{ context: HostContext | null; elapsed: number }>({ context: null, elapsed: 0 });

  useFrame(({ clock }, delta) => {
    if (!body.current || !helmet.current || !arm.current || !chest.current) return;
    const context = hostContext(state);
    if (animation.current.context !== context) {
      animation.current = { context, elapsed: 0 };
    }
    animation.current.elapsed += delta;
    const elapsed = animation.current.elapsed;
    const time = clock.elapsedTime;
    const motion = reducedMotion ? 0 : 1;
    const breath = Math.sin(time * 1.65) * motion;
    const launch = flight?.current.launch ?? (grounded ? 1 : 0);
    const jump = Math.sin(Math.PI * launch) * motion;
    const glide = launch * (travel?.current.approach ?? 0) * motion;
    const gaze = pointer?.current;
    const landing = context.phase === "planet-landing" ? landings[context.planet] : undefined;
    const welcome = context.phase === "welcoming" ? context.visit : undefined;
    const duration = welcome === "first" ? 1.8 : 1.25;
    const gesture = Math.sin(Math.PI * Math.min(elapsed / duration, 1)) * motion;
    const wave = welcome === "first" ? Math.sin(elapsed * 14) * gesture : 0;
    const speech = state.phase === "speaking" ? THREE.MathUtils.clamp(state.playback.activity(), 0, 1) * motion : 0;
    const lift = (welcome === "first" ? 1.95 : welcome ? 1.1 : landing?.salute ?? 0) * gesture;
    const damp = (current: number, target: number) => reducedMotion ? target : THREE.MathUtils.damp(current, target, 9, delta);

    const touchdown = grounded ? gesture * 0.21 : 0;
    body.current.position.y = breath * 0.021 + (grounded ? -touchdown * 0.3 : 0);
    body.current.rotation.x = breath * 0.012 - jump * 0.36 - glide * 0.25 + touchdown;
    body.current.rotation.z = Math.sin(time * 0.55) * 0.025 * motion + glide * 0.12;
    if (leftLeg.current && rightLeg.current) {
      const extension = launch * 0.97;
      const kick = jump * 0.55 + glide * Math.sin(time * 4) * 0.16;
      leftLeg.current.rotation.x = extension + kick - touchdown;
      rightLeg.current.rotation.x = extension - kick - touchdown;
    }
    if (oppositeArm.current) {
      oppositeArm.current.rotation.z = 0.2 - jump * 0.68 - glide * 0.38 - speech * 0.14;
      oppositeArm.current.rotation.x = -jump * 0.54 - glide * 0.34;
    }
    chest.current.scale.y = 1 + breath * 0.018;
    helmet.current.rotation.y = damp(helmet.current.rotation.y, ((gaze?.x ?? 0) * 0.27 + Math.sin(time * 0.73) * 0.065) * motion + (landing?.turn ?? 0) * gesture);
    helmet.current.rotation.x = damp(helmet.current.rotation.x, ((gaze?.y ?? 0) * 0.15 + breath * 0.04) * motion + (landing?.nod ?? (welcome ? 0.18 : 0)) * gesture + speech * 0.085);
    arm.current.rotation.z = damp(arm.current.rotation.z, -0.2 + lift + wave * 0.29 + jump * 0.5 + glide * 0.32 + speech * 0.22);
    arm.current.rotation.x = damp(arm.current.rotation.x, -lift * 0.78 - jump * 0.44 - speech * 0.12);
  });

  return (
    <group ref={body}>
      <mesh ref={chest} position={[0, -0.05, 0]} castShadow>
        <capsuleGeometry args={[0.33, 0.53, 5, 12]} />
        <meshStandardMaterial color="#e9e6f0" metalness={0.48} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.07, -0.29]}>
        <boxGeometry args={[0.46, 0.48, 0.24]} />
        <meshStandardMaterial color="#bdb8ca" metalness={0.6} roughness={0.37} />
      </mesh>
      <group ref={helmet} position={[0, 0.25, 0.1]}>
        <mesh position={[0, 0.23, 0]} castShadow>
          <sphereGeometry args={[0.43, 28, 20]} />
          <meshStandardMaterial color="#f7f4ff" metalness={0.24} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.22, 0.37]} scale={[0.34, 0.27, 0.11]}>
          <sphereGeometry args={[1, 28, 18]} />
          <meshPhysicalMaterial color="#4b247a" emissive="#32145b" emissiveIntensity={0.45} metalness={0.65} roughness={0.12} clearcoat={1} clearcoatRoughness={0.08} />
        </mesh>
      </group>
      {[-1, 1].map((side) => (
        <group key={side} ref={side === 1 ? arm : oppositeArm} position={[side * 0.36, -0.23, 0.05]} rotation={[0, 0, side * -0.2]}>
          <mesh position={[0, -0.18, 0]}>
            <capsuleGeometry args={[0.115, 0.38, 4, 8]} />
            <meshStandardMaterial color="#e7e3ed" metalness={0.34} roughness={0.42} />
          </mesh>
          <mesh position={[0, -0.03, 0.1]}>
            <boxGeometry args={[0.19, 0.12, 0.12]} />
            <meshStandardMaterial color="#9a72d6" metalness={0.35} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((side) => (
        <group key={`leg-${side}`} ref={side === 1 ? rightLeg : leftLeg} position={[side * 0.19, -0.48, 0.03]}>
          <mesh position={[0, -0.08, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.14, 0.34, 5, 12]} />
            <meshStandardMaterial color="#ddd9e4" metalness={0.3} roughness={0.44} />
          </mesh>
          <mesh position={[0, -0.31, 0.46]}>
            <capsuleGeometry args={[0.12, 0.28, 5, 12]} />
            <meshStandardMaterial color="#ded9e5" metalness={0.34} roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.48, 0.52]}>
            <boxGeometry args={[0.23, 0.14, 0.31]} />
            <meshStandardMaterial color="#8f73b8" metalness={0.42} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.25, -0.07, 0.25]}>
        <boxGeometry args={[0.09, 0.18, 0.035]} />
        <meshBasicMaterial color="#b889ff" toneMapped={false} />
      </mesh>
    </group>
  );
}
