# Velure SDK

Node.js client for the local Velure API, with TypeScript declarations. Node.js 20+.

```js
import { createClient } from './src/index.mjs';
const client = createClient();
console.log(await client.resolve('hello world'));
```

Start [Velure API](https://github.com/computevelure/velure-api) separately first. Run `npm test` for client transport tests. Methods: health, resolve, workflow, verify. Requests have deadlines, bounded body sizes, no redirect following, and structured HTTP errors. The server is local and unauthenticated. This version is not published to npm, is not browser-ready, and does not integrate wallets or contracts. Type declarations describe expected successful API shapes; the client does not independently verify response contents.
