import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox, ContactShadows, OrbitControls } from '@react-three/drei';

// Interactive floating box component
function InventoryBox({ position, size = [1, 1, 1], color = '#4779E8', rotation = [0, 0, 0], tapeColor = '#F59E0B', label = '' }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // Subtle rhythmic floating micro-movement
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.5 + position[0]) * 0.05;
    }
  });

  return (
    <group
      ref={meshRef}
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      scale={hovered ? 1.05 : 1}
    >
      {/* Main Package Body */}
      <RoundedBox args={size} radius={0.06} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial
          color={hovered ? '#3B82F6' : color}
          roughness={0.35}
          metalness={0.15}
        />
      </RoundedBox>

      {/* Box Tape Band */}
      <mesh position={[0, 0, 0]} scale={[size[0] * 1.002, size[1] * 0.18, size[2] * 1.002]}>
        <boxGeometry />
        <meshStandardMaterial color={tapeColor} roughness={0.4} />
      </mesh>

      {/* Shipping Label Tag */}
      <mesh position={[0, size[1] * 0.22, size[2] * 0.505]} rotation={[0, 0, 0]}>
        <planeGeometry args={[size[0] * 0.45, size[1] * 0.28]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
      </mesh>
    </group>
  );
}

// Wooden Storage Pallet
function StoragePallet({ position = [0, -0.6, 0] }) {
  return (
    <group position={position}>
      {/* Top Deck Slats */}
      {[-0.9, -0.45, 0, 0.45, 0.9].map((x, i) => (
        <RoundedBox key={i} args={[0.35, 0.08, 2.4]} radius={0.02} position={[x, 0.2, 0]}>
          <meshStandardMaterial color="#D7B280" roughness={0.7} />
        </RoundedBox>
      ))}

      {/* Stringer support beams */}
      {[-0.8, 0, 0.8].map((x, i) => (
        <RoundedBox key={`stringer-${i}`} args={[0.2, 0.2, 2.3]} radius={0.02} position={[x, 0.06, 0]}>
          <meshStandardMaterial color="#B58E58" roughness={0.8} />
        </RoundedBox>
      ))}
    </group>
  );
}

// Decorative Warehouse Assets (Floating RFID / QR Beacon)
function BeaconRing({ position = [0, 1.4, 0] }) {
  const ringRef = useRef();

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.y += 0.02;
      ringRef.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.15;
    }
  });

  return (
    <group position={position} ref={ringRef}>
      <mesh>
        <torusGeometry args={[0.42, 0.04, 16, 32]} />
        <meshStandardMaterial color="#20B486" emissive="#20B486" emissiveIntensity={0.6} roughness={0.2} />
      </mesh>
      {/* Central Hologram Core */}
      <mesh>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#60A5FA" emissive="#3B82F6" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

export default function Inventory3DScene() {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50/50 rounded-2xl border border-blue-100 p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-blue-600/10 flex items-center justify-center text-blue-600 mb-3 shadow-inner">
          📦
        </div>
        <p className="text-sm font-semibold text-slate-700">3D Interactive DeptStock Visualizer</p>
        <p className="text-xs text-slate-500 mt-1">WebGL Preview</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[220px] md:h-[260px] rounded-2xl overflow-hidden select-none">
      {/* Soft Ambient Radial Backdrop */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#EBF2FC] via-[#F3F6FC] to-[#FFFFFF] pointer-events-none" />

      <Canvas
        camera={{ position: [3.2, 2.4, 3.8], fov: 42 }}
        shadows
        onError={() => setHasError(true)}
      >
        <ambientLight intensity={0.7} />
        <directionalLight
          position={[5, 8, 4]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={20}
        />
        <pointLight position={[-4, 3, -2]} intensity={0.5} color="#93C5FD" />
        <pointLight position={[2, 4, 3]} intensity={0.8} color="#FFFFFF" />

        <Float speed={1.8} rotationIntensity={0.2} floatIntensity={0.3}>
          {/* Wooden Storage Pallet Base */}
          <StoragePallet position={[0, -0.65, 0]} />

          {/* Stacked Primary Warehouse Box (Bottom Left) */}
          <InventoryBox
            position={[-0.45, -0.05, -0.2]}
            size={[0.95, 0.7, 0.95]}
            color="#3B82F6"
            tapeColor="#F59E0B"
            rotation={[0, 0.05, 0]}
          />

          {/* Secondary Warehouse Box (Bottom Right) */}
          <InventoryBox
            position={[0.55, -0.08, 0.3]}
            size={[0.85, 0.65, 0.85]}
            color="#20B486"
            tapeColor="#182B49"
            rotation={[0, -0.15, 0]}
          />

          {/* Top Floating Stacked Cargo Box */}
          <InventoryBox
            position={[-0.2, 0.62, 0.05]}
            size={[0.75, 0.55, 0.75]}
            color="#6366F1"
            tapeColor="#FCD34D"
            rotation={[0, 0.35, 0]}
          />

          {/* Floating Inventory Sensor Beacon */}
          <BeaconRing position={[0.7, 0.8, -0.4]} />
        </Float>

        {/* Soft Realistic Contact Shadow */}
        <ContactShadows
          position={[0, -0.68, 0]}
          opacity={0.35}
          scale={5}
          blur={1.8}
          far={2.5}
          resolution={512}
          color="#182B49"
        />

        {/* Smooth Orbit Control with constrained angles */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.8}
          maxPolarAngle={Math.PI / 2.1}
          minPolarAngle={Math.PI / 4}
        />
      </Canvas>

      {/* Floating 3D Badge Indicator */}
      <div className="absolute bottom-3 left-4 flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-md border border-white/60 shadow-xs pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[11px] font-medium text-slate-600">Interactive 3D Visualizer</span>
      </div>
    </div>
  );
}

