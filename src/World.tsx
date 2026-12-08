import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Stars } from '@react-three/drei'
import { useRef, useState } from 'react'
import * as THREE from 'three'

function Core() {
  const group = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  useFrame((state) => {
    if (!group.current) return
    group.current.rotation.y = state.clock.elapsedTime * 0.16
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * 0.18, 0.04)
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -state.pointer.x * 0.12, 0.04)
  })
  return (
    <Float speed={1.6} rotationIntensity={0.35} floatIntensity={0.8}>
      <group ref={group} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
        <mesh>
          <icosahedronGeometry args={[1.65, 1]} />
          <meshStandardMaterial color={hovered ? '#8b5cff' : '#4632a8'} emissive="#3b1f88" emissiveIntensity={1.4} wireframe />
        </mesh>
        <mesh rotation={[0.4, 0.2, 0]}>
          <torusGeometry args={[2.15, 0.018, 8, 160]} />
          <meshBasicMaterial color="#65dff3" />
        </mesh>
        <mesh rotation={[-0.5, 0.8, 0.3]}>
          <torusGeometry args={[2.55, 0.012, 8, 160]} />
          <meshBasicMaterial color="#7cffc4" />
        </mesh>
      </group>
    </Float>
  )
}

export default function World() {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 6], fov: 42 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={0.45} />
      <pointLight position={[4, 4, 5]} intensity={18} color="#7c64ff" />
      <pointLight position={[-4, -2, 3]} intensity={10} color="#55ddff" />
      <Stars radius={35} depth={25} count={900} factor={2} saturation={0.5} fade speed={0.35} />
      <Core />
    </Canvas>
  )
}
