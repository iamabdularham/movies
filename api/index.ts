import type { IncomingMessage, ServerResponse } from 'node:http';
import { createServer } from '../src/app.js';

let appPromise: Promise<import('fastify').FastifyInstance> | undefined;

async function getApp() {
    if (!appPromise) {
        appPromise = createServer().then(async (server) => {
            const app = server.getInstance();
            await app.ready();
            return app;
        });
    }
    return appPromise;
}

/**
 * Vercel Serverless Function entrypoint for the Fastify OMSS server.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse) {
    const app = await getApp();
    app.server.emit('request', req, res);
}
