# heatload-core

Object-oriented TypeScript model for estimating the design heat load of rooms
and buildings. It follows the simplified methods of EN 12831-1:2017.

> **Status: early development.** The building method works. The room method is
> not implemented yet; see [docs/backlog.md](docs/backlog.md).

- No runtime dependencies; the same ES modules run in browsers and in Node.
- No bundled reference data. You pass climate data, U-values and method
  parameters in as numbers, from a source you are entitled to use.
- Written in TypeScript; type declarations are included.

```js
import { Building } from "heatload-core";

// Invented numbers, not recommendations.
const house = new Building({
  internalTemperature: 20, // °C
  externalTemperature: -10, // °C
  volume: 250, // m³, internal dimensions
  airChangeRate: 0.4, // 1/h
  thermalBridgeSupplement: 0.2, // W/(m²·K), added to every U-value
  walls: [
    {
      grossArea: 120, // m², external dimensions, including the window
      temperatureFactor: 1, // outdoor air
      layers: [
        { thickness: 0.12, conductivity: 0.6 }, // m, W/(m·K)
        { thickness: 0.1, conductivity: 0.05 },
      ],
      internalSurfaceCoefficient: 5, // W/(m²·K)
      externalSurfaceCoefficient: 10,
      windows: [{ area: 20, uFactor: 1.8 }],
    },
  ],
  ceilings: [{ area: 50, uFactor: 0.3, temperatureFactor: 0.8 }], // under an attic
  floors: [{ area: 50, uFactor: 0.6, temperatureFactor: 0.4 }], // on the ground
});

house.designHeatLoad(); // 5100 W
house.heatLossBreakdown(); // W for walls, windows, doors, floors, ceilings, ventilation
```

Areas use external dimensions and volumes internal ones. Results are in watts and
are not rounded.

All classes and inputs are described in [docs/api.md](docs/api.md).

### Apartments

An apartment can be calculated as a small building. This extends the method, so
tell your users. Pass only the parts on the apartment's boundary, and describe
what lies behind each one with `temperatureFactor`:

- 1 for outdoor air;
- between 0 and 1 for an unheated space, such as a stairwell or a basement;
- 0 for a neighbour who heats to the same temperature.

If you do not know whether a neighbour heats, a factor above 0 is the cautious
choice when sizing a boiler.

### Limits

The simplified method is meant for existing residential or similar buildings with
natural ventilation. Hot water and reheating after a setback are not included.
The package cannot check these limits; see the
[method spec](docs/specs/building-simplified.md).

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

## Development

```sh
npm install
npm run check
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/architecture.md](docs/architecture.md).

## License

[MIT](LICENSE)
