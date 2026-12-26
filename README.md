# heatload-core

Object-oriented TypeScript model for estimating the design heat load of rooms
and buildings. It follows the simplified methods of EN 12831-1:2017.

> **Status: early development.** Only the building blocks exist. The room and
> building methods are not implemented yet; see [docs/backlog.md](docs/backlog.md).

- No runtime dependencies; the same ES modules run in browsers and in Node.
- No bundled reference data. You pass climate data, U-values and method
  parameters in as numbers, from a source you are entitled to use.
- Written in TypeScript; type declarations are included.

```js
import { Layer } from "heatload-core";

const brickwork = new Layer({ thickness: 0.51, conductivity: 0.8 }); // m, W/(m·K)
brickwork.thermalResistance(); // 0.6375 m²·K/W
```

## What this is not

Results are estimates. The package is not certified, is not endorsed by CEN or
any national standards body, and does not replace a design calculation by a
qualified engineer. It contains no text or tables from the standard; buy the
standard from your national body if you need it.

## Install

The package is not published to npm. Install a tagged version from GitHub; the
build runs during installation.

```sh
npm install github:bulhakovolexii/heatload-core#v0.1.0
```

No version has been tagged yet.

## Development

```sh
npm install
npm run check
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/architecture.md](docs/architecture.md).

## License

[MIT](LICENSE)
