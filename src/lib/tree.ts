/** The tree in front of the practice, grown at build time: same tree on every build. */
export type Tree = { wood: string; leaves: { x: number; y: number; r: number; tone: number }[] };

export function growTree(): Tree {
  let seed = 11;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const leaves: Tree["leaves"] = [];
  let wood = "";
  const n = (v: number) => v.toFixed(1);
  const branch = (x: number, y: number, angle: number, length: number, width: number, depth: number) => {
    const bend = (random() - 0.5) * 0.35, end = angle + bend;
    const [mx, my] = [x + Math.cos(angle) * length * 0.5, y + Math.sin(angle) * length * 0.5];
    const [ex, ey] = [mx + Math.cos(end) * length * 0.5, my + Math.sin(end) * length * 0.5];
    // Keep the house number and the brass plate in sight.
    if (ex < 835 && ey > 120) return;
    const thin = width * (depth ? 0.72 : 0.3), [px, py] = [-Math.sin(angle), Math.cos(angle)], [qx, qy] = [-Math.sin(end), Math.cos(end)];
    const mid = (width + thin) / 2;
    wood += `M${n(x + px * width)} ${n(y + py * width)}Q${n(mx + px * mid)} ${n(my + py * mid)} ${n(ex + qx * thin)} ${n(ey + qy * thin)}L${n(ex - qx * thin)} ${n(ey - qy * thin)}Q${n(mx - px * mid)} ${n(my - py * mid)} ${n(x - px * width)} ${n(y - py * width)}z`;
    // A round joint, wound the same way as the branch so the overlap stays filled.
    wood += `M${n(x - width)} ${n(y)}a${n(width)} ${n(width)} 0 1 0 ${n(2 * width)} 0a${n(width)} ${n(width)} 0 1 0 ${n(-2 * width)} 0z`;
    if (depth < 3) for (let i = 0; i < 3; i++) leaves.push({ x: ex + (random() - 0.5) * 70, y: ey + (random() - 0.5) * 60, r: 9 + random() * 13, tone: Math.floor(random() * 3) });
    if (!depth) return;
    const spread = 0.34 + random() * 0.22;
    branch(ex, ey, end - spread, length * (0.7 + random() * 0.14), thin, depth - 1);
    branch(ex, ey, end + spread * 0.9, length * (0.68 + random() * 0.14), thin * 0.92, depth - 1);
    if (depth > 2 && random() > 0.45) branch(mx, my, angle + (random() > 0.5 ? 0.8 : -0.8), length * 0.55, thin * 0.5, depth - 2);
  };
  // As on the photo: one trunk to head height, then it forks.
  wood += "M934 860C926 760 920 640 922 520L878 520C884 640 888 760 882 860z";
  branch(894, 535, -1.72, 215, 19, 5);
  branch(908, 540, -1.02, 190, 16, 5);
  return { wood, leaves: leaves.filter((l) => l.x > 850 || l.y < 105) };
}
