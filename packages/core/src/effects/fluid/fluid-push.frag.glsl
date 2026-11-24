// fluid / push — adds force from the cursor and the idle drift as soft round impulses
// Author: Shadermix. License: MIT. Original implementation — not derived from ShaderToy or React Bits.
// Credits: technique from Jos Stam, "Stable Fluids" (SIGGRAPH 1999).
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uVelocity;
uniform vec2 uTexel;
uniform float uAspect;
uniform float uRadius;
uniform vec2 uPointA;
uniform vec2 uForceA;
uniform vec2 uPointB;
uniform vec2 uForceB;

vec2 push(vec2 uv, vec2 point, vec2 force) {
  vec2 d = uv - point;
  d.x *= uAspect;
  return force * exp(-dot(d, d) / (uRadius * uRadius));
}

void main() {
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec2 velocity = texture2D(uVelocity, uv).xy;
  velocity += push(uv, uPointA, uForceA) + push(uv, uPointB, uForceB);
  gl_FragColor = vec4(velocity, 0.0, 1.0);
}
