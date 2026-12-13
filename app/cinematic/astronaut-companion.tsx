import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Astronaut } from "./astronaut";
import type { HostSpeech, HostState, Planet } from "./astronaut-controller";
import { NarrationControls } from "./narration-controls";
import type { VoyagerFlight } from "./nebula-voyager";

type Pointer = RefObject<{ x: number; y: number }>;

export function AstronautFlight({ ship, flight, travel, pointer, host, reducedMotion }: {
  ship: RefObject<THREE.Group | null>;
  flight: RefObject<VoyagerFlight>;
  travel: RefObject<{ approach: number }>;
  pointer: Pointer;
  host: HostState;
  reducedMotion: boolean;
}) {
  const actor = useRef<THREE.Group>(null);
  const { camera, size } = useThree();
  const motion = useMemo(() => ({
    cockpit: new THREE.Vector3(), target: new THREE.Vector3(), arc: new THREE.Vector3(),
    shipRotation: new THREE.Quaternion(), face: new THREE.Quaternion(),
    bank: new THREE.Quaternion(), euler: new THREE.Euler(),
  }), []);
  useFrame(({ clock }) => {
    if (!actor.current || !ship.current) return;
    const { launch } = flight.current;
    const { approach } = travel.current;
    const time = reducedMotion ? 0 : clock.elapsedTime;
    const shipScale = ship.current.scale.x;
    const depth = 3.4 + approach * 1.2;
    const height = Math.tan(THREE.MathUtils.degToRad(26)) * depth;
    const width = height * size.width / size.height;
    const compact = size.width < 700;
    motion.cockpit.set(0, 0.193, 0.19);
    ship.current.localToWorld(motion.cockpit);
    ship.current.getWorldQuaternion(motion.shipRotation);
    const yaw = compact ? -0.18 : -0.24;
    motion.euler.set(0.06 * approach, yaw - approach * 0.48, Math.sin(time * 0.8) * 0.09 + approach * 0.23);
    motion.bank.setFromEuler(motion.euler);
    motion.face.copy(camera.quaternion).multiply(motion.bank);
    motion.target.set(width * (compact ? 0.74 : 0.81) - approach * width * 0.14,
      height * (compact ? -0.075 : -0.44) + Math.sin(time * 1.2) * 0.055 + approach * 0.21, -depth)
      .applyQuaternion(camera.quaternion).add(camera.position);
    motion.arc.set(-0.23, 1.52 - launch * .87, .92).multiplyScalar(reducedMotion ? 0 : Math.sin(Math.PI * launch)).applyQuaternion(motion.shipRotation);
    actor.current.position.copy(motion.cockpit).lerp(motion.target, launch).add(motion.arc);
    actor.current.quaternion.copy(motion.shipRotation).slerp(motion.face, launch);
    actor.current.scale.setScalar(THREE.MathUtils.lerp(shipScale * 0.46, compact ? 0.218 : 0.36, launch));
  });
  return (
    <group ref={actor}>
      <pointLight position={[0, 1, 2.5]} color="#dfd1ff" intensity={3} distance={3} />
      <pointLight position={[-1, 1, -1]} color="#ac77ff" intensity={1.3} distance={2.5} />
      <Astronaut state={host} pointer={pointer} reducedMotion={reducedMotion} flight={flight} travel={travel} />
    </group>
  );
}

export function PlanetCompanion({ host, pointer, planet, reducedMotion, onSpeech }: {
  host: HostState;
  pointer: Pointer;
  planet: Planet;
  reducedMotion: boolean;
  onSpeech: (playback: HostSpeech, active: boolean) => void;
}) {
  return (
    <aside className="planet-companion" aria-label="Astronaut companion">
      <div className="companion-model" aria-hidden="true">
        <Canvas camera={{ position: [0, -0.065, 2.28], fov: 53 }} dpr={[1, 2]} frameloop={reducedMotion ? "demand" : "always"} gl={{ alpha: true, antialias: true }} fallback={<span>◉</span>}>
          <ambientLight intensity={1.65} />
          <directionalLight position={[-3, 1, -2]} color="#b575ff" intensity={4} />
          <directionalLight position={[2, 3, 4]} intensity={2.5} color="#e7d6ff" />
          <Astronaut state={host} pointer={pointer} reducedMotion={reducedMotion} grounded />
        </Canvas>
      </div>
      <NarrationControls planet={planet} onSpeech={onSpeech} />
    </aside>
  );
}
