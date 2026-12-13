import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export type VoyagerFlight = { shipZ: number; ignition: number; canopy: number; launch: number };

export function NebulaVoyager({ flight, anchor, reducedMotion, lowQuality }: {
  flight: RefObject<VoyagerFlight>;
  anchor: RefObject<THREE.Group | null>;
  reducedMotion: boolean;
  lowQuality: boolean;
}) {
  const { gl, size } = useThree();
  const canopy = useRef<THREE.Group>(null);
  const exhaust = useRef<THREE.Group>(null);
  const consoleLight = useRef<THREE.MeshStandardMaterial>(null);
  const lighting = useRef<THREE.PointLight>(null);
  const [reflection, setReflection] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (lowQuality) return;
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const map = generator.fromScene(room, 0.08, 0.1, 100, { size: 64 });
    setReflection(map.texture);
    room.dispose();
    generator.dispose();
    return () => map.dispose();
  }, [gl, lowQuality]);

  const wing = useMemo(() => {
    const shape = new THREE.Shape()
      .moveTo(0.29, -0.54).lineTo(1.83, -1.36).lineTo(1.38, -0.57)
      .lineTo(1.17, 0.19).lineTo(0.55, 0.89).lineTo(0.33, 0.98).closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 2, steps: 1 });
    geometry.rotateX(Math.PI / 2);
    return geometry;
  }, []);
  useEffect(() => () => wing.dispose(), [wing]);
  const hull = useMemo(() => [
    [0.13, -1.64], [0.47, -1.37], [0.63, -0.79], [0.66, -0.13], [0.54, 0.62], [0.34, 1.3], [0.12, 1.93], [0, 2.12],
  ].map(([radius, length]) => new THREE.Vector2(radius, length)), []);
  const surface = { envMap: lowQuality ? null : reflection, envMapIntensity: 0.63 };
  const titanium = { ...surface, color: "#131720", metalness: 0.89, roughness: 0.34 };
  const silver = { ...surface, color: "#aeb8cc", metalness: 0.87, roughness: 0.19 };

  useFrame(({ clock }) => {
    if (!anchor.current || !canopy.current || !exhaust.current || !lighting.current) return;
    const { shipZ, ignition, canopy: opening } = flight.current;
    const compact = size.width < 700;
    const t = reducedMotion ? 0 : clock.elapsedTime;
    anchor.current.position.set(compact ? 1.07 : 1.96, (compact ? 0.75 : -0.18) + Math.sin(t * 1.15) * 0.04, shipZ);
    anchor.current.rotation.set(0.12 + Math.sin(t * 0.3) * 0.012, -0.36 + Math.sin(t * 0.42) * 0.035, -0.09);
    anchor.current.scale.setScalar(compact ? 0.68 : 1.01);
    canopy.current.rotation.x = -opening * 1.26;
    exhaust.current.scale.z = 0.72 + ignition * 1.4 + Math.sin(t * 23) * 0.07;
    lighting.current.intensity = 2 + ignition * 19;
    if (consoleLight.current) consoleLight.current.emissiveIntensity = 0.45 + ignition * 4.5;
  });

  return (
    <group ref={anchor} position={[1.96, -0.18, -25]}>
      <mesh position={[0, -0.19, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.43]} castShadow>
        <latheGeometry args={[hull, 32]} />
        <meshStandardMaterial {...titanium} />
      </mesh>
      <mesh position={[0, -0.27, 0.27]} rotation={[Math.PI / 2, 0, 0]} scale={[0.76, 0.93, 0.25]}>
        <latheGeometry args={[hull, 24]} />
        <meshStandardMaterial {...silver} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} scale={[side, 1, 1]}>
          <mesh geometry={wing} position={[0, -0.18, 0]} castShadow>
            <meshStandardMaterial {...titanium} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[1.15, -0.12, -0.45]} rotation={[0, -0.75, 0]}>
            <boxGeometry args={[0.07, 0.044, 1.36]} />
            <meshStandardMaterial {...silver} />
          </mesh>
          <mesh position={[1.2, -0.09, -0.58]} rotation={[0, -0.75, 0]}>
            <boxGeometry args={[0.024, 0.018, 1.06]} />
            <meshBasicMaterial color="#f750ef" toneMapped={false} />
          </mesh>
          <mesh position={[0.91, -0.075, -0.2]} rotation={[0, -0.62, 0]}>
            <boxGeometry args={[0.24, 0.036, 0.69]} />
            <meshStandardMaterial {...titanium} />
          </mesh>
          <mesh position={[1.35, -0.07, -0.68]} rotation={[0, -0.43, -0.18]}>
            <boxGeometry args={[0.105, 0.033, 0.55]} />
            <meshStandardMaterial {...silver} />
          </mesh>
          <mesh position={[0.77, -0.13, -0.83]} scale={[0.19, 0.17, 0.85]}>
            <sphereGeometry args={[1, 20, 14]} />
            <meshStandardMaterial {...titanium} />
          </mesh>
          {[0, 1, 2].map((rib) => (
            <mesh key={rib} position={[0.73 + rib * 0.08, 0.017, -0.78 - rib * 0.09]} rotation={[0, -0.53, 0]}>
              <boxGeometry args={[0.035, 0.025, 0.39]} />
              <meshStandardMaterial {...silver} />
            </mesh>
          ))}
          <mesh position={[0.75, -0.13, -1.46]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.195, 0.15, 0.36, 24]} />
            <meshStandardMaterial {...silver} />
          </mesh>
          <mesh position={[0.75, -0.13, -1.65]}>
            <torusGeometry args={[0.153, 0.028, 8, 24]} />
            <meshBasicMaterial color="#8660ff" toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.1, 0.28]} scale={[0.56, 0.10, 0.89]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial {...titanium} />
      </mesh>
      <mesh position={[0, 0.21, -0.14]} rotation={[-0.17, 0, 0]}>
        <boxGeometry args={[0.42, 0.53, 0.09]} />
        <meshStandardMaterial {...titanium} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.285, 0.04, 0.26]} rotation={[0, 0, side * 0.15]}>
          <boxGeometry args={[0.087, 0.075, 0.5]} />
          <meshStandardMaterial {...silver} />
        </mesh>
      ))}
      <group ref={canopy} position={[0, 0.06, -0.48]}>
        <mesh position={[0, 0.035, 0.76]} scale={[0.52, 0.55, 0.89]}>
          <sphereGeometry args={[1, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial {...surface} color="#b3aeed" emissive="#110e25" transparent opacity={0.23} depthWrite={false} roughness={0.11} metalness={0.18} clearcoat={1} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.035, 0.76]} rotation={[Math.PI / 2, 0, 0]} scale={[0.52, 0.89, 1]}>
          <torusGeometry args={[1, 0.035, 8, 48]} />
          <meshStandardMaterial {...silver} />
        </mesh>
      </group>
      <mesh position={[0, 0.09, 0.96]}>
        <boxGeometry args={[0.54, 0.035, 0.13]} />
        <meshStandardMaterial ref={consoleLight} color="#24193a" emissive="#9b60ff" emissiveIntensity={0.45} />
      </mesh>
      <pointLight position={[0, 0.42, 1.1]} color="#dbd9ff" intensity={3.5} distance={2.2} />
      <group ref={exhaust} position={[0, -0.13, -1.65]}>
        {[-0.75, 0.75].map((x) => (
          <group position={[x, 0, 0]} key={x}>
            <mesh position={[0, 0, -0.34]} rotation={[-Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.19, 0.7, 20]} />
              <meshBasicMaterial color="#7047ff" transparent opacity={0.42} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
            <mesh position={[0, 0, -0.23]} rotation={[-Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.105, 0.48, 16]} />
              <meshBasicMaterial color="#92c8ff" transparent opacity={0.88} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          </group>
        ))}
      </group>
      <pointLight ref={lighting} position={[0, -0.13, -1.9]} color="#764fff" distance={6} />
    </group>
  );
}
