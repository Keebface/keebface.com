# keebface.com

The landing page of Keebface: like a watch face, but for your split keyboard.

A static page without a build step, tracking, forms or outside requests. Serve the
folder with any static host.

- `index.html`, `style.css`, `demo.js`, `wasm/`: the page and the small animation of the
  two displays in the hero. The page works without JavaScript.
- `brand/`: the logo files and their rules (`brand/README.md`, `brand/index.html`).
- `_build/`: the generator for the pixel art and the social image. A server does not need it.

Keebface Studio and the firmware module live in
[delneet/zmk-peripheral-animations](https://github.com/delneet/zmk-peripheral-animations).

## Licence

The code of this page is under the [MIT licence](LICENSE).

The name Keebface and its logos, wordmark and brand artwork are not covered by that
licence. All rights to them are reserved: do not use them for your own product or in
a way that suggests it comes from or is endorsed by Keebface.
