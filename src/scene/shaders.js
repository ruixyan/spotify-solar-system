// Shader code shared by the planets and the nebula.
// Shaders are small programs that run on the graphics card for every pixel,
// written in GLSL (a C-like language) and passed to Three.js as text.

// Noise: smooth random values in 3D space. fbm() stacks several layers of
// noise at finer and finer scales, which looks like clouds or rock.
// hash() and noise() are adapted from Inigo Quilez, "Noise - value - 3D"
// (https://www.shadertoy.com/view/4sfGzS), MIT License.
export const NOISE_GLSL = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0, 0, 0)), hash(i + vec3(1, 0, 0)), f.x),
          mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
          mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }

  float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);
      p *= 2.02;
      amplitude *= 0.5;
    }
    return value;
  }
`;

// ---------- Planet surface ----------
// uRocky (acousticness): 0 = smooth gas-giant stripes, 1 = mottled rock.
// uStorm (energy): how swirly the stripes are and how fast they move.
// The sun is at the center of the scene, so light comes from the origin.
export const PLANET_VERTEX = /* glsl */ `
  varying vec3 vLocal;      // position on the planet, for the pattern
  varying vec3 vWorldPos;   // position in the scene, for lighting
  varying vec3 vWorldNormal;

  void main() {
    vLocal = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldPos = world.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const PLANET_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uRocky;
  uniform float uStorm;
  uniform float uTime;
  uniform float uSeed;
  uniform float uHighlight;

  varying vec3 vLocal;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  ${NOISE_GLSL}

  void main() {
    vec3 p = vLocal + uSeed; // seed: each planet gets its own pattern

    // Gas giant: horizontal bands, bent by noise. More energy = more swirl and motion.
    float swirl = fbm(p * 2.5 + vec3(uTime * 0.08 * uStorm, 0.0, 0.0)) * (1.0 + uStorm * 3.0);
    float bands = 0.5 + 0.5 * sin(vLocal.y * 14.0 + swirl * 4.0);
    bands = smoothstep(0.15, 0.85, bands); // sharpen the stripes

    // Rocky: patchy noise at a finer scale, plus darker "craters"
    float rock = fbm(p * 6.0);
    float craters = smoothstep(0.55, 0.68, fbm(p * 9.0 + 3.0));
    float rocky = smoothstep(0.25, 0.75, rock) - craters * 0.45;

    // Blend the two patterns by acousticness, then shade the planet's color with it.
    // clamp keeps it between 0 and 1: the craters can push it below 0, and a negative
    // color turns into NaN (not a number) later, which Bloom spreads as flashing black squares.
    float pattern = clamp(mix(bands, rocky, uRocky), 0.0, 1.0);
    vec3 color = uColor * (0.3 + 1.0 * pattern);

    // Light from the sun at the center: bright facing it, dark facing away
    vec3 toSun = normalize(-vWorldPos);
    float light = max(dot(normalize(vWorldNormal), toSun), 0.0);
    color *= 0.12 + light * 1.1;

    // Glow a little when hovered or selected
    color += uColor * uHighlight * 0.35;

    gl_FragColor = vec4(max(color, 0.0), 1.0); // never negative, for the same reason
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// ---------- Atmosphere ----------
// A slightly bigger sphere that is see-through in the middle and bright at
// the edges (a "fresnel" or rim glow), like light caught in an atmosphere.
export const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 viewPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-viewPos.xyz);
    gl_Position = projectionMatrix * viewPos;
  }
`;

export const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;

  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    // 0 where the surface faces the camera, 1 at the edges.
    // clamp matters: rounding can make dot() come out a hair above 1, which makes rim
    // slightly negative, and pow() of a negative number is NaN (not a number).
    // Bloom then spreads those broken pixels as flashing black squares.
    float rim = clamp(1.0 - dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    // Strongest just inside the edge, fading to nothing at the outline,
    // so it reads as a soft haze instead of a hard bubble
    float glow = pow(rim, 2.5) * (1.0 - smoothstep(0.82, 1.0, rim)) * uStrength;
    gl_FragColor = vec4(uColor * glow, glow);
    #include <colorspace_fragment>
  }
`;

// ---------- Nebula ----------
// Drawn on the inside of a huge sphere around the scene. Two colors (from the
// song's key) are mixed with cloudy noise, densest along the orbit plane.
export const NEBULA_VERTEX = /* glsl */ `
  varying vec3 vDir;

  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const NEBULA_FRAGMENT = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uTime;

  varying vec3 vDir;

  ${NOISE_GLSL}

  void main() {
    vec3 drift = vec3(uTime * 0.004, 0.0, uTime * 0.003);
    float shape = fbm(vDir * 2.2 + drift);
    float detail = fbm(vDir * 5.0 - drift + shape * 1.5);
    float clouds = smoothstep(0.35, 0.85, detail);

    // Brighter near the orbit plane, like the band of the Milky Way
    float band = 0.35 + 0.65 * (1.0 - abs(vDir.y));

    vec3 color = mix(uColorA, uColorB, shape) * clouds * band * 0.2;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;
