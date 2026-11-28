# VN Motion — instructions for coding agents
Purpose: choose and reuse original motion components for VN Bueno projects. This is a reference library, not a required customer-facing application.
1. Read public/catalog.json and select exact IDs based on intent, brand, device and context. Read source URLs and docs/INTEGRATION.md. Do not scrape or copy external references.
2. For "animação do kart", select motion-kart-chase. For "carreta" with a realistic appearance, prefer motion-photo-sequence using client-provided photos, or actual footage / a licensed photorealistic 3D model if the user needs independent vehicle movement. The low-poly motion-truck-logistics was rejected for Mondel; use it only for explicitly stylized concepts. For "rotas no globo", select motion-globe-route. The kart predecessor was positively reviewed by the owner; do not assert this new adaptation or others are approved.
3. Import/copy the required modules into the target repo at a pinned commit, retain provenance, avoid external CDN runtime. Respect target CSP and dependency lockfile. Use existing brand palette and language. Keep original content, CTA and SEO.
4. Prefer CSS/SVG for small motion; native WebGL for cinematic transport; Three.js only when necessary. Do not autoplay audio; respect prefers-reduced-motion, pause offscreen, clean up on unmount, use static fallback. Never call performance ratings benchmark results.
5. Implement on a branch; test build, lint, automated tests and real device when available. Do not change production/main without authorization. Report actual validation and limitations. Do not claim exact real routes, fleet models or company facts from procedural scenes.
6. For every new effect, update catalog and tests; record user approval only if explicit.

Readability: on mobile, place text on an opaque high-contrast panel separate from the photograph; avoid fixed overlays and clipped text. Keep manual navigation and short-viewport fallback.

For premium immersive scenes prefer continuous camera, soft shader-based transition and synchronized editorial timing instead of extra widgets. Use motion-cinematic-dissolve for two real authorized images. Benchmark mobile and desktop separately. Use high-contrast graduated overlay only where needed; do not duplicate the same layout across clients. No copying third-party source or assets.
