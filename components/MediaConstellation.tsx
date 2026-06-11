'use client';

import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Image as DreiImage, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { MediaSummary } from '@/lib/types';
import { tmdbImage } from '@/lib/images';

type Props = {
  items: MediaSummary[];
  onSelect: (item: MediaSummary) => void;
};

/**
 * Eases the camera toward the pointer so moving the mouse feels like
 * leaning through the stacks. Damped, so it never jitters.
 */
function CameraRig() {
  const lookTarget = useMemo(() => new THREE.Vector3(0, 0.1, 0), []);

  useFrame((state, delta) => {
    const damp = THREE.MathUtils.damp;
    state.camera.position.x = damp(state.camera.position.x, state.pointer.x * 0.7, 2.4, delta);
    state.camera.position.y = damp(state.camera.position.y, 0.2 + state.pointer.y * 0.35, 2.4, delta);
    state.camera.lookAt(lookTarget);
  });

  return null;
}

function PosterField({ items, onSelect }: Props) {
  const group = useRef<THREE.Group>(null);

  // A slow pendulum sway keeps the archive alive without ever swinging
  // posters behind the camera the way continuous rotation would.
  useFrame((state) => {
    if (group.current) {
      const t = state.clock.elapsedTime;
      group.current.rotation.y = Math.sin(t * 0.05) * 0.085;
      group.current.position.y = Math.sin(t * 0.11) * 0.06;
    }
  });

  const cards = useMemo(() => {
    return items
      .filter((item) => item.posterPath)
      .slice(0, 10)
      .map((item, index) => {
        const angle = (index / Math.max(items.length, 1)) * Math.PI * 2;
        const radius = 3.6 + (index % 3) * 0.5;
        const depth = -1.4 - (index % 4) * 0.55;
        return {
          item,
          url: tmdbImage(item.posterPath, 'w342') || '',
          position: [Math.cos(angle) * radius, ((index % 5) - 2) * 0.34, Math.sin(angle) * 1.4 + depth] as [number, number, number],
          rotation: [0.05 * Math.sin(index), -angle * 0.18, 0.02 * Math.cos(index)] as [number, number, number]
        };
      });
  }, [items]);

  return (
    <group ref={group}>
      {cards.map((card, index) => (
        <Float key={`${card.item.mediaType}-${card.item.id}`} speed={1 + index * 0.05} rotationIntensity={0.1} floatIntensity={0.3}>
          <DreiImage
            url={card.url}
            scale={[1.08, 1.62]}
            position={card.position}
            rotation={card.rotation}
            transparent
            side={THREE.DoubleSide}
            onClick={() => onSelect(card.item)}
            onPointerOver={(event) => {
              event.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = 'default';
            }}
          />
          {/* Slim backing slab reads as a physical archival plate behind each poster. */}
          <mesh position={[card.position[0], card.position[1], card.position[2] - 0.035]} rotation={card.rotation}>
            <planeGeometry args={[1.18, 1.72]} />
            <meshStandardMaterial color="#0b141f" roughness={0.62} metalness={0.2} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export default function MediaConstellation(props: Props) {
  return (
    <div className="absolute inset-0 hidden overflow-hidden md:block" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0.2, 7.5], fov: 42 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        performance={{ min: 0.5 }}
      >
        <color attach="background" args={['#071018']} />
        <fog attach="fog" args={['#071018', 6, 13]} />
        <ambientLight intensity={0.45} />
        <directionalLight position={[3, 5, 4]} intensity={1.2} />
        <pointLight position={[-3, 1, 3]} intensity={1.2} color="#74e7d4" />
        <pointLight position={[4, -2, 2]} intensity={0.6} color="#dfb36a" />
        <Suspense fallback={null}>
          <Stars radius={18} depth={18} count={620} factor={2.3} saturation={0} fade speed={0.24} />
          <PosterField {...props} />
          <CameraRig />
        </Suspense>
      </Canvas>
      {/* Vignette keeps foreground copy readable over the scene. */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_55%_38%,transparent_0%,rgba(7,16,24,0.18)_28%,rgba(7,16,24,0.82)_73%)]" />
    </div>
  );
}
