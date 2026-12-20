import type { ProviderRegistry } from '@omss/framework';
import { MovieDownloader } from './02moviedownloader/02moviedownloader.js';
import { AnyEmbed } from './anyembed/anyembed.js';
import { CineSuProvider } from './cinesu/cinesu.js';
import { Fmovies4U } from './fmovies4u/fmovies4u.js';
import { FsharetvProvider } from './fshare/fshare.js';
import { IcefyProvider } from './icefy/icefy.js';
import { PeachifyProvider } from './peachify/peachify.js';
import { PoprProvider } from './popr/popr.js';
import { StreamMafiaProvider } from './streammafia/streammafia.js';
import { TulnexProvider } from './tulnex/tulnex.js';
import { VidApiProvider } from './vidapi/vidapi.js';
import { VideasyProvider } from './videasy/videasy.js';
import { VidNestProvider } from './vidnest/vidnest.js';
import { VidRockProvider } from './vidrock/vidrock.js';
import { VidSrcProvider } from './vidsrc/vidsrc.js';
import { VidZeeProvider } from './vidzee/vidzee.js';
import { VixSrcProvider } from './vixsrc/vixsrc.js';

/**
 * Register all built-in providers statically so bundlers (e.g. Vercel) include them.
 */
export function registerProviders(registry: ProviderRegistry): void {
    const providers = [
        new MovieDownloader(),
        new AnyEmbed(),
        new CineSuProvider(),
        new Fmovies4U(),
        new FsharetvProvider(),
        new IcefyProvider(),
        new PeachifyProvider(),
        new PoprProvider(),
        new StreamMafiaProvider(),
        new TulnexProvider(),
        new VidApiProvider(),
        new VideasyProvider(),
        new VidNestProvider(),
        new VidRockProvider(),
        new VidSrcProvider(),
        new VidZeeProvider(),
        new VixSrcProvider()
    ];

    for (const provider of providers) {
        registry.register(provider);
    }
}
