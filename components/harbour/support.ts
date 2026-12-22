/** `?3d` draws the scenes even on a machine without a graphics card. */
export const forced = (): boolean => new URLSearchParams(location.search).has("3d");

/** Asked before downloading three.js, so slow machines never pay for it. */
export function canDraw(): boolean {
  const gl = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: !forced() });
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return gl !== null;
}
