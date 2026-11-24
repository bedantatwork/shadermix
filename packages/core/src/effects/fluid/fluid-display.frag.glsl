// fluid / display — colours the flow by its speed: still is clear, slow → mid → fast colours
// Author: Shadermix. License: MIT. Original implementation — not derived from ShaderToy or React Bits.
// Credits: technique from Jos Stam, "Stable Fluids" (SIGGRAPH 1999).
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uVelocity;
uniform vec2 uResolution;
uniform float uSpeedScale;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float speed = length(texture2D(uVelocity, uv).xy) * uSpeedScale;
  // Soft saturation: any speed maps into 0–1 without a hard clip.
  float t = 1.0 - exp(-speed);
  vec3 color = mix(uColorA, uColorB, smoothstep(0.0, 0.5, t));
  color = mix(color, uColorC, smoothstep(0.5, 1.0, t));
  float alpha = smoothstep(0.02, 0.55, t);
  // The GL context uses premultipliedAlpha: true — premultiply before output.
  gl_FragColor = vec4(color * alpha, alpha);
}
