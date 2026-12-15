# Velure SDK

Node.js client for the local Velure API, with TypeScript declarations. Node.js 20+.

```js
import { createClient } from './src/index.mjs';
const client = createClient();
console.log(await client.resolve('hello world'));
```

Start [Velure API](https://github.com/computevelure/velure-api) separately first. Run `npm test` for client transport tests. Methods: health, resolve, workflow, verify. Requests have deadlines, bounded body sizes, no redirect following, and structured HTTP errors. The default local API can run without authentication. API 0.2.0 also supports optional bearer authentication. This version is not published to npm, is not browser-ready, and does not sign or send wallet transactions. Type declarations describe expected successful API shapes; the client does not independently verify response contents.

## Authenticated API

```js
const client = createClient({baseUrl:'http://127.0.0.1:8787',apiToken:process.env.VELURE_API_TOKEN});
console.log(await client.resolve('hello world'));
```
Tokens are attached to computation POST requests only. Authenticated non-loopback requests require HTTPS; redirects are rejected. Keep tokens in server-side environment variables or secret stores, never in browser code. No automatic retry is performed.

## V0.3.0 — artifact commitments (testnet only)

```js
import { prepareCommitment, createCommitmentReader } from './src/index.mjs';
// artifact: a Core 0.2.0 artifact; contractAddress: verified deployment address
const unsigned = prepareCommitment({contractAddress,artifact});
const reader = createCommitmentReader({provider,contractAddress});
console.log(await reader.read({publisher,artifact}));
```

The adapter validates artifact integrity, ABI-encodes unsigned publish calldata, checks the provider chain ID, and reads the publisher's commitment at a fixed block height. It does not send, sign, switch chains, or request wallet permissions. Only Robinhood testnet (46630) is supported. Supply a trusted EIP-1193 provider and independently verified registry deployment address; no address is bundled. A bytecode presence check does not authenticate the contract. A matching digest is a publisher claim, not proof of correct execution or finality. Avoid publishing commitments derived from sensitive inputs. The reader uses mocked RPC tests; public testnet deployment and live reads are not yet verified.
