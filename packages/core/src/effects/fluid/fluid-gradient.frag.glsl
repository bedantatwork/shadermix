// fluid / gradient — subtracts the pressure gradient so the flow swirls instead of piling up
// Author: Shadermix. License: MIT. Original implementation — not derived from ShaderToy or React Bits.
// Credits: technique from Jos Stam, "Stable Fluids" (SIGGRAPH 1999).
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uVelocity;
uniform sampler2D uPressure;
uniform vec2 uTexel;

void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  float left = texture2D(uPressure, uv - vec2(uTexel.x, 0.0)).x;
  float right = texture2D(uPressure, uv + vec2(uTexel.x, 0.0)).x;
  float bottom = texture2D(uPressure, uv - vec2(0.0, uTexel.y)).x;
  float top = texture2D(uPressure, uv + vec2(0.0, uTexel.y)).x;
  vec2 velocity = texture2D(uVelocity, uv).xy - 0.5 * vec2(right - left, top - bottom);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
