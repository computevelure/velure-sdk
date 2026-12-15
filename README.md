# Velure SDK

Node.js client for the local Velure API, with TypeScript declarations. Node.js 20+.

```js
import { createClient } from './src/index.mjs';
const client = createClient();
console.log(await client.resolve('hello world'));
```

Start [Velure API](https://github.com/computevelure/velure-api) separately first. Run `npm test` for client transport tests. Methods: health, resolve, workflow, verify. Requests have deadlines, bounded body sizes, no redirect following, and structured HTTP errors. The default local API can run without authentication. API 0.2.0 also supports optional bearer authentication. This version is not published to npm, is not browser-ready, and does not integrate wallets or contracts. Type declarations describe expected successful API shapes; the client does not independently verify response contents.

## Authenticated API

```js
const client = createClient({baseUrl:'http://127.0.0.1:8787',apiToken:process.env.VELURE_API_TOKEN});
console.log(await client.resolve('hello world'));
```
Tokens are attached to computation POST requests only. Authenticated non-loopback requests require HTTPS; redirects are rejected. Keep tokens in server-side environment variables or secret stores, never in browser code. No automatic retry is performed.
