# VNDLZM

A 3D design tool for VNDLS backless sneaker concepts. Drag to orbit, choose a silhouette, and change the color and surface of each part. Export PNG captures the current angle and palette. Your last design stays in this browser when local storage is available.

## Run

Open index.html in a WebGL-enabled browser. No build, account or external assets required. For GitHub Pages, put the extracted files at the repository root and publish from that directory.

## Modify

- index.html contains the layout and responsive styles.
- studio.js generates the shoe from curved surfaces, tubes and tread blocks. Edit build() for geometry and initial() for the starting palette.
- three.min.js bundles Three.js r160 under the MIT license in THREE-LICENSE.txt.

## Smoke test

Change the upper color, select Top and export a PNG. Switch to Drift Slip-on and confirm Laces is disabled. Undo restores the laced model. Reset returns to the orange Shift Mule.

These are visual studies. Dimensions and fit are illustrative.
