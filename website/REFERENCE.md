# Website reference

[package-landing-docs](https://github.com/samline/package-landing-docs) owns the shared design, components and behavior. Follow its [adaptation guide](https://github.com/samline/package-landing-docs/blob/main/ADAPTATION.md). Use this package for API behavior, examples, integration details and branding.

Run `bun run check:design` from this website directory. The local `design-reference.json` records the template baseline and reviewed fingerprints. Compare changes with the current template and verify Home, Examples and Docs before updating any fingerprint. Keep common fixes in the template first.

## Starter-specific adaptations

The website stays under `website/` so the starter remains at the repository root. Use the CLI install command in social artwork and real CLI recipes with ToolCommands. Keep generated API articles and avoid browser-only packaging claims. The local formatter accounts for punctuation in source fingerprints. Preserve wrapping in the footer, the stacked mobile RuntimeItem and long Hero descriptions at enlarged text sizes.

The catalog uses Ticker with inert clones, playback controls and reduced-motion navigation. Keep the row scrollable without JavaScript. Package SVGs share a 240 × 132 viewBox and section-owned colors. Avoid IDs and fragment references in repeated inline art. Retain the MIT notice and the decorative aria-hidden wrapper.
