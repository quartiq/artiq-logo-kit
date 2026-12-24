import sharp from "sharp";

export const png = (svg: string, width: number, height: number) => {
  // Set the viewport before rasterization, rather than enlarging a bitmap.
  const sized = svg.replace("<svg", `<svg width="${width}" height="${height}"`);

  return sharp(Buffer.from(sized)).png().toBuffer();
};
