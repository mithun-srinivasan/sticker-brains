// Stickers are resized in the browser before upload: max 512px (the size
// WhatsApp and Telegram use), saved as WebP so transparency survives.

function load(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That file isn't an image we can read."));
    img.src = URL.createObjectURL(file);
  });
}

function toBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Couldn't process the image."))), "image/webp", quality),
  );
}

export async function prepareSticker(file: File) {
  const img = await load(file);
  const scale = Math.min(1, 512 / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);

  const full = document.createElement("canvas");
  full.width = w;
  full.height = h;
  full.getContext("2d")!.drawImage(img, 0, 0, w, h);
  const sticker = await toBlob(full, 0.9);

  // A heavily blurred copy shown in place of locked stickers. Shrinking to 16px and
  // stretching back blurs it in every browser; Safari ignores canvas blur filters.
  const tiny = document.createElement("canvas");
  const shrink = 16 / Math.max(w, h);
  tiny.width = Math.max(1, Math.round(w * shrink));
  tiny.height = Math.max(1, Math.round(h * shrink));
  tiny.getContext("2d")!.drawImage(img, 0, 0, tiny.width, tiny.height);
  const small = document.createElement("canvas");
  small.width = Math.max(1, Math.round(w / 4));
  small.height = Math.max(1, Math.round(h / 4));
  small.getContext("2d")!.drawImage(tiny, 0, 0, small.width, small.height);
  const preview = await toBlob(small, 0.6);

  URL.revokeObjectURL(img.src);
  return { sticker, preview };
}
