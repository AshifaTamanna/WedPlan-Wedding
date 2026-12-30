export function getPostAuthPath(role?: string | null) {
  if (role === "admin") {
    return "/admin/dashboard";
  }
  if (role === "vendor") {
    return "/vendor/dashboard";
  }

  if (role !== "customer") {
    return "/";
  }

  const callbackURL = new URLSearchParams(window.location.search).get(
    "callbackURL",
  );
  if (!callbackURL || !callbackURL.startsWith("/") || callbackURL.startsWith("//")) {
    return "/";
  }

  const destination = new URL(callbackURL, window.location.origin);
  if (destination.origin !== window.location.origin) {
    return "/";
  }

  return `${destination.pathname}${destination.search}${destination.hash}`;
}
