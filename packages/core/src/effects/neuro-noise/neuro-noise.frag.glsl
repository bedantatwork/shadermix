// neuro-noise — glowing neural-network veins that pulse and bend toward the cursor
// Author: Shadermix. License: MIT.
// Adapted from "Neuro Noise" by Ksenia Kondrashova — https://codepen.io/ksenia-k/pen/vYwgrWv
// Copyright (c) 2026 Ksenia Kondrashova, MIT License (full text in CREDITS.md). Her pen credits @zozuar's artwork.
// Shader math and constants are unchanged; only uniforms are renamed for the Shadermix runtime,
// and highp is used where available (15 octaves at growing scale lose detail in mediump on mobile).

#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;

uniform vec3 uColor;
uniform float uSpeed;
uniform float uMouseInfluence;

vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}

float neuro_shape(vec2 uv, float t, float p) {
  vec2 sine_acc = vec2(0.);
  vec2 res = vec2(0.);
  float scale = 8.;

  for (int j = 0; j < 15; j++) {
    uv = rotate(uv, 1.);
    sine_acc = rotate(sine_acc, 1.);
    vec2 layer = uv * scale + float(j) + sine_acc - t;
    sine_acc += sin(layer) + 2.4 * p;
    res += (.5 + .5 * cos(layer)) / scale;
    scale *= (1.2);
  }
  return res.x + res.y;
}

void main() {
  vec2 vUv = gl_FragCoord.xy / uResolution;
  float ratio = uResolution.x / uResolution.y;

  vec2 uv = .5 * vUv;
  uv.x *= ratio;

  vec2 pointer = vUv - uMouse;
  pointer.x *= ratio;
  float p = clamp(length(pointer), 0., 1.);
  p = .5 * pow(1. - p, 2.) * uMouseInfluence;

  float t = uTime * uSpeed; // original: .001 * ms

  float noise = neuro_shape(uv, t, p);

  noise = 1.2 * pow(noise, 3.);
  noise += pow(noise, 10.);
  noise = max(.0, noise - .5);
  noise *= (1. - length(vUv - .5));

  vec3 color = normalize(uColor) * noise;

  gl_FragColor = vec4(color, noise); // premultiplied: color <= alpha
}
