// The sky: a huge sphere around the whole scene with clouds drawn on its inside.
// Its two colors come from the song's key (the same hue as the sun, plus a
// neighboring hue), so every key gets its own sky.
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { KEY_NAMES } from "../modules/features";
import { NEBULA_FRAGMENT, NEBULA_VERTEX } from "./shaders";

const RADIUS = 300; // far behind the stars

export default function Nebula({ song }) {
  const material = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: NEBULA_VERTEX,
    fragmentShader: NEBULA_FRAGMENT,
    uniforms: {
      uColorA: { value: new THREE.Color("#4b3b6e") },
      uColorB: { value: new THREE.Color("#1d3a5c") },
      uTime: { value: 0 }
    },
    side: THREE.BackSide,             // draw the inside of the sphere, since the camera is in it
    blending: THREE.AdditiveBlending, // stars still show through
    transparent: true,
    depthWrite: false
  }), []);

  // Target colors for this song. Neutral violet and blue until a song loads or if no key was found.
  const targets = useMemo(() => {
    const a = new THREE.Color("#4b3b6e");
    const b = new THREE.Color("#1d3a5c");
    if (song && KEY_NAMES[song.key]) {
      const hue = song.key / 12;
      a.setHSL(hue, 0.7, 0.45, THREE.SRGBColorSpace);
      b.setHSL((hue + 0.12) % 1, 0.6, 0.35, THREE.SRGBColorSpace); // a neighboring hue
    }
    return { a, b };
  }, [song]);

  useFrame((state, delta) => {
    // Fade toward the new colors instead of switching instantly
    const t = 1 - Math.exp(-2 * delta);
    material.uniforms.uColorA.value.lerp(targets.a, t);
    material.uniforms.uColorB.value.lerp(targets.b, t);
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    // raycast={() => null}: the mouse ignores the sky
    <mesh material={material} raycast={() => null}>
      <sphereGeometry args={[RADIUS, 64, 32]} />
    </mesh>
  );
}
