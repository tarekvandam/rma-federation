// The news-images bucket only accepts JPEG, PNG and WebP (image/gif and
// image/avif were removed on 21 Dec 2026). Checking here turns a silent
// failed upload into a message the person can act on.
export const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export function checkImageFile(file: File): string {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
    return "Only JPG, PNG or WebP images can be uploaded. Please choose one of those.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "That image is larger than 8 MB. Please choose a smaller one.";
  }
  return "";
}
