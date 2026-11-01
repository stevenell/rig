// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://rig.dustandstars.space',
  output: 'server',
  // The dev toolbar sits on top of the phone tab bar.
  devToolbar: { enabled: false },
  adapter: cloudflare({
    // Expose D1/R2/env bindings during `astro dev` via a local Miniflare proxy.
    platformProxy: { enabled: true },
    imageService: 'passthrough',
  }),
});
