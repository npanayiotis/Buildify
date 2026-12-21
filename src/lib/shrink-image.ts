/**
 * Runs in the browser before an upload: big photos (e.g. 12MB from a phone) are scaled down to at most
 * `max` pixels on the long side and saved as WebP, so they upload under the 4MB limit and load fast.
 * GIF, SVG and small images are sent unchanged.
 */
export async function shrinkImage(file: File, max = 2000): Promise<File> {
  if (!/^image\/(jpeg|png|webp|avif|heic|heif)$/.test(file.type) && !/\.(heic|heif)$/i.test(file.name)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1_500_000) {
      bitmap.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file; // the browser couldn't read it (e.g. HEIC on some browsers): let the server decide
  }
}
