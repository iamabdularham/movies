let appPromise;

async function getApp() {
    if (!appPromise) {
        appPromise = import('../dist/app.js')
            .then(({ createServer }) => createServer())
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
 * Vercel Serverless Function entrypoint for the Fastify OMSS server.
 */
export default async function handler(req, res) {
    try {
        const app = await getApp();
        await new Promise((resolve) => {
            res.once('finish', resolve);
            res.once('close', resolve);
            app.server.emit('request', req, res);
        });
    } catch (err) {
        console.error('[Vercel Handler] Failed to handle request:', err);
        if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
                JSON.stringify({
                    error: 'Server initialization failed',
                    message: err instanceof Error ? err.message : String(err),
                    stack: err instanceof Error ? err.stack : undefined
                })
            );
        }
    }
}
