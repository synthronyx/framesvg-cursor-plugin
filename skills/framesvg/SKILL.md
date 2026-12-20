---
name: framesvg
description: >-
  Author clean SMIL and CSS animated SVGs and render them to MP4 or PNG
  video with Frame SVG. Use when the user wants an animated SVG turned
  into a video, a looping animation clip, or asks about Frame SVG plans,
  resolution, frame rate, or wallet balance.
---

# Frame SVG — animated SVG to video

Use the Frame SVG MCP tools:

- `render_svg` — render SVG markup to MP4 (default) or PNG frames.
- `list_plans` — plans, prices, and limits.
- `get_usage` — the signed-in account's plan, wallet balance (₹/$), and caps.

Call `get_usage` before choosing output settings so resolution and frame
rate stay within the account's plan (Starter: up to 1920×1080; Growth:
up to 3840×2160 / 4K).

## Authoring rules for renderable SVGs

Write self-contained SMIL + CSS only. No JavaScript, no external fonts,
images, or stylesheets — embed everything in the SVG itself.

### Canvas and viewBox

- Always set `viewBox` matching the intended aspect ratio, e.g.
  `viewBox="0 0 1280 720"` for 16:9, `0 0 1080 1080` for square,
  `0 0 1080 1920` for portrait.
- Keep the viewBox aspect equal to the requested output aspect; the
  renderer scales the viewBox into the output size.
- If you omit `width`/`height` in the render call, output size is
  inferred from the viewBox. Passing only `width` scales proportionally.
- For MP4, output `width` and `height` must be **even** numbers.

### Timeline and duration

- The render `duration` (seconds) is the clip length. Design the
  animation timeline to fill exactly that length: the longest ending
  animation defines the natural length, so pass `duration` explicitly
  whenever animations loop or run past their first iteration.
- Make the t=0 frame presentable: give animated elements static
  attributes matching their first keyframe (so frame 0 is never blank).

### SMIL animation

```xml
<circle cx="120" cy="180" r="40" fill="#f97316">
  <animate attributeName="cx" values="120;520" dur="2s" repeatCount="indefinite" />
</circle>
```

- `dur` accepts seconds (`2s`) or milliseconds (`500ms`).
- `repeatCount="indefinite"` loops forever: when rendering, always pass
  an explicit `duration` to cut the loop at the clip length you want.
- For a finite loop, the total runtime is `dur × repeatCount` (plus any
  `begin` offset). Make that sum equal the clip duration.
- With `values`, provide a matching `keyTimes` list (same count,
  normalized 0→1) when you need non-uniform pacing; otherwise values
  are evenly spaced. Use `calcMode="paced"` (default) or `"spline"`
  with `keySplines` for easing.
- `begin="1s"` delays an animation; the delayed element shows its
  static (first-frame) state before it starts.

### CSS animation

Use a `<style>` block and animate by class or id:

```xml
<style>
  .ball { animation: slide 2s linear infinite; }
  @keyframes slide {
    from { transform: translateX(0); }
    to   { transform: translateX(400px); }
  }
</style>
<circle class="ball" cx="120" cy="180" r="40" fill="#f97316" />
```

- CSS durations use the same units (`s` / `ms`); `infinite` loops —
  pair it with an explicit render `duration`, exactly like SMIL.
- Prefer animating `transform` and `opacity` (cheap, smooth) over
  layout properties.

### Background and transparency

- MP4 has no alpha channel: include a background `<rect>` if the video
  needs an opaque backdrop.
- For transparent output, render `format: "png"` with
  `transparent: true` and do not draw a background rect.

## Choosing render parameters

- `fps`: default 60, maximum 240. Frame rates above 60 are charged
  proportionally (120 FPS = ×2 price, 240 FPS = ×4) — use 60
  unless the motion is very fast.
- `width`/`height`: pixels, within the plan cap from `get_usage`.
  Cost scales by resolution tier (720p ×1, 1080p ×3, 4K ×6) on top of
  the per-minute rate; failed renders are never charged.
- Long renders (4K, high FPS, or long durations) are synchronous MCP
  calls with a 10-minute timeout. For longer jobs use the async REST
  API instead: `POST https://api.framesvg.dev/v1/render/jobs`, then
  poll `GET /v1/render/jobs/{id}` and download from
  `/v1/render/jobs/{id}/download`. See
  https://framesvg.dev/docs/api-reference

## Workflow

1. Write the self-contained animated SVG (viewBox + timeline rules above).
   Copy-paste patterns are in `references/recipes.md` (relative to this
   skill directory). When the SVG exists as a file, sanity-check it with
   `scripts/check-svg.mjs <file.svg>` before rendering.
2. Check `get_usage` if unsure about plan caps or wallet balance.
3. Call `render_svg` with the SVG markup and explicit `duration`,
   `width`, `height`, and `fps`.
4. Report the returned video and the cost charged (from `cost_charged`).

Try it free without an account in the playground at
https://framesvg.dev (720p, up to 10 seconds).
