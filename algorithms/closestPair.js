function distance(p1, p2) {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.hypot(dx, dy);
}

function closestPair(Px, Py, options = {}) {
  const logs = [];
  const maxDepthToLog = options.maxDepth ?? 2; // log only top 2 level of recursion

  function _closestPair(Px, Py, depth = 0) {
    const n = Px.length;
    if (n < 2) return { pair: [], distance: Infinity };

    const indent = '  '.repeat(depth);

    // Base case
    if (n <= 3) {
      let bestDist = Infinity;
      let bestPair = [];
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const d = distance(Px[i], Px[j]);
          if (d < bestDist) {
            bestDist = d;
            bestPair = [Px[i], Px[j]];
          }
        }
      }
      if (depth <= maxDepthToLog) {
        logs.push(`${indent}Base case (${n} points): closest pair = ${JSON.stringify(bestPair)}, distance = ${bestDist}`);
      }
      return { pair: bestPair, distance: bestDist };
    }

    // Divide
    const mid = Math.floor(n / 2);
    const midX = Px[mid].x;
    const Qx = Px.slice(0, mid);
    const Rx = Px.slice(mid);

    const setQ = new Set(Qx);
    const Qy = [];
    const Ry = [];
    for (const p of Py) {
      if (setQ.has(p)) Qy.push(p);
      else Ry.push(p);
    }

    if (depth <= maxDepthToLog) {
      logs.push(`${indent}Dividing at x=${midX}: left=${Qx.length} points, right=${Rx.length} points`);
    }

    // Recurse
    const leftRes = _closestPair(Qx, Qy, depth + 1);
    const rightRes = _closestPair(Rx, Ry, depth + 1);

    let best = leftRes.distance <= rightRes.distance ? leftRes : rightRes;
    let delta = best.distance;

    if (depth <= maxDepthToLog) {
      logs.push(`${indent}Best after recursion: distance=${best.distance}, pair=${JSON.stringify(best.pair)}`);
    }

    // Strip
    if (depth <= maxDepthToLog) {
      const strip = Py.filter(p => Math.abs(p.x - midX) < delta);
      logs.push(`${indent}Strip has ${strip.length} points near mid line x=${midX}`);
      for (let i = 0; i < strip.length; i++) {
        for (let j = i + 1; j < strip.length && (strip[j].y - strip[i].y) < delta; j++) {
          const d = distance(strip[i], strip[j]);
          if (d < delta) {
            delta = d;
            best = { pair: [strip[i], strip[j]], distance: d };
            logs.push(`${indent}New best pair in strip: ${JSON.stringify(best.pair)}, distance = ${delta}`);
          }
        }
      }
    } else {
      const strip = Py.filter(p => Math.abs(p.x - midX) < delta);
      for (let i = 0; i < strip.length; i++) {
        for (let j = i + 1; j < strip.length && (strip[j].y - strip[i].y) < delta; j++) {
          const d = distance(strip[i], strip[j]);
          if (d < delta) {
            delta = d;
            best = { pair: [strip[i], strip[j]], distance: d };
          }
        }
      }
    }

    return best;
  }

  const result = _closestPair(Px, Py, 0);
  return { ...result, logs };
}

export default closestPair;