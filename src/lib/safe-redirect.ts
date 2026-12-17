// Only allow same-site paths, so ?redirect= can't send users to another website.
export function safeRedirect(value: string | string[] | undefined, fallback = "/dashboard") {
  const path = Array.isArray(value) ? value[0] : value;
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return fallback;
  return path;
}
