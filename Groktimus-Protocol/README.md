# GROKTIMUS PROTOCOL — v1.0

Independent AI gaming and Web3 pre-launch dashboard for Solana. Not affiliated with Elon Musk, Tesla or xAI.

## Run locally
Requires Node.js 20+.

```sh
npm ci
npm test
npm start
```
Open http://localhost:3000. No external dependencies are required.

## Configuration
Edit `public/config.js` to set the actual token mint, Pump.fun URL, social URLs and livestream link. Set `launchStatus` to `live` only when the external livestream has been verified, and `online` only once the project has launched. The application does not automatically monitor X or launch a token.

## Features and scope
- Responsive command center with 7 sections, active navigation, independent character renders and local agent configuration.
- Phantom wallet connection/disconnection; no transactions, private keys or custody.
- Agents, arena, staking and leaderboard are pre-launch interface previews, not live autonomous models, simulation engines or financial services. The APR gauge, training telemetry, community activity and operator standings are labeled previews using the visual reference.
- Staking requires an audited Solana program, reward funding, token mint and defined terms before deposits or withdrawals can be enabled.
- WebP graphics are 2D rendered artwork with alpha, not rigged 3D models. Original generated artwork was 1024×1536 or 1536×1024, not native 4K. Some props were cropped from the generated sheet; web resources optimized for load time.

## Deployment
Render: connect the repository and use `npm ci` / `npm start`; the server binds to `0.0.0.0` and respects `PORT`. Health endpoint `/health`.
Vercel: import the repository with framework preset Other, output directory `public` (static site; Node health endpoint is only for Node deployment).

## Next milestones
1. Verify official livestream and configure launch state.
2. Add verified token metadata and wallet balances.
3. Implement agent backend and arena simulation engine.
4. Design and audit staking program; implement verified reward data.
5. Integrate community and ranking APIs.


## V1.1 — Visual fidelity update

Full-width layout with fluid sizing, portrait crops, arena illustration and sidebar city artwork, upgraded staking cards, evolution panel and multi-column footer. The illustrations are raster renders, not interactive 3D models. Original mockup artwork is used only for the decorative arena and city regions, not as the page or its controls.

QA: Node server tests passed. Isolated Chromium DOM rendering (inlined local files because HTTP browser navigation is restricted in the test environment) checked 1920, 390, 320 and 5160 CSS-pixel viewport widths. No horizontal overflow; agent modal opens. Browser storage and real Phantom wallet were not verified in that isolated context.

## Dashboard artwork and layout

The desktop layout follows the supplied 941 × 1672 reference. The interface uses independent scene artwork, HTML controls, a native chart, and responsive grids. Below 761 CSS pixels the rail becomes a navigation drawer and the content reflows. The footer spans the full desktop width.

The reference illustrations and borders are in `public/assets/command/`. Change interface text in `public/index.html` and the agent, mission, tier and preview records in `public/app.js`. Token and channel settings remain in `public/config.js`.
