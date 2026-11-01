import type { APIRoute } from 'astro';
import { json } from '../../../../lib/http';
import { ALL_BANKS_FILE, mergeIntoBackup } from '../../../../lib/mc8-export';

export const prerender = false;

const MAX_BYTES = 15 * 1024 * 1024;

/**
 * multipart `file` = a real MC8 "All Banks" backup. Returns it with only the
 * planned banks replaced. Nothing is stored.
 */
export const POST: APIRoute = async ({ request }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'expected multipart form' }, 400);
  }
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) return json({ error: 'choose your All Banks backup .json' }, 400);
  if (file.size > MAX_BYTES) return json({ error: 'file is larger than 15 MB' }, 413);

  let merged;
  try {
    merged = mergeIntoBackup(JSON.parse(await file.text()));
  } catch (e: any) {
    return json({ error: String(e?.message || e) }, 422);
  }
  return new Response(JSON.stringify(merged), {
    headers: {
      'content-type': 'application/json',
      'content-disposition': `attachment; filename="${ALL_BANKS_FILE}"`,
    },
  });
};
