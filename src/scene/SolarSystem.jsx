// The 3D scene. <Canvas> sets up the Three.js scene, camera and renderer
// for you, and everything inside it is a 3D object instead of HTML.
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars, useCursor } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";
import { PLANET_FEATURES } from "../modules/features";
import Sun from "./Sun";
import Planet from "./Planet";
import AsteroidBelt from "./AsteroidBelt";
import Nebula from "./Nebula";
import CameraRig, { HOME_POSITION } from "./CameraRig";

// hovered: what the mouse is over ("sun", a field like "energy", or null).
// It lives in App so the HUD's focus panel can show it too.
export default function SolarSystem({ song, focused, onFocus, hovered, onHover }) {
  useCursor(hovered !== null); // pointer cursor while over the sun or a planet

  const tempo = song?.tempo || 60;   // 60 BPM until a song loads
  const minor = song?.mode === 0;
  const paused = hovered !== null;   // orbits hold still while hovering

  return (
    <div className="canvas-wrap">
      <Canvas camera={{ position: HOME_POSITION, fov: 50 }}>
        <color attach="background" args={["#070609"]} />

        {/* Light: the sun lights the planets, plus a little everywhere so dark sides aren't black */}
        <ambientLight intensity={0.25} />

        {/* The sky: clouds colored by the song's key */}
        <Nebula song={song} />

        {/* Background stars from drei; they twinkle faster for more danceable songs */}
        <Stars radius={100} depth={50} count={4000} factor={4} fade speed={0.5 + (song?.danceability ?? 0.2) * 3} />

        {/* A faint polar grid on the orbit plane, like an observatory chart */}
        <polarGridHelper args={[15, 12, 10, 96, "#1c1b24", "#121119"]} />

        <Sun song={song} hovered={hovered === "sun"} onHover={onHover} onSelect={onFocus} />

        {PLANET_FEATURES.map((feature, i) => (
          <Planet
            key={feature.field}
            feature={feature}
            index={i}
            song={song}
            tempo={tempo}
            minor={minor}
            paused={paused}
            hovered={hovered === feature.field}
            focused={focused === feature.field}
            onHover={onHover}
            onSelect={onFocus}
          />
        ))}

        <AsteroidBelt loudness={song?.loudness ?? -12} tempo={tempo} paused={paused} />

        {/* Drag to turn, scroll to zoom. makeDefault lets CameraRig reach it. */}
        <OrbitControls makeDefault enableDamping minDistance={2} maxDistance={60} />
        <CameraRig focused={focused} />

        {/* Finishing effects. Bloom makes bright things (the sun) glow. */}
        <EffectComposer>
          <Bloom mipmapBlur luminanceThreshold={0.25} intensity={1.1} />
          {/* Darker edges and a little film grain, like looking through an instrument */}
          <Vignette offset={0.3} darkness={0.7} />
          <Noise opacity={0.06} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
