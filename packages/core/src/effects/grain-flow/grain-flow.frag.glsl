// grain-flow — a slow, silky multi-colour gradient with film grain that you stir with the cursor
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

// Colours arrive in sRGB (index.ts converts exactly), so blends match the picked hex values.
uniform vec3 uColorA; // deep
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uColorD; // highlight
uniform float uSpeed;
uniform float uScale;
uniform float uWarp;
uniform float uGrain;
uniform float uMouseInfluence;

vec2 hash2(vec2 p) {
  vec3 q = fract(p.xyx * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(dot(hash2(i), f), dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
             mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(hash2(i + 1.0), f - 1.0), u.x), u.y);
}

// 3 octaves, stretched to roughly 0..1
float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.55;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 3; i++) {
    s += a * gnoise(p);
    p = r * p * 2.02 + 7.3;
    a *= 0.5;
  }
  return clamp(s * 1.6 + 0.5, 0.0, 1.0);
}

void main() {
  float t = uTime * uSpeed * 0.12;
  float aspect = uResolution.x / uResolution.y;
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;

  // cursor stir: a soft local swirl around the pointer
  vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
  vec2 d = uv - m;
  float ang = uMouseInfluence * 2.2 * exp(-dot(d, d) * 5.0);
  float cs = cos(ang), sn = sin(ang);
  uv = m + mat2(cs, sn, -sn, cs) * d;

  vec2 p = uv * uScale;

  // two-level domain warp gives the silky, folded flow
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t * 0.8));
  vec2 r = vec2(fbm(p + uWarp * 3.0 * q + vec2(1.7, 9.2) + t * 1.3),
                fbm(p + uWarp * 3.0 * q + vec2(8.3, 2.8) - t * 1.1));
  float f = fbm(p + uWarp * 3.0 * r);

  vec3 A = uColorA, B = uColorB, C = uColorC, D = uColorD;
  vec3 col = mix(A, B, smoothstep(0.2, 0.65, f));
  col = mix(col, C, smoothstep(0.35, 0.85, r.x));
  col = mix(col, D, smoothstep(0.55, 0.95, f * q.y + 0.2) * 0.9);
  col = mix(col, A, smoothstep(0.45, 0.05, r.y) * 0.75); // deep pools

  // film grain (per device pixel, re-rolled each frame)
  vec2 gp = gl_FragCoord.xy + floor(fract(uTime * 7.0) * 64.0) * vec2(17.0, 31.0);
  float g = hash2(gp).x;
  col += g * uGrain * 0.18;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0); // full-bleed fill
}
