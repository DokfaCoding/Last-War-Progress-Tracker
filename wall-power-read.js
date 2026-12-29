// Keep the usual pass and the manual parser strict. If the last thousands
// separator disappeared, require a fresh, fully grouped reading of every digit.
async function readWallPower(worker, canvas, region, cancelled) {
  async function pass(threshold) {
    const crop = brCrop(canvas, region.x, region.y, region.w, region.h);
    const ctx = crop.getContext("2d");
    const im = ctx.getImageData(0, 0, crop.width, crop.height);
    for (let n = 0; n < im.data.length; n += 4) {
      const r = im.data[n], g = im.data[n+1], b = im.data[n+2];
      const v = Math.min(r,g,b) >= threshold && Math.max(r,g,b)-Math.min(r,g,b) < 50 ? 0 : 255;
      im.data[n] = im.data[n+1] = im.data[n+2] = v;
    }
    ctx.putImageData(im, 0, 0);
    const big = brCanvas(crop.width*4, crop.height*4);
    const bx = big.getContext("2d");
    bx.imageSmoothingEnabled = false;
    bx.drawImage(crop, 0, 0, big.width, big.height);
    return (await worker.recognize(big)).data;
  }
  const first = (await pass(240)).text.trim();
  const value = powerNumber(first);
  if (value !== null) return value;
  if (!/^[1-9]\d{0,2}[.,]\d{6}$/.test(first) || cancelled()) return "";
  const retry = await pass(235);
  const grouped = retry.text.trim();
  if (cancelled() || !Number.isFinite(retry.confidence) || retry.confidence < 70 ||
      !/^[1-9]\d{0,2}([.,])\d{3}\1\d{3}$/.test(grouped) ||
      grouped.replace(/[.,]/g,"") !== first.replace(/[.,]/,"")) return "";
  return powerNumber(grouped) ?? "";
}
