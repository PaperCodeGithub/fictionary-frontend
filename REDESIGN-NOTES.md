# Fictionary visual redesign

This pass replaces the previous homepage composition with a new editorial/cinematic gothic experience: a left-aligned hero, abstract ornamental sigil artwork built in CSS, new section hierarchy, manifesto and feature links. The old homepage background image and character sprite are no longer used. Navigation is now a sticky editorial masthead on desktop and a full-height drawer on mobile.

The redesign intentionally avoids pixel fonts and legacy space/arcade background images. Existing route components and API request logic are retained; shared route surfaces are restyled through the global stylesheet. Existing power-up card artwork is retained because it is the actual GD-created content, not a legacy page background.

Animation uses CSS with reduced-motion support. Framer Motion is already a project dependency. GSAP/Three.js have not been added because dependency installation could not be verified in this environment; do not claim those libraries are active.

Run `npm ci`, `npm run lint`, and `npm run build` locally before deployment.
