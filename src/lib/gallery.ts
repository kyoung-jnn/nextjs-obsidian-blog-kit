import { unstable_cache } from 'next/cache';

import { fetchInstagramGallery } from './instagram';

export type { GalleryItem } from './instagram';

const GALLERY_CACHE_KEY = 'gallery';
const GALLERY_REVALIDATE_SECONDS = 60 * 60 * 12; // 12 hours (fallback for signed URL TTL)

// Cached fetch refreshed by:
//   1. Scheduled GitHub Actions cron (once daily at 03:00 KST) calling POST /api/revalidate-gallery + warming /gallery
//   2. Manual workflow_dispatch in GitHub Actions
//   3. 12-hour ISR fallback so signed Instagram CDN URLs never stay expired
export const getGalleryItems = unstable_cache(fetchInstagramGallery, [GALLERY_CACHE_KEY], {
  revalidate: GALLERY_REVALIDATE_SECONDS,
});
