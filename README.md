# ARTIQ Logo Kit

Construct and render the ARTIQ logo, the ARTIQ-web variant, and a looping
ARTIQ animation from shared geometric components.

The geometry preserves the legacy logo’s proportions and intertwined
orbits while normalizing small inconsistencies.

## Setup

Requires Node.js 24.12 or newer. Video export additionally requires
FFmpeg with the `libvpx-vp9` encoder.

```sh
npm install
```

## Render

```sh
# Both static logos as SVG and PNG

npm run render
```

```sh
# One logo and format

npm run render -- --logo artiq-web --format svg
```

```sh
# PNG with an explicit canvas size

npm run render -- --logo artiq --format png --width 512 --height 512
```

```sh
# Transparent video, PNG poster, and browser preview

npm run render:loop
```

Output goes to `dist/` by default. Both commands accept `--output PATH`,
resolved relative to the working directory.

Static exports accept:

| Option     | Values                                    | Default |
| ---------- | ----------------------------------------- | ------- |
| `--logo`   | `artiq`, `artiq-2027`, `artiq-web`, `all` | `all`   |
| `--format` | `svg`, `png`, `all`                       | `all`   |
| `--width`  | Positive integer, PNG canvas width        | `512`   |
| `--height` | Positive integer, PNG canvas height       | `512`   |

PNG exports preserve proportions and center the logo on a transparent
canvas. SVG exports retain their intrinsic view box.

The animation is 2.4 seconds at 60 frames per second.
Output defaults to 512 × 512 pixels; `--width` and `--height` accept
positive even integers. The video and poster preserve proportions with
transparent padding. The preview displays them at half the output dimensions.

## Use in another project

Install a pinned Git revision as a development dependency:

```sh
npm install --save-dev 'github:quartiq/artiq-logo-kit#<commit-or-tag>'
```

The package provides two commands for use in npm scripts:

```sh
artiq-logo --logo artiq-web --format svg --output src/assets/generated
artiq-logo-loop --output src/assets/generated
```

Generate assets during development or the application build. Only the
generated assets need to ship with the application.

The renderers are also available as modules:

```js
import { render } from "artiq-logo-kit/artiq";
import { png } from "artiq-logo-kit/png";

const svg = render();
const image = await png(svg, 512, 512);
```

Other exports are `artiq-logo-kit/artiq-web` and `artiq-logo-kit/loop`.
The loop renderer accepts time in milliseconds.

## Development

```sh
npm test
npm run check
npm run format:check
npm run build
```

`src/components/` defines reusable shapes and trails.
`src/logos/` composes them into logos.
`build/` contains compiled JavaScript and type declarations;
`dist/` contains generated artwork. Both directories are ignored by Git.

## Credits and license

Based on the logo of [M-Labs ARTIQ](https://m-labs.hk/experiment-control/artiq/).

The pixel pointer is adapted from
[Mouse-cursor-hand-pointer.svg](https://commons.wikimedia.org/wiki/File:Mouse-cursor-hand-pointer.svg),
marked public domain on its source page.

This kit is licensed under LGPL-3.0-or-later.
See `LICENSE` and `LICENSE.GPL-3`.
