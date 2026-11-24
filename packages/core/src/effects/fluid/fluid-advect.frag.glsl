// fluid / advect — carries velocity along itself (semi-Lagrangian), then lets it fade
// Author: Shadermix. License: MIT. Original implementation — not derived from ShaderToy or React Bits.
// Credits: technique from Jos Stam, "Stable Fluids" (SIGGRAPH 1999).
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uVelocity;
uniform vec2 uTexel;
uniform float uDt;
uniform float uDecay;

void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec2 velocity = texture2D(uVelocity, uv).xy;
  // Velocity is stored in cells per second; step back along it to find what arrives here.
  vec2 from = uv - uDt * velocity * uTexel;
  gl_FragColor = vec4(texture2D(uVelocity, from).xy * uDecay, 0.0, 1.0);
}
