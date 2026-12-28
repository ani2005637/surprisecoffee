# Surprise Coffee website: project rules
## Goal
Rebuild surprisecoffee.in as a 3D, scroll-animated site. Look and motion follow reference/reference-video.mp4; layout follows reference/design-mockup.pdf; words come from content/content.md.
## Content rules
1. Use text from content/content.md word for word. Do not rewrite, shorten, translate or add claims.
2. Never invent prices, reviews, names, certificates or offers. If something is missing, ask me.
3. SECURITY: the old site has injected casino and betting spam. Never copy its HTML, scripts, links or plugins. Download only the image files listed in content.md.
## Design rules
- Colours: espresso #1B0E07, roast #5A341C, cream #F3E6CC, gold #D6A552.
- Fonts: Lora (headings), Poppins (text), loaded with next/font.
- Cinematic warm lighting, soft shadows, generous space, one main 3D object per section.
## 3D and motion rules
- One persistent WebGL canvas; GSAP ScrollTrigger drives it; Lenis smooths scroll. Animate refs, not React state, per frame.
- Models as .glb with Draco/meshopt, textures 2048 px or less. Lazy-load below the first screen.
- Device pixel ratio capped at 2. Pause rendering when the tab is hidden.
- Respect prefers-reduced-motion and give a static image fallback when WebGL is unavailable.
- Text is real HTML, never baked into the canvas or images.
## Quality rules
- TypeScript strict, small components, mobile first (360 px upward).
- Targets: LCP under 2.5 s, CLS under 0.1, 45+ fps on a mid-range phone, Lighthouse 90+ for SEO and accessibility.
- Alt text on images, keyboard navigation, visible focus.
## Commerce and safety
- Do not build custom card handling. Cart and checkout use a trusted platform (WooCommerce, Shopify or Razorpay checkout): ask me which before coding it.
- Keys only in .env.local; never commit them.
- Ask before spending Higgsfield credits, deploying, deleting files or changing DNS.
## Working method
Plan first and wait for approval. Build one section at a time, run it in the browser, send a screenshot, then continue.
