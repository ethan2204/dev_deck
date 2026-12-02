const DEFAULT_REDIRECT_PATH = "/dashboard";

/**
 * Returns a same-origin path to navigate to after authentication, or
 * `/dashboard` when `nextPath` is missing or would leave `origin`.
 * Resolves the value with the URL parser so tricks such as `/\t/evil.com`
 * or `/\evil.com` (treated as `//evil.com` by browsers) are rejected.
 */
export function sanitizeRedirectPath(
  nextPath: string | undefined,
  origin: string
): string {
  if (!nextPath || !nextPath.startsWith("/")) {
    return DEFAULT_REDIRECT_PATH;
  }

  let resolved: URL;
  try {
    resolved = new URL(nextPath, origin);
  } catch {
    return DEFAULT_REDIRECT_PATH;
  }

  if (resolved.origin !== new URL(origin).origin) {
    return DEFAULT_REDIRECT_PATH;
  }

  return `${resolved.pathname}${resolved.search}${resolved.hash}`;
}
