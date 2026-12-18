# Frame SVG

Render animated SMIL and CSS SVGs into MP4 or PNG video from your agent.

## Use it

Paste an animated SVG (or ask the agent to write one) and say what you
want: a 10-second 720p MP4, a 4K clip at 120 FPS, or transparent PNG
frames. The bundled `framesvg` skill teaches the agent to write
renderable self-contained SVGs, and the Frame SVG MCP server exposes the
`render_svg`, `list_plans`, and `get_usage` tools. Connect the `framesvg`
server from the plugin when prompted and sign in through OAuth.

Try it free without an account in the playground at
https://framesvg.dev (720p, up to 10 seconds). Rendering through the API
requires a paid plan (Starter $5 / ₹499, Growth $15 / ₹1,499).

## Data

The plugin sends your SVG markup and render settings (width, height,
duration, FPS, output format) to the Frame SVG MCP server at
mcp.framesvg.dev, where they are processed to produce the video. The
plugin itself stores nothing; account data stays with your Frame SVG
account. See https://framesvg.dev/privacy and https://framesvg.dev/terms.
