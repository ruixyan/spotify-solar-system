// The sun is the song: color from the key, glow from the energy,
// and a pulse on every beat.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { KEY_NAMES, formatValue } from "../modules/features";

// Clicking the sun returns the camera to the full view (onSelect(null))
export default function Sun({ song, hovered, onHover, onSelect }) {
  const ref = useRef();

  // Each of the 12 keys gets its own hue. White until a song loads, or if no key was detected.
  // The color is then multiplied past its normal brightness, which is what makes
  // Bloom glow around it. Higher energy = stronger glow.
  // useMemo only recalculates when the song changes, not on every render.
  const color = useMemo(() => {
    const c = new THREE.Color("#ffffff");
    // SRGBColorSpace: read the hue the way it looks on screen, so C♯ shows as orange, not yellow
    if (song && KEY_NAMES[song.key]) c.setHSL(song.key / 12, 1, 0.5, THREE.SRGBColorSpace);
    const glow = 0.9 + (song?.energy ?? 0.3) * 0.4;
    return c.multiplyScalar(glow);
  }, [song]);

  // useFrame runs every frame (about 60 times a second)
  useFrame(({ clock }) => {
    const beatsPerSecond = (song?.tempo || 60) / 60;
    const pulse = 1 + 0.06 * Math.sin(beatsPerSecond * clock.elapsedTime * Math.PI * 2);
    ref.current.scale.setScalar(pulse);
  });

  const label = song
    ? `${formatValue("key", song.key)} ${formatValue("mode", song.mode)} · ${formatValue("tempo", song.tempo)}`
    : "";

  return (
    <group>
      <mesh
        ref={ref}
        onPointerOver={event => { event.stopPropagation(); onHover("sun"); }}
        onPointerOut={() => onHover(null)}
        onClick={event => { event.stopPropagation(); onSelect(null); }}
      >
        <sphereGeometry args={[1.4, 64, 32]} />
        {/* toneMapped={false} lets the color go brighter than normal so it blooms */}
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>

      {/* The sun's light. decay={0} means it doesn't fade with distance. */}
      <pointLight intensity={3} decay={0} />

      {hovered && (
        <Html position={[0, 2.2, 0]} center pointerEvents="none">
          {/* pointerEvents="none": the label never blocks the mouse, which would end the hover */}
          <div className="scene-label">
            <span className="scene-label-number">00</span>Sun
            <span className="scene-label-value">{label}</span>
          </div>
        </Html>
      )}
    </group>
  );
}
