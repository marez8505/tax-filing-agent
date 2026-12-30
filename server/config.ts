// Bind address for the HTTP server.
//
// The app stores SSNs, dates of birth, and bank routing/account numbers and has
// no built-in authentication, so it listens on loopback by default. Set HOST to
// an explicit address only when a trusted reverse proxy or network is in place;
// anyone who can reach the port can otherwise read and modify every record.
export function getBindHost(): string {
  const host = process.env.HOST?.trim();
  return host || "127.0.0.1";
}