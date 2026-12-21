// Read one cookie from the request. Small on purpose: the app only needs the
// login cookie, so no extra package is installed for this.
export const getCookie = (req, name) => {
  const header = req.headers?.cookie;

  if (!header) return null;

  for (const part of header.split(";")) {
    const index = part.indexOf("=");

    if (index === -1) continue;

    if (part.slice(0, index).trim() !== name) continue;

    try {
      return decodeURIComponent(part.slice(index + 1).trim());
    } catch {
      return null;
    }
  }

  return null;
};
