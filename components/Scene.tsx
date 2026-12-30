"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Points } from "three";

// Fixed pseudo-random so the layout is the same on every render.
const rand = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function Field() {
  const ref = useRef<Points>(null);
  const positions = useMemo(() => {
    const data = new Float32Array(1800 * 3);
    for (let i = 0; i < 1800; i++) {
      const r = 2.5 + rand(i) * 4;
      const theta = rand(i + 5000) * Math.PI * 2;
      const phi = Math.acos(2 * rand(i + 9000) - 1);
      data[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      data[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      data[i * 3 + 2] = r * Math.cos(phi);
    }
    return data;
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.04;
    ref.current.rotation.x += delta * 0.01;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.025} color="#34d399" transparent opacity={0.7} sizeAttenuation />
    </points>
  );
}

export default function Scene() {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 60 }} dpr={[1, 1.5]} frameloop={still ? "demand" : "always"}>
      <Field />
    </Canvas>
  );
}
