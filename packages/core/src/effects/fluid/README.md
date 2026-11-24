# Fluid

A glowing liquid that swirls under the cursor, coloured by how fast it flows.
When nobody is moving the cursor, it drifts on its own.

```html
<div sm-effect="fluid" sm-colors="#3d3dff, #8b6cff, #5ef0ff"></div>
```

**How it works:** a small "stable fluids" solver (Jos Stam, SIGGRAPH 1999) on
half-float render targets. Each frame: advect velocity → add cursor force →
divergence → pressure (Jacobi, `iterations` steps) → subtract the gradient →
colour each pixel by flow speed (slow → `colors[0]`, fast → `colors[2]`).

**Cost:** `iterations + 5` passes per frame at `resolution` × CSS size. This is the
heaviest effect in the library, so use one per page. It needs half-float render
targets. Where the GPU lacks them, it shows the CSS fallback gradient.

**Pointer:** it reads the cursor from `window`, so it reacts even under page content.
With reduced motion, it renders one settled frame.

Original implementation, MIT. Not derived from ShaderToy or React Bits.
