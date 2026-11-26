// silk-lines — dense fine lines warped like silk, lit by a drifting band of light
// Author: Shadermix. License: MIT. Original work — not derived from ShaderToy or React Bits.
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uSpeed;
uniform float uColorSpeed;
uniform float uLineCount;
uniform float uLineWidth;
uniform float uGlow;
uniform float uWarp;
uniform float uRotation;
uniform float uMouseInfluence;
uniform float uPixelRatio;

vec3 palette(float s) {
  s = fract(s) * 3.0;
  if (s < 1.0) return mix(uColorA, uColorB, s);
  if (s < 2.0) return mix(uColorB, uColorC, s - 1.0);
  return mix(uColorC, uColorA, s - 2.0);
}

void main() {
  float a = radians(uRotation);
  mat2 rot = mat2(cos(a), sin(a), -sin(a), cos(a));
  float aspect = uResolution.x / uResolution.y;
  vec2 p = rot * ((gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y);
  vec2 m = rot * ((uMouse - 0.5) * vec2(aspect, 1.0));
  float t = uTime * uSpeed;

  // Line field: v = p.y plus a warp. The warp also depends on p.y, so spacing
  // breathes in and out across the field (the "silk" folds).
  float w1 = p.x * 1.1 + t;
  float w2 = p.x * 2.1 - t * 0.7 + p.y * 2.4;
  float v = p.y + uWarp * (0.2 * sin(w1) + 0.09 * sin(w2));
  float dvdx = uWarp * (0.22 * cos(w1) + 0.189 * cos(w2));
  float dvdy = 1.0 + uWarp * 0.216 * cos(w2);
  float grad = length(vec2(dvdx, dvdy));

  // Distance to the nearest line in device pixels, for crisp 1-2px lines.
  float f = v * uLineCount;
  float distPx = abs(fract(f) - 0.5) / (uLineCount * grad) * uResolution.y;
  float halfW = 0.5 * uLineWidth * uPixelRatio;
  float line = 1.0 - smoothstep(halfW - 0.6, halfW + 0.6, distPx);
  float bloom = exp(-distPx / (halfW * 4.0 + 1.0)) * uGlow * 0.55;

  // A broad band of light drifting along the folds, plus a faint base so the
  // lines still read in the shadows. The cursor adds a soft hot spot.
  float bandCentre = 0.12 * sin(p.x * 0.8 - t * 0.6) + 0.05 * sin(p.x * 1.9 + t * 0.4);
  float light = exp(-pow((v - bandCentre) / 0.22, 2.0));
  light += uMouseInfluence * exp(-dot(p - m, p - m) * 6.0);
  light = 0.1 + 1.3 * clamp(light, 0.0, 1.2);

  vec3 col = palette(p.x * 0.25 + v * 0.35 + uTime * uColorSpeed * 0.05);
  col = mix(col, vec3(1.0), 0.75 * clamp(light - 0.5, 0.0, 1.0));

  float intensity = clamp((line + bloom) * light, 0.0, 1.0);
  // The GL context uses premultipliedAlpha: true.
  gl_FragColor = vec4(col * intensity, intensity);
}
