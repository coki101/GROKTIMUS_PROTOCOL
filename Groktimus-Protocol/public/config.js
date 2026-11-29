// Public configuration. Never put private keys, secrets or credentials here.
export const config = Object.freeze({
  name: 'GROKTIMUS PROTOCOL', ticker: 'GTP', mint: 'EepD81Kqk9oKjJFGLxFm9m1gT5ZWGNFPkJaW4RyJpump',
  // Set mint to the official GTP Solana address. Pump.fun is derived from it unless provided.
  pumpfun: '', x: 'https://x.com/Groktimus_Proto',
  livestream: 'https://x.com/elonmusk/status/2127098052616016315',
  // Set to 'live' only after the actual external livestream has been verified.
  launchStatus: 'standby', // standby | live | online
  network: 'mainnet-beta',
});
