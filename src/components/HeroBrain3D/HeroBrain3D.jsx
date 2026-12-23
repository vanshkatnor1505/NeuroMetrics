import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PointMaterial } from "@react-three/drei";
import * as THREE from "three";
import styles from "./HeroBrain3D.module.css";

const PARTICLE_COUNT = 3000;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function createBrainGeometry() {
  const positions = new Float32Array(PARTICLE_COUNT * 3);

  for (let index = 0; index < PARTICLE_COUNT; index += 1) {
    const vertical = 1 - (2 * (index + 0.5)) / PARTICLE_COUNT;
    const ringRadius = Math.sqrt(1 - vertical * vertical);
    const angle = GOLDEN_ANGLE * index;
    const x = Math.cos(angle) * ringRadius;
    const z = Math.sin(angle) * ringRadius;
    const lobe = 1 + 0.035 * Math.sin(angle * 5 + vertical * 7);
    const cleft = Math.exp(-((x / 0.12) ** 2));
    const hemisphere = Math.sign(x || Math.cos(angle));
    const splitX = x + hemisphere * cleft * 0.045;
    const offset = index * 3;

    positions[offset] = splitX * lobe * 1.08;
    positions[offset + 1] = vertical * lobe * 0.9;
    positions[offset + 2] = z * lobe * 0.76;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

function BrainParticles() {
  const group = useRef(null);
  const geometry = useMemo(() => createBrainGeometry(), []);

  useFrame(({ clock, pointer }, delta) => {
    if (!group.current) return;

    group.current.rotation.y = THREE.MathUtils.damp(
      group.current.rotation.y,
      pointer.x * 0.32 + clock.elapsedTime * 0.075,
      2,
      delta
    );
    group.current.rotation.x = THREE.MathUtils.damp(
      group.current.rotation.x,
      -pointer.y * 0.2,
      2,
      delta
    );
  });

  return (
    <group ref={group}>
      <points geometry={geometry}>
        <PointMaterial
          color="#c8f464"
          size={0.018}
          transparent
          opacity={0.88}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

function HeroBrain3D() {
  return (
    <Canvas
      className={styles.canvas}
      camera={{ position: [0, 0, 3.8], fov: 44 }}
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
    >
      <BrainParticles />
    </Canvas>
  );
}

export default HeroBrain3D;
