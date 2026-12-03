/**
 * Regenerates public/sitemap.xml from the published catalog.
 * Run after adding, removing or renaming a published project:
 *   npm run seo:sitemap
 */
import fs from 'node:fs';
import path from 'node:path';
import { buildSitemapXml } from '../src/seo/routeMeta.ts';

const lastmod = new Date().toISOString().slice(0, 10);
const target = path.resolve(process.cwd(), 'public/sitemap.xml');
fs.writeFileSync(target, buildSitemapXml(lastmod));
console.log(`Wrote ${target} (lastmod ${lastmod})`);
