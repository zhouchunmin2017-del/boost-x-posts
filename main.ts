// Boost make.fun's newest posts on X — entry hand-in (Node 22+, standard library only).
// Reads POSTS.json beside this file, checks it names 1 to 4 X post addresses,
// and copies it into the output directory (/output in the grader,
// MAKEFUN_OUTPUT_DIR locally). No network requests.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(here, 'POSTS.json'), 'utf8');
const data: unknown = JSON.parse(raw);

if (
  typeof data !== 'object' ||
  data === null ||
  !Array.isArray((data as { posts?: unknown }).posts)
) {
  throw new Error('POSTS.json must be an object with a "posts" array');
}

const posts = (data as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`POSTS.json must name 1 to 4 posts, got ${posts.length}`);
}

const postPattern =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]+|i\/web)\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== 'string' || !postPattern.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
}

const unique = new Set(posts as string[]);
if (unique.size !== posts.length) {
  console.log('note: POSTS.json repeats a post; the house reads it once');
}

mkdirSync(out, { recursive: true });
copyFileSync(join(here, 'POSTS.json'), join(out, 'POSTS.json'));
console.log(`Boost entry: ${posts.length} post(s) written to ${out}`);
