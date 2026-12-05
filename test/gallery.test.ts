import assert from 'node:assert/strict';
import test from 'node:test';

import { mapInstagramMediaToGalleryItems } from '../src/lib/instagram.ts';

test('maps IMAGE and VIDEO nodes without captions', () => {
  const items = mapInstagramMediaToGalleryItems([
    {
      id: '1',
      media_type: 'IMAGE',
      media_url: 'https://scontent.cdninstagram.com/photo-1.jpg',
      timestamp: '2026-12-01T09:00:00+0000',
    },
    {
      id: '2',
      media_type: 'VIDEO',
      media_url: 'https://scontent.cdninstagram.com/video-1.mp4',
      thumbnail_url: 'https://scontent.cdninstagram.com/video-1-thumb.jpg',
      timestamp: '2026-12-02T09:00:00+0000',
    },
  ]);

  assert.deepEqual(items, [
    {
      id: '1',
      type: 'image',
      src: 'https://scontent.cdninstagram.com/photo-1.jpg',
      alt: 'Gallery photo (2026-12-01)',
    },
    {
      id: '2',
      type: 'video',
      src: 'https://scontent.cdninstagram.com/video-1.mp4',
      poster: 'https://scontent.cdninstagram.com/video-1-thumb.jpg',
      alt: 'Gallery photo (2026-12-02)',
    },
  ]);
});

test('takes only the first slide for CAROUSEL_ALBUM', () => {
  const items = mapInstagramMediaToGalleryItems([
    {
      id: 'carousel-1',
      media_type: 'CAROUSEL_ALBUM',
      media_url: 'https://scontent.cdninstagram.com/fallback.jpg',
      timestamp: '2026-12-03T12:00:00+0000',
      children: {
        data: [
          {
            id: 'c1',
            media_type: 'IMAGE',
            media_url: 'https://scontent.cdninstagram.com/slide-1.jpg',
          },
          {
            id: 'c2',
            media_type: 'IMAGE',
            media_url: 'https://scontent.cdninstagram.com/slide-2.jpg',
          },
        ],
      },
    },
    {
      id: 'carousel-2',
      media_type: 'CAROUSEL_ALBUM',
      timestamp: '2026-12-04T12:00:00+0000',
      children: {
        data: [
          {
            id: 'c3',
            media_type: 'VIDEO',
            media_url: 'https://scontent.cdninstagram.com/slide-video.mp4',
            thumbnail_url: 'https://scontent.cdninstagram.com/slide-video-thumb.jpg',
          },
          {
            id: 'c4',
            media_type: 'IMAGE',
            media_url: 'https://scontent.cdninstagram.com/slide-4.jpg',
          },
        ],
      },
    },
  ]);

  assert.deepEqual(items, [
    {
      id: 'carousel-1',
      type: 'image',
      src: 'https://scontent.cdninstagram.com/slide-1.jpg',
      alt: 'Gallery photo (2026-12-03)',
    },
    {
      id: 'carousel-2',
      type: 'video',
      src: 'https://scontent.cdninstagram.com/slide-video.mp4',
      poster: 'https://scontent.cdninstagram.com/slide-video-thumb.jpg',
      alt: 'Gallery photo (2026-12-04)',
    },
  ]);
});

test('falls back cleanly when VIDEO lacks media_url or nodes have no URL', () => {
  const items = mapInstagramMediaToGalleryItems([
    {
      id: 'v-thumb-only',
      media_type: 'VIDEO',
      thumbnail_url: 'https://scontent.cdninstagram.com/reel-thumb.jpg',
    },
    {
      id: 'empty-image',
      media_type: 'IMAGE',
    },
  ]);

  assert.deepEqual(items, [
    {
      id: 'v-thumb-only',
      type: 'image',
      src: 'https://scontent.cdninstagram.com/reel-thumb.jpg',
      alt: 'Gallery photo',
    },
  ]);
});
