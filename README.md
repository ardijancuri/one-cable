# One Cable

A responsive catalogue built with React, TypeScript and Vite. English is the initial language. Macedonian and Albanian are available in the header. The browser remembers the visitor’s language choice.

## Run locally

Use Node.js 22.20 or later and npm. From the project folder run `npm ci` and `npm run dev`. Use `npm run build` to type-check and compile, then `npm run preview` to serve the resulting build locally.

The contents of `dist` can be served from the root of a static web host. Product links use URL fragments, so no special route handling is needed. For example, `/#product/NYM-J/3x2.5` opens the 3 × 2.5 mm² installation cable.

## Catalogue and contact

Update product sizes, copy, contacts, map links and tour entries in [src/catalog.ts](src/catalog.ts). The expanded tour uses schematic icons from [src/Machine.tsx](src/Machine.tsx). [src/Markets.tsx](src/Markets.tsx) contains the translated market names and illustrative routes. The map opens without route lines. Hover, keyboard focus or a tap reveals a single connection from Skopje. A second tap on the pinned market clears the route. The local SVG map uses no tracking, API key or external tiles.

The three hero products are modelled locally in [src/cable](src/cable) using WebGL 2. The jacket enters from the right on load and stays in place for slide changes. The exposed cores retract into its bore, then the new conductors extend. The H07V-K and H05VV-F copper strands follow helical paths while the solid NYY-J cores extend straight out of the individual insulators. The renderer stops when the animation finishes. With reduced motion enabled the cable appears immediately and the factory tour starts paused. Without WebGL, or if its context is lost, the carousel uses the catalogue images.

The 37 legacy listings comprise 10 NYM-J, 10 H05VV-F, 6 NYY-J, 5 H07V-K, 5 H07V-U and 1 PVC granulate entry. They are grouped by family. The size selector updates the exact core count, area, URL and quote. Search accepts decimal commas, decimal points, × or x.

Requests open addressed email drafts. A copy option supports webmail. Visitors send messages themselves. The website has no database, stored enquiry records or outbound email service. The old catalogue lists prices on request. Several legacy pages lack ratings and some flexible cable pages contain inconsistent electrical data. The site directs technical sheet requests to the factory. Confirm ratings and certifications with One Cable before adding any to the site.

## Sources and credits

- [Legacy One Cable site](https://www.onecable.mk/) supplied the original [logo](https://www.onecable.mk/images/thumbs/0000005_TREE%20COLORS%20model%20white.jpeg) and the [PVC granulate photo](https://www.onecable.mk/granulate). The header pairs the original wordmark with a compact vector adaptation of its central copper emblem. The original image is in `public/brand/one-cable.jpeg`.
- [Company background](https://www.onecable.mk/about-us) and [contact details](https://www.onecable.mk/contactus) supplied the founding year, Saraj address, contact channels, conductor material, sensor monitoring and production capacities. The capacities refer to the machines, not stock availability.
- The product ranges follow [installation cables](https://www.onecable.mk/cables-2), [flexible cables](https://www.onecable.mk/fireproof-cables), [underground cables](https://www.onecable.mk/waterproof-cables), [stranded wires](https://www.onecable.mk/pfh07v-k), [solid wires](https://www.onecable.mk/ph07v-u) and [PVC granulate](https://www.onecable.mk/pvc-granulate). The legacy English URLs use historical slugs.
- [One Cable FJ’s Google business listing](https://share.google/CrPuDmjAL2dOKUFWg) supplied the [map pin](https://www.google.com/maps?cid=13427010675738854051) and confirmed the first phone number. Five machinery photographs from that profile are credited to [Halis Öztütk](https://www.google.com/maps/contrib/113647705229244563151), February 2025. They show copper winding equipment, extrusion equipment, an extrusion head, the production line and controls. The warehouse photograph came from the [City of Skopje’s report on the factory opening](https://skopje.gov.mk/mk/vesti/2019/16092021_otvaranje_nova_fabrika_za_kabli/).
- The 1440 × 960 factory front photo was provided by the client. All seven JPEGs in `public/factory` are unchanged source images. Cropping is handled by CSS.
- [Artwork and generation prompts](ARTWORK.md) document the six product illustrations. The 3D models are visual examples of each cable family. Their strand counts, proportions and One Cable markings are illustrative.
- The client provided Serbia, Greece, Croatia, Montenegro and Kosovo as export markets. Map outlines were simplified from [Natural Earth, 1:50m Admin 0 Countries](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/) using its [public-domain terms](https://www.naturalearthdata.com/about/terms-of-use/). Lines connect Skopje to representative locations in each country. They do not indicate specific roads or depots.
- Manrope and Inter are bundled locally via Fontsource. The interface uses Lucide icons.

## Before public release

Confirm commercial reuse rights for the photos credited to Halis Öztütk and the City of Skopje and have the company review the machinery details, translated copy and product data before publication. No live domain or existing website has been changed.
