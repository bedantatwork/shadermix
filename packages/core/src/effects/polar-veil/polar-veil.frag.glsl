// polar-veil — layered aurora curtains of fluted light rays rising from any edge, with stars and ice glints
// Author: Shadermix. License: MIT.
// Adapted from "Aurora Borealis" by Alexander Nemankov (MIT, full text in CREDITS.md): the curtain striation,
// noise-texture and altitude colour-grading formulas, reworked from a three.js 3D scene into one 2D pass.
// Simplex noise: Ian McEwan, Ashima Arts / Stefan Gustavson (MIT). Hash: Dave Hoskins (MIT).

#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float uTime;
uniform vec2 uResolution;

uniform vec3 uColorA; // base (at the source edge)
uniform vec3 uColorB; // lower band
uniform vec3 uColorC; // upper band
uniform vec3 uColorD; // tips
uniform vec3 uColorE; // hot core, stars
uniform float uDirection; // 0 bottom, 1 top, 2 left, 3 right

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  vec2 R = uResolution;
  vec2 px = gl_FragCoord.xy;
  float m = min(R.x, R.y);
  float T = uTime * 0.7; // original speed multiplier

  // curtain space: .x runs along the source edge, .y rises away from it
  vec2 cs;
  float along;
  if (uDirection < 0.5)      { cs = px;                       along = R.x; }
  else if (uDirection < 1.5) { cs = vec2(px.x, R.y - px.y);   along = R.x; }
  else if (uDirection < 2.5) { cs = vec2(px.y, px.x);         along = R.y; }
  else                       { cs = vec2(px.y, R.x - px.x);   along = R.y; }
  float v = cs.y / m;
  float x = (cs.x - 0.5 * along) / m / (1.0 + v * 0.35); // rays converge slightly with height

  float tn = T * 0.65; // original noise speed
  vec3 col = vec3(0.0);

  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float depth = fi * 0.25;
    float lx = x * (1.0 + depth * 0.6) + fi * 1.37;
    lx += 0.06 * sin(lx * 2.8 + T * 0.3 + fi * 0.9) + 0.025 * cos(lx * 5.5 - T * 0.21 + fi);

    float reach = max(0.12, mix(0.9, 0.55, depth) + 0.3 * sin(lx * 1.3 + T * 0.12 + fi * 2.1) + 0.14 * sin(lx * 3.1 - T * 0.17 + fi));
    float a = v / reach * 0.86 + 0.12; // altitude along this curtain

    // fluted rays (striation formula from the original)
    float rayDistort = snoise(vec2(lx * 4.0, tn * 0.15 + fi * 0.7)) * 2.2;
    float ray1 = sin(lx * 22.0 + rayDistort);
    float ray2 = sin(lx * 48.0 - tn * 0.4);
    float stri = pow(ray1 * 0.5 + 0.5, 2.2) * 0.65 + pow(ray2 * 0.5 + 0.5, 2.8) * 0.35;

    // scrolling curtain texture
    float n1 = snoise(vec2(lx * 1.6, a * 0.9 - tn * 0.65 + fi * 0.35)) * 0.5 + 0.5;
    float n2 = snoise(vec2(lx * 4.4 + tn * 0.2, a * 1.8 - tn * 1.1)) * 0.5 + 0.5;
    float tex = n1 * 0.65 + n2 * 0.35;

    float I = smoothstep(1.0, 0.42, a) * (stri * 0.7 + 0.3) * (tex * 0.9 + 0.15);
    I = pow(max(0.0, I), 1.25);

    vec3 c = mix(uColorA, uColorB, smoothstep(0.0, 0.36, a));
    c = mix(c, uColorC, smoothstep(0.3, 0.72, a));
    c = mix(c, uColorD, smoothstep(0.65, 0.96, a));
    float peak = pow(I, 2.4);
    c = mix(c, uColorE, peak * 0.5);

    float w = mix(1.0, 0.5, depth);
    col += c * (I * 1.35 + peak * 1.6) * 1.35 * clamp(I * 0.8, 0.0, 1.0) * w;
    col += c * smoothstep(1.15, 0.0, a) * tex * 0.07 * w; // soft bloom
  }

  // stars
  vec2 sp = px / m * 55.0;
  vec2 id = floor(sp);
  float h = hash(id);
  vec2 off = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
  float star = smoothstep(0.09, 0.0, length(fract(sp) - 0.5 - off * 0.6)) * step(0.9, h);
  star *= (0.5 + 0.5 * sin(uTime * (1.0 + 3.5 * hash(id + 1.9)) + h * 40.0)) * (h - 0.88) * 9.0;
  col += uColorE * star;

  // drifting ice glints with a cross flare
  vec2 gp = px / m * 14.0 + vec2(sin(T * 0.25) * 0.6, T * 0.12);
  vec2 gid = floor(gp);
  float gh = hash(gid + 11.3);
  vec2 gf = fract(gp) - 0.5 - (vec2(hash(gid + 5.2), hash(gid + 9.4)) - 0.5) * 0.5;
  float glint = pow(sin(uTime * 3.5 * 0.7 + gh * 6.28) * 0.5 + 0.5, 3.0);
  float dot0 = smoothstep(0.05, 0.0, length(gf));
  float cross = smoothstep(0.012, 0.0, abs(gf.x)) * smoothstep(0.16, 0.0, abs(gf.y))
              + smoothstep(0.012, 0.0, abs(gf.y)) * smoothstep(0.16, 0.0, abs(gf.x));
  col += mix(uColorB, uColorE, glint) * (dot0 * 1.2 + cross * glint * 0.8) * step(0.86, gh) * (0.4 + glint);

  // film grain on the light, then the original levels (max input 0.875, gamma 1.05)
  float lum = max(col.r, max(col.g, col.b));
  col += (hash(px + fract(uTime) * 157.0) - 0.5) * 0.07 * min(lum, 1.0);
  col = pow(clamp(col / 0.875, 0.0, 1.0), vec3(1.0 / 1.05));

  float alpha = max(col.r, max(col.g, col.b));
  gl_FragColor = vec4(col, alpha); // premultiplied
}
