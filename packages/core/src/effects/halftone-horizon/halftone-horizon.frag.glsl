// halftone-horizon — a glowing planet horizon printed as a living colour halftone
// Author: Shadermix. License: MIT. Original work — not derived from ShaderToy or React Bits.
// Hash: "hash without sine" by Dave Hoskins (MIT).

#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uPixelRatio; // canvas backing ratio, for CSS-pixel dot size

// Colours arrive as sRGB 0-1 (converted in index.ts) — the print look is mixed in sRGB.
uniform vec3 uColorA; // rim
uniform vec3 uColorB; // bright band
uniform vec3 uColorC; // cyan band
uniform vec3 uColorD; // blue
uniform vec3 uColorE; // deep
uniform vec3 uBackground;
uniform float uDotSize;
uniform float uHorizon;
uniform float uSpeed;
uniform float uMouseInfluence;

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), u.x), u.y);
}

float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return s;
}

// 4x4 ordered-dither threshold, built from the 2x2 pattern [0 2 / 3 1]
float bayer2(vec2 p) { p = mod(p, 2.0); return mod(2.0 * p.x + 3.0 * p.y, 4.0) * 0.25; }
float bayer4(vec2 p) { return bayer2(p) + bayer2(floor(p * 0.5)) * 0.25 + 0.03125; }

vec3 field(vec2 p, float aspect, float t, vec3 bg) {
  vec2 m = (uMouse - 0.5) * uMouseInfluence;
  float r = max(aspect, 1.0) * 1.35;
  vec2 c = vec2(aspect * (0.42 + m.x * 0.25), uHorizon + m.y * 0.12 - r);
  vec2 q = p - c;
  float d = r - length(q); // > 0 inside the planet

  // surface coordinates: around the limb and down into the planet
  float ang = atan(q.x, q.y);
  vec2 sp = vec2(ang * r * 1.3 + t * 0.035, d * 2.4);
  float cl = fbm(sp * 2.0 + vec2(0.0, t * 0.02));
  float cl2 = fbm(sp * 4.5 - vec2(t * 0.03, 0.0));
  float dd = d + (cl - 0.5) * 0.14;

  vec3 A = uColorA, B = uColorB, C = uColorC, D = uColorD, E = uColorE;

  // planet body: rim -> bright band -> cyan -> blue -> deep
  vec3 s = mix(A, B, smoothstep(0.0, 0.08, dd));
  s = mix(s, C, smoothstep(0.07, 0.22, dd));
  s = mix(s, D, smoothstep(0.2, 0.4, dd));
  s = mix(s, E, smoothstep(0.36, 0.7, dd));
  s *= 0.6 + 0.8 * cl2;

  // atmosphere: a hot rim haze fading into space
  float o = min(dd, 0.0);
  vec3 sky = bg + (A - bg) * (exp(o * 24.0) * 0.85 + exp(o * 9.0) * 0.06);

  // sparse stars
  vec2 st = p * 70.0;
  float h = hash(floor(st));
  sky += step(0.985, h) * smoothstep(0.35, 0.0, length(fract(st) - 0.5)) * (0.5 + 0.5 * sin(uTime * 1.3 + h * 50.0)) * 0.6;

  return mix(sky, s, smoothstep(-0.004, 0.012, dd));
}

void main() {
  vec2 R = uResolution;
  float t = uTime * uSpeed;
  vec3 bg = uBackground;

  float cell = max(1.0, floor(uDotSize * max(uPixelRatio, 1.0) + 0.5));
  vec2 id = floor(gl_FragCoord.xy / cell);
  vec2 p = (id + 0.5) * cell / R.y;
  vec3 col = clamp(field(p, R.x / R.y, t, bg), 0.0, 1.0);

  // per-channel ordered dither above the background; each channel uses a
  // shifted threshold so the inks separate into neighbouring coloured dots
  const float L = 3.0;
  vec3 span = max(1.0 - bg, 0.001);
  vec3 v = max(col - bg, 0.0) / span * L * 1.12;
  vec3 lo = floor(v);
  vec3 th = vec3(bayer4(id), bayer4(id + vec2(2.0, 1.0)), bayer4(id + vec2(1.0, 3.0)));
  vec3 ink = bg + min(lo + step(th, v - lo), L) / L * span;

  // square dot of dithered ink in each cell; the gap is a smooth, darker tone
  vec2 f = fract(gl_FragCoord.xy / cell) - 0.5;
  float dotMask = step(max(abs(f.x), abs(f.y)), 0.33);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  vec3 gap = bg + (col - bg) * mix(0.45, 0.95, smoothstep(0.45, 0.9, lum)); // highlights stay paper-white

  gl_FragColor = vec4(mix(gap, ink, dotMask), 1.0); // full-bleed fill
}
