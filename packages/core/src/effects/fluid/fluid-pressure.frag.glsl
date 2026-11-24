// fluid / pressure — one Jacobi relaxation step toward a divergence-free field
// Author: Shadermix. License: MIT. Original implementation — not derived from ShaderToy or React Bits.
// Credits: technique from Jos Stam, "Stable Fluids" (SIGGRAPH 1999).
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;

void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  float left = texture2D(uPressure, uv - vec2(uTexel.x, 0.0)).x;
  float right = texture2D(uPressure, uv + vec2(uTexel.x, 0.0)).x;
  float bottom = texture2D(uPressure, uv - vec2(0.0, uTexel.y)).x;
  float top = texture2D(uPressure, uv + vec2(0.0, uTexel.y)).x;
  float divergence = texture2D(uDivergence, uv).x;
  gl_FragColor = vec4((left + right + bottom + top - divergence) * 0.25, 0.0, 0.0, 1.0);
}
