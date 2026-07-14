import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useRef, useMemo } from "react";
import * as THREE from "three";

function FloatingMesh({ position = [0, 0, 0], speed = 1, floatIntensity = 0.4, rotationSpeed = 0.4, children }) {
  const ref = useRef();
  const seed = useRef(Math.random() * Math.PI * 2);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime() * speed + seed.current;
    ref.current.position.y = position[1] + Math.sin(t) * floatIntensity;
    ref.current.rotation.x = Math.sin(t * 0.6) * 0.3 + t * rotationSpeed * 0.15;
    ref.current.rotation.y = Math.cos(t * 0.5) * 0.4 + t * rotationSpeed * 0.2;
  });
  return <group ref={ref} position={position}>{children}</group>;
}

function Sparkles({ count = 90, radius = 5 }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * radius * 1.6;
      arr[i * 3 + 1] = (Math.random() - 0.5) * radius;
      arr[i * 3 + 2] = (Math.random() - 0.5) * radius * 0.8 - 0.5;
    }
    return arr;
  }, [count, radius]);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.rotation.y = t * 0.05;
    ref.current.rotation.x = Math.sin(t * 0.1) * 0.15;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.045} sizeAttenuation color="#F5A623" transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 3, 5]} intensity={1.6} color="#F5A623" />
      <directionalLight position={[-4, -2, -3]} intensity={0.8} color="#00D4AA" />
      <pointLight position={[0, 0, 4]} intensity={1.0} color="#FFB800" />

      <FloatingMesh position={[1.7, 0.3, 0]} speed={0.7} floatIntensity={0.35} rotationSpeed={0.6}>
        <mesh>
          <torusKnotGeometry args={[0.85, 0.28, 220, 32]} />
          <meshPhysicalMaterial color="#F5A623" roughness={0.15} metalness={0.7} clearcoat={0.9} clearcoatRoughness={0.15} emissive="#F5A623" emissiveIntensity={0.15} />
        </mesh>
      </FloatingMesh>

      <FloatingMesh position={[-1.9, -0.15, -0.4]} speed={0.55} floatIntensity={0.3} rotationSpeed={0.35}>
        <mesh>
          <icosahedronGeometry args={[0.9, 1]} />
          <meshPhysicalMaterial color="#0A1628" roughness={0.05} metalness={0.95} clearcoat={1} clearcoatRoughness={0.05} emissive="#1E3A5F" emissiveIntensity={0.6} />
        </mesh>
      </FloatingMesh>

      <FloatingMesh position={[0.3, -1.4, -1.2]} speed={0.5} floatIntensity={0.28} rotationSpeed={0.3}>
        <mesh>
          <sphereGeometry args={[0.55, 48, 48]} />
          <meshPhysicalMaterial color="#00D4AA" roughness={0.15} metalness={0.35} transmission={0.6} thickness={0.6} ior={1.4} emissive="#00D4AA" emissiveIntensity={0.15} />
        </mesh>
      </FloatingMesh>

      <FloatingMesh position={[-0.6, 1.5, -1.5]} speed={0.4} floatIntensity={0.25} rotationSpeed={0.25}>
        <mesh>
          <torusGeometry args={[0.5, 0.12, 32, 96]} />
          <meshStandardMaterial color="#FFB800" roughness={0.25} metalness={0.85} />
        </mesh>
      </FloatingMesh>

      <Sparkles count={110} radius={7} />
    </>
  );
}

export default function Hero3D() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.6], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      className="!absolute inset-0"
    >
      <color attach="background" args={["#0A1628"]} />
      <fog attach="fog" args={["#0A1628", 6, 12]} />
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
    </Canvas>
  );
}
