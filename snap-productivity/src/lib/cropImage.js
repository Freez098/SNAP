export const createImage = (url) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (error) => reject(error));
    image.setAttribute("crossOrigin", "anonymous"); // avoid cross-origin issues
    image.src = url;
  });

export default async function getCroppedImg(imageSrc, pixelCrop) {
  const image = await createImage(imageSrc);

  // Limit output size to max 300x300 to keep base64 small for DB storage
  const MAX_SIZE = 300;
  const scale = Math.min(1, MAX_SIZE / pixelCrop.width, MAX_SIZE / pixelCrop.height);
  const outputWidth = Math.round(pixelCrop.width * scale);
  const outputHeight = Math.round(pixelCrop.height * scale);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) return null;

  canvas.width = outputWidth;
  canvas.height = outputHeight;

  // Draw cropped + scaled image
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    outputWidth,
    outputHeight
  );

  // Compress to JPEG 60% — keeps size well under 100KB
  return canvas.toDataURL("image/jpeg", 0.6);
}
