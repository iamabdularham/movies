import type { IncomingMessage, ServerResponse } from 'node:http';
import { OMSSServer } from '@omss/framework';
import 'dotenv/config';
import { knownThirdPartyProxies } from './thirdPartyProxies.js';
import { streamPatterns } from './streamPatterns.js';
import { registerProviders } from './providers/index.js';

/**
 * Create and initialize the OMSSServer instance with all providers.
 */
export async function createServer(): Promise<OMSSServer> {
    const publicUrl =
        process.env.PUBLIC_URL ??
        (process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
            : process.env.VERCEL_URL
              ? `https://${process.env.VERCEL_URL}`
              : undefined);

    const server = new OMSSServer({
        name: 'CinePro',
        version: '1.0.0',

        // Network
        host: process.env.HOST ?? 'localhost',
        port: Number(process.env.PORT ?? 3000),
        publicUrl,

        // Cache (memory for dev, Redis for prod)
        cache: {
            type: (process.env.CACHE_TYPE as 'memory' | 'redis') ?? 'memory',
            ttl: {
                sources: 60 * 60,
                subtitles: 60 * 60 * 24
            },
            redis: {
                host: process.env.REDIS_HOST ?? 'localhost',
                port: Number(process.env.REDIS_PORT ?? 6379),
                password: process.env.REDIS_PASSWORD
            }
        },

        // TMDB
        tmdb: {
            apiKey: process.env.TMDB_API_KEY!,
            cacheTTL: 24 * 60 * 60 // 24h
        },

        // Third Party Proxy removal
        proxyConfig: {
            knownThirdPartyProxies: knownThirdPartyProxies,
            streamPatterns
        },

        cors: {
            origin: process.env.CORS_ORIGIN ?? '*',
            methods: ['GET', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization'],
            exposedHeaders: ['Content-Range', 'Accept-Ranges', 'ETag'],
            preflightContinue: false,
            optionsSuccessStatus: 204
        },

        stremio: {
            // exposes a stremio addon on /stremio/manifest.json
            enableNativeAddon: process.env.STREMIO_ADDON === 'true',
            // you can your own custom stremio addons as sources into cinepro.
            stremioAddons: []
        },

        // MCP for AI agents
        mcp: {
            enabled: process.env.MCP_ENABLED === 'true'
        }
    });

    const registry = server.getRegistry();
    registerProviders(registry);

    return server;
}

let appPromise: Promise<import('fastify').FastifyInstance> | undefined;

async function getApp() {
    if (!appPromise) {
        appPromise = createServer()
            .then(async (server) => {
                const app = server.getInstance();
                await app.ready();
                return app;
            })
            .catch((err) => {
                appPromise = undefined;
                throw err;
            });
    }
    return appPromise;
}

/**
 * Vercel Node.js entrypoint handler.
 */
export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const app = await getApp();
    await new Promise<void>((resolve) => {
        res.once('finish', resolve);
        res.once('close', resolve);
        app.server.emit('request', req, res);
    });
}
