function stripLeadingZeros(s) {
  const t = String(s).replace(/^0+/, '');
  return t.length ? t : '0';
}

function karatsuba(x, y, options = {}) {
  const logs = [];
  const maxDepthToLog = options.maxDepth ?? 2; // only log first 2 levels

  function _karatsuba(x, y, depth = 0) {
    x = stripLeadingZeros(x);
    y = stripLeadingZeros(y);

    if (depth <= maxDepthToLog) {
      logs.push(`Depth ${depth}: Multiplying x=${x}, y=${y}`);
    }

    if (x === '0' || y === '0') return '0';
    if (x.length === 1 && y.length === 1) {
      const res = (BigInt(x) * BigInt(y)).toString();
      if (depth <= maxDepthToLog) logs.push(`Depth ${depth}: Base case ${x}*${y}=${res}`);
      return res;
    }

    const n = Math.max(x.length, y.length);
    const xs = x.padStart(n, '0');
    const ys = y.padStart(n, '0');
    const m = Math.floor(n / 2);
    const xh = xs.slice(0, n - m);
    const xl = xs.slice(n - m);
    const yh = ys.slice(0, n - m);
    const yl = ys.slice(n - m);

    if (depth <= maxDepthToLog) {
      logs.push(`Depth ${depth}: Split x: high=${xh}, low=${xl}`);
      logs.push(`Depth ${depth}: Split y: high=${yh}, low=${yl}`);
    }

    const a = _karatsuba(xh, yh, depth + 1);
    const d = _karatsuba(xl, yl, depth + 1);
    const sx = (BigInt(xh) + BigInt(xl)).toString();
    const sy = (BigInt(yh) + BigInt(yl)).toString();
    const e = _karatsuba(sx, sy, depth + 1);

    if (depth <= maxDepthToLog) {
      logs.push(`Depth ${depth}: a=${a}, d=${d}, e=${e}`);
      const mid = BigInt(e) - BigInt(a) - BigInt(d);
      const pow10m = 10n ** BigInt(m);
      const pow102m = pow10m * pow10m;
      const res = BigInt(a) * pow102m + mid * pow10m + BigInt(d);
      logs.push(`Depth ${depth}: Combined result=${res}`);
    }

    const mid = BigInt(e) - BigInt(a) - BigInt(d);
    const pow10m = 10n ** BigInt(m);
    const pow102m = pow10m * pow10m;
    const res = BigInt(a) * pow102m + mid * pow10m + BigInt(d);

    return res.toString();
  }

  const product = _karatsuba(x, y, 0);
  return { product, logs };
}

export default karatsuba;
