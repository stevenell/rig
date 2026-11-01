import type { APIRoute } from 'astro';
import { EXPORT_BANKS, bankFile, exportFileName } from '../../../../lib/mc8-export';

export const prerender = false;

/** One Morningstar bank file per planned bank, generated from src/data/mc8.ts. */
export const GET: APIRoute = async ({ params }) => {
  const bank = EXPORT_BANKS.find((b) => exportFileName(b) === params.file);
  if (!bank) return new Response('Not found', { status: 404 });
  return new Response(JSON.stringify(bankFile(bank), null, 2), {
    headers: {
      'content-type': 'application/json',
      'content-disposition': `attachment; filename="${exportFileName(bank)}"`,
    },
  });
};
