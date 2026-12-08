// Flies the camera to a planet when one is clicked, follows it as it orbits,
// and flies back to the full view when "focused" is cleared.
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// The camera's starting spot: above and in front, far enough back to see every orbit
export const HOME_POSITION = [0, 12, 25];
const FOCUS_OFFSET = new THREE.Vector3(0, 1.5, 4); // where the camera sits relative to a focused planet
const FLY_SPEED = 3;                                // higher = faster flights

export default function CameraRig({ focused }) {
  // controls is the OrbitControls, available because of makeDefault
  const { camera, controls, scene } = useThree();
  const flying = useRef(true);

  // Reusable vectors, so we don't create new ones 60 times a second
  const goal = useMemo(() => new THREE.Vector3(), []);
  const cameraGoal = useMemo(() => new THREE.Vector3(), []);
  const moved = useMemo(() => new THREE.Vector3(), []);
  const home = useMemo(() => new THREE.Vector3(...HOME_POSITION), []);

  // A new planet (or none) was chosen: start a flight
  useEffect(() => {
    flying.current = true;
  }, [focused]);

  useFrame((state, delta) => {
    if (!controls) return;

    // Where to look: the focused planet's position in the world, or the sun at the center
    const planet = focused && scene.getObjectByName(focused);
    if (planet) planet.getWorldPosition(goal);
    else goal.set(0, 0, 0);

    if (flying.current) {
      // Ease the camera and the point it looks at toward their goals
      cameraGoal.copy(planet ? goal : home);
      if (planet) cameraGoal.add(FOCUS_OFFSET);
      const t = 1 - Math.exp(-FLY_SPEED * delta);
      camera.position.lerp(cameraGoal, t);
      controls.target.lerp(goal, t);
      if (camera.position.distanceTo(cameraGoal) < 0.05) flying.current = false; // arrived
    } else if (planet) {
      // Arrived: move the camera by however far the planet moved, so it stays in view
      // while you can still drag to look around it
      moved.copy(goal).sub(controls.target);
      camera.position.add(moved);
      controls.target.copy(goal);
    }
  });

  return null;
}
