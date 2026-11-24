// fluid / divergence — how much each cell is expanding or compressing
// Author: Shadermix. License: MIT. Original implementation — not derived from ShaderToy or React Bits.
// Credits: technique from Jos Stam, "Stable Fluids" (SIGGRAPH 1999).
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uVelocity;
uniform vec2 uTexel;

void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec2 center = texture2D(uVelocity, uv).xy;
  float left = texture2D(uVelocity, uv - vec2(uTexel.x, 0.0)).x;
  float right = texture2D(uVelocity, uv + vec2(uTexel.x, 0.0)).x;
  float bottom = texture2D(uVelocity, uv - vec2(0.0, uTexel.y)).y;
  float top = texture2D(uVelocity, uv + vec2(0.0, uTexel.y)).y;
  // Solid walls: flow into an edge is reflected back.
  if (uv.x - uTexel.x < 0.0) left = -center.x;
  if (uv.x + uTexel.x > 1.0) right = -center.x;
  if (uv.y - uTexel.y < 0.0) bottom = -center.y;
  if (uv.y + uTexel.y > 1.0) top = -center.y;
  gl_FragColor = vec4(0.5 * (right - left + top - bottom), 0.0, 0.0, 1.0);
}
