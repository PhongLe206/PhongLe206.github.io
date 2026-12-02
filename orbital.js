const canvas = document.getElementById("orbital");
const context = canvas.getContext("2d");

if (context) {
  const turn = Math.PI * 2;
  const tilt = .87;

  function project(u, v, scale, centerX, centerY) {
    // A torus with a three-fold ripple, viewed at an angle.
    const ring = 1 + .087 * Math.cos(3 * u + .5);
    const radius = ring + .32 * Math.cos(v);
    const x = radius * Math.cos(u);
    const y = radius * Math.sin(u);
    const z = .32 * Math.sin(v) + .16 * Math.sin(3 * u);
    const depth = y * Math.sin(tilt) + z * Math.cos(tilt);
    const height = y * Math.cos(tilt) - z * Math.sin(tilt);
    const perspective = 1 / (1 - depth * .18);
    const roll = -.29;
    return {
      x: centerX + (x * Math.cos(roll) - height * Math.sin(roll)) * perspective * scale,
      y: centerY + (x * Math.sin(roll) + height * Math.cos(roll)) * perspective * scale,
      depth
    };
  }

  function drawOrbital() {
    const { width, height } = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const centerX = width * .5;
    const centerY = height * .51;
    const scale = Math.min(width * .285, height * .39);
    const slices = 96;
    const bands = 20;
    const points = Array.from({ length: bands }, (_, band) =>
      Array.from({ length: slices }, (_, slice) =>
        project(slice * turn / slices, band * turn / bands, scale, centerX, centerY)));

    context.strokeStyle = "#82b6ec24";
    context.setLineDash([3, 6]);
    for (const factor of [1.56, 1.73]) {
      context.beginPath();
      context.ellipse(centerX, centerY + scale * .12, scale * factor, scale * factor * .66, -.29, 0, turn);
      context.stroke();
    }
    context.setLineDash([]);

    const segments = [];
    for (let band = 0; band < bands; band += 1) {
      for (let slice = 0; slice < slices; slice += 1) {
        const point = points[band][slice];
        segments.push({ point, next: points[band][(slice + 1) % slices], weight: 1 });
        if (slice % 3 === 0) {
          segments.push({ point, next: points[(band + 1) % bands][slice], weight: .54 });
        }
      }
    }
    segments.sort((a, b) => a.point.depth - b.point.depth);
    for (const { point, next, weight } of segments) {
      const brightness = Math.max(0, Math.min(1, (point.depth + 1.1) / 2.2));
      context.strokeStyle = "rgba(" + Math.round(80 + 94 * brightness) + ", " +
        Math.round(142 + 111 * brightness) + ", 244, " + (.14 + .72 * brightness) * weight + ")";
      context.lineWidth = .7 + .65 * brightness;
      context.beginPath();
      context.moveTo(point.x, point.y);
      context.lineTo(next.x, next.y);
      context.stroke();
    }

    for (const [band, slice] of [[2, 13], [7, 24], [13, 43], [5, 63], [12, 89]]) {
      const { x, y } = points[band][slice];
      context.fillStyle = "#b8fff0";
      context.shadowColor = "#74ffec";
      context.shadowBlur = 12;
      context.beginPath();
      context.arc(x, y, 2.1, 0, turn);
      context.fill();
    }
    context.shadowBlur = 0;
  }

  drawOrbital();
  new ResizeObserver(drawOrbital).observe(canvas);
}
