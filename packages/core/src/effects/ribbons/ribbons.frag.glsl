// ribbons — soft glowing light ribbons that bend and sweep across the canvas
// Author: Shadermix. License: MIT. Original work — not derived from ShaderToy or React Bits.
precision mediump float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uSpeed;
uniform float uCount;
uniform float uThickness;
uniform float uBend;
uniform float uSoftness;
uniform float uRotation;
uniform float uGrain;
uniform float uMouseInfluence;

const int MAX_RIBBONS = 5;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 palette(float s) {
  s = clamp(s, 0.0, 1.0);
  return s < 0.5 ? mix(uColorA, uColorB, s * 2.0) : mix(uColorB, uColorC, s * 2.0 - 1.0);
}

mat2 rotate(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

void main() {
  float aspect = uResolution.x / uResolution.y;
  mat2 rot = rotate(radians(uRotation));
  // Centred, height-normalised coordinates, rotated so ribbons run along x.
  vec2 p = rot * ((gl_FragCoord.xy - 0.5 * uResolution.xy) / uResolution.y);
  vec2 m = rot * ((uMouse - 0.5) * vec2(aspect, 1.0));

  float t = uTime * uSpeed;
  float sharp = mix(4.0, 1.3, clamp(uSoftness, 0.0, 1.0));
  vec3 acc = vec3(0.0);

  for (int i = 0; i < MAX_RIBBONS; i++) {
    float fi = float(i);
    if (fi >= uCount) break;
    float ph = fi * 1.7 + 0.4;

    // Centre line: a slow S-bend made of two drifting sine waves.
    float a1 = p.x * 0.95 + t * 0.5 + ph;
    float a2 = p.x * 2.1 - t * 0.35 + ph * 1.3;
    float centre = (fi - (uCount - 1.0) * 0.5) * 0.5;
    centre += uBend * (0.3 * sin(a1) + 0.07 * sin(a2));
    float slope = uBend * (0.285 * cos(a1) + 0.147 * cos(a2));

    // The cursor pulls the nearest stretch of each ribbon towards it.
    float pull = exp(-(p.x - m.x) * (p.x - m.x) * 5.0) * uMouseInfluence;
    centre = mix(centre, m.y, pull * 0.45);

    // Perpendicular distance, so the ribbon keeps an even width through bends.
    float width = uThickness * (0.75 + 0.35 * sin(p.x * 0.9 + t * 0.5 + ph));
    float n = (p.y - centre) / (sqrt(1.0 + slope * slope) * width);

    float body = exp(-pow(abs(n) * 1.3, sharp));
    // A wide, faint halo so each ribbon glows into the dark around it.
    float halo = exp(-abs(n) * 0.9) * 0.18;
    // A brighter rim on one edge that swaps sides as the ribbon twists.
    float side = sin(p.x * 1.1 + t * 0.3 + ph * 2.1);
    float rim = exp(-pow((n - 0.4 * side) * 2.4, 2.0));

    vec3 col = palette(0.5 + 0.5 * sin(p.x * 0.8 + t * 0.35 + ph));
    acc += col * (body * 0.75 + halo) + mix(col, vec3(1.0), 0.35) * rim * body * 0.7;
  }

  // Soft tone curve keeps overlaps bright without clipping to white.
  vec3 color = 1.0 - exp(-acc * 1.3);
  float alpha = clamp(max(color.r, max(color.g, color.b)), 0.0, 1.0);

  float g = hash(gl_FragCoord.xy + fract(uTime * 7.3) * 113.0) - 0.5;
  color = clamp(color + g * uGrain * alpha, 0.0, 1.0);

  // The GL context uses premultipliedAlpha: true — color is already black-based.
  gl_FragColor = vec4(color, alpha);
}
