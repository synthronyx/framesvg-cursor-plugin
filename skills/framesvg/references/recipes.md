# Animated SVG recipes

Copy-paste patterns that render deterministically with Frame SVG.
Every recipe assumes a root `viewBox` matching the output aspect and a
matching render `duration`.

## Moving shape (SMIL)

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <rect width="640" height="360" fill="#0b1020"/>
  <circle cx="120" cy="180" r="40" fill="#f97316">
    <animate attributeName="cx" values="120;520;120" dur="4s" repeatCount="indefinite"/>
  </circle>
</svg>
```
Render with `duration: 4` (one full there-and-back loop).

## Fade and rise (CSS)

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <style>
    .card { animation: rise 1.2s ease-out both; }
    @keyframes rise {
      from { opacity: 0; transform: translateY(24px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  </style>
  <rect width="1280" height="720" fill="#0b1020"/>
  <g class="card">
    <rect x="440" y="260" width="400" height="200" rx="16" fill="#f97316"/>
  </g>
</svg>
```
`both` fill mode holds the end state; total timeline = 1.2s, so render
`duration: 1.2` or longer with holds designed in.

## Sequenced entrances (SMIL begin offsets)

Delay elements with `begin` so scenes build in order; give each element
static attributes equal to its first `values` entry so pre-begin frames
are correct.

```xml
<rect x="100" y="300" width="200" height="24" fill="#38bdf8">
  <animate attributeName="width" values="0;200" dur="1s" begin="0.5s" fill="freeze"/>
</rect>
```

## Infinite loop cut to clip length

`repeatCount="indefinite"` (SMIL) or `infinite` (CSS) never ends on its
own. Always pass the render `duration` explicitly — ideally an exact
multiple of the loop period so the cut lands on a clean loop point.

## Transparent PNG frame

Render `format: "png"`, `transparent: true`, draw no background rect,
and use `timestamps_ms` (REST API) when only specific frames are needed;
the fps multiplier does not apply to timestamped PNG requests.
