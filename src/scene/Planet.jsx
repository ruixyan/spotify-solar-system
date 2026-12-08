// One planet = one feature. Its size is the feature's value, it gets a
// ring if the value is over 60%, and its orbit tilts for minor keys.
// Its surface comes from the whole song: acoustic songs make rocky planets,
// electronic songs make gas giants, and energy makes the stripes swirl.
// Its atmosphere glows brighter for happier songs (valence).
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as THREE from "three";
import { RING_THRESHOLD, formatValue, orbitRadius, orbitSpeed } from "../modules/features";
import { ATMOSPHERE_FRAGMENT, ATMOSPHERE_VERTEX, PLANET_FRAGMENT, PLANET_VERTEX } from "./shaders";

const SMOOTHING = 3; // how fast sizes and tilts animate to a new song (higher = faster)

export default function Planet({ feature, index, song, tempo, minor, paused, hovered, focused, onHover, onSelect }) {
  const tiltRef = useRef();    // tips the whole orbit
  const spinnerRef = useRef(); // turns around the sun, carrying the planet
  const bodyRef = useRef();    // the planet and its ring, scaled by the value
  const surfaceRef = useRef(); // the planet sphere itself, which spins on its axis

  const radius = orbitRadius(index);
  const value = song?.[feature.field] ?? 0.3; // 0.3 until a song loads
  const size = 0.15 + value * 0.6;
  const highlighted = hovered || focused;

  // Minor key: tip each orbit at its own angle. Major: all flat.
  const tiltX = minor ? Math.sin(index * 2.1) * 0.5 : 0;
  const tiltZ = minor ? Math.cos(index * 1.7) * 0.3 : 0;

  // The song-wide values that shape every planet's surface and atmosphere
  const rocky = song?.acousticness ?? 0.3;
  const storm = song?.energy ?? 0.3;
  const atmosphere = 0.4 + (song?.valence ?? 0.3) * 1.4;

  // The shader materials, made once per planet. "uniforms" are the values
  // we pass from JavaScript into the shader; we update them in useFrame.
  const surface = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: PLANET_VERTEX,
    fragmentShader: PLANET_FRAGMENT,
    uniforms: {
      uColor: { value: new THREE.Color(feature.color) },
      uRocky: { value: 0.3 },
      uStorm: { value: 0.3 },
      uTime: { value: 0 },
      uSeed: { value: index * 7.31 }, // different pattern on each planet
      uHighlight: { value: 0 }
    }
  }), [feature.color, index]);

  const glow = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: ATMOSPHERE_VERTEX,
    fragmentShader: ATMOSPHERE_FRAGMENT,
    uniforms: {
      uColor: { value: new THREE.Color(feature.color) },
      uStrength: { value: 1 }
    },
    transparent: true,
    blending: THREE.AdditiveBlending, // adds light instead of covering what's behind
    depthWrite: false
  }), [feature.color]);

  // Calculated once per planet: a random starting point, and the circle for the orbit line
  const startAngle = useMemo(() => Math.random() * Math.PI * 2, []);
  const orbitPoints = useMemo(() => {
    const points = [];
    for (let i = 0; i <= 96; i++) {
      const angle = (i / 96) * Math.PI * 2;
      points.push([Math.cos(angle) * radius, 0, Math.sin(angle) * radius]);
    }
    return points;
  }, [radius]);

  useFrame((state, delta) => {
    // Move along the orbit, unless the mouse is over a planet
    if (!paused) {
      spinnerRef.current.rotation.y += orbitSpeed(radius, tempo) * delta;
    }

    // Instead of jumping when a new song loads, ease the size and tilt toward
    // their new values a little every frame. damp() does the easing.
    const damp = THREE.MathUtils.damp;
    bodyRef.current.scale.setScalar(damp(bodyRef.current.scale.x, size, SMOOTHING, delta));
    tiltRef.current.rotation.x = damp(tiltRef.current.rotation.x, tiltX, SMOOTHING, delta);
    tiltRef.current.rotation.z = damp(tiltRef.current.rotation.z, tiltZ, SMOOTHING, delta);

    // Ease the shader values the same way, so surfaces morph between songs
    const u = surface.uniforms;
    u.uRocky.value = damp(u.uRocky.value, rocky, SMOOTHING, delta);
    u.uStorm.value = damp(u.uStorm.value, storm, SMOOTHING, delta);
    u.uHighlight.value = damp(u.uHighlight.value, highlighted ? 1 : 0, 8, delta);
    u.uTime.value = state.clock.elapsedTime;
    glow.uniforms.uStrength.value = damp(glow.uniforms.uStrength.value, atmosphere, SMOOTHING, delta);

    // Spin on its own axis
    surfaceRef.current.rotation.y += 0.25 * delta;
  });

  // Planet number, like "03", matches the navigation archive
  const number = String(index + 1).padStart(2, "0");

  return (
    <group ref={tiltRef}>
      {/* drei's <Line> draws the orbit path; it brightens in the planet's color when selected */}
      <Line points={orbitPoints} color={highlighted ? feature.color : "#2a2a33"} lineWidth={1} />

      <group ref={spinnerRef} rotation-y={startAngle}>
        {/* name lets CameraRig find this planet to follow it */}
        <group position={[radius, 0, 0]} name={feature.field}>
          <group ref={bodyRef} scale={0.4}>
            <mesh
              ref={surfaceRef}
              material={surface}
              onPointerOver={event => { event.stopPropagation(); onHover(feature.field); }}
              onPointerOut={() => onHover(null)}
              onClick={event => { event.stopPropagation(); onSelect(feature.field); }}
            >
              <sphereGeometry args={[1, 64, 32]} />
            </mesh>

            {/* Atmosphere: a slightly bigger sphere with a glowing rim.
                raycast={() => null} makes the mouse ignore it, so hovering still hits the planet. */}
            <mesh material={glow} scale={1.12} raycast={() => null}>
              <sphereGeometry args={[1, 48, 24]} />
            </mesh>

            {value > RING_THRESHOLD && (
              <mesh rotation-x={Math.PI / 2.3}>
                <ringGeometry args={[1.4, 2.1, 64]} />
                <meshStandardMaterial color={feature.color} side={THREE.DoubleSide} transparent opacity={0.45} />
              </mesh>
            )}
          </group>

          {highlighted && (
            <Html position={[0, size + 0.5, 0]} center pointerEvents="none">
              {/* pointerEvents="none": the label never blocks the mouse, which would end the hover */}
              <div className="scene-label">
                <span className="scene-label-number">{number}</span>
                {feature.label}
                {song && <span className="scene-label-value">{formatValue(feature.field, value)}</span>}
              </div>
            </Html>
          )}
        </group>
      </group>
    </group>
  );
}
