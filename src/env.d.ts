/// <reference types="astro/client" />
/// <reference types="@cloudflare/workers-types" />

declare module 'cloudflare:workers' {
  interface Env {
    DB: D1Database;
    RIG: R2Bucket;
    STEVEN_EMAIL?: string;
    EMILY_EMAIL?: string;
    RIG_EXTRA_EMAILS?: string;
  }
}

declare namespace App {
  interface Locals {
    who: import('./lib/auth').Who;
  }
}
