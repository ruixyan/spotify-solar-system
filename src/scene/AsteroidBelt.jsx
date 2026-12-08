// A ring of small rocks between the 3rd and 4th orbits. Louder songs show more rocks.
// It uses an instancedMesh: one shape drawn many times in one go,
// which is far faster than 1,500 separate meshes.
import { useEffect, useLayoutEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { MAX_ASTEROIDS, asteroidCount } from "../modules/features";

const INNER = 7.2; // belt's inner edge
const OUTER = 7.8; // belt's outer edge

export default function AsteroidBelt({ loudness, tempo, paused }) {
  const ref = useRef();

  // Place every rock once, when the belt first appears.
  // Each rock gets a random spot in the belt, a random angle and a random size.
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D(); // a helper used only to build each rock's position matrix
    for (let i = 0; i < MAX_ASTEROIDS; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = INNER + Math.random() * (OUTER - INNER);
      dummy.position.set(Math.cos(angle) * distance, (Math.random() - 0.5) * 0.3, Math.sin(angle) * distance);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      dummy.scale.setScalar(0.02 + Math.random() * 0.05);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);

  // Louder songs = more rocks (the formula is in features.js, so the HUD counter matches)
  const count = asteroidCount(loudness);

  // Only draw the first "count" rocks
  useEffect(() => {
    ref.current.count = count;
  }, [count]);

  // The belt turns slowly, faster for faster songs
  useFrame((state, delta) => {
    if (!paused) ref.current.rotation.y += (tempo / 60) * 0.05 * delta;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, MAX_ASTEROIDS]}>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#8a8478" roughness={1} />
    </instancedMesh>
  );
}
