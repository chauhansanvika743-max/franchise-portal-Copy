import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from '../server.ts';

if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'production';
}

const appPromise = createApp();

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const app = await appPromise;
  const expressHandler = app as unknown as (r: IncomingMessage, s: ServerResponse) => void;
  return expressHandler(req, res);
}
