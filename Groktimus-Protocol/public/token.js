// Public Solana mint validation: reject malformed addresses and never guess a token.
const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export function validMint(value) {
  if (typeof value !== 'string' || value.length < 32 || value.length > 44) return false;
  let number = 0n;
  for (const char of value) {
    const digit = alphabet.indexOf(char);
    if (digit < 0) return false;
    number = number * 58n + BigInt(digit);
  }
  let bytes = 0;
  while (number > 0n) { bytes++; number >>= 8n; }
  let leading = 0;
  while (value[leading] === '1') leading++;
  return bytes + leading === 32;
}
export function pumpfunUrl(mint, configured = '') {
  if (!validMint(mint)) return null;
  const canonical = 'https://pump.fun/coin/' + mint;
  if (!configured) return canonical;
  // Only accept the configured Pump.fun coin page for the same mint.
  try {
    const url = new URL(configured);
    if (url.protocol === 'https:' && ['pump.fun','www.pump.fun'].includes(url.hostname) &&
        !url.username && !url.password && !url.port &&
        url.pathname.replace(/\/$/,'') === '/coin/' + mint) return canonical;
  } catch { /* Invalid links must never be opened. */ }
  return null;
}
