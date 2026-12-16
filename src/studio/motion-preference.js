export const artworkMotionKey = "ayush-art-motion";

export function allowsArtworkMotion() {
  try { return localStorage.getItem(artworkMotionKey) !== "off"; } catch { return true; }
}
