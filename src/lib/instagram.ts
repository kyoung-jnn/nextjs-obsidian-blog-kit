export type GalleryItem =
  | {
      id: string;
      type: 'image';
      src: string;
      alt: string;
    }
  | {
      id: string;
      type: 'video';
      src: string;
      poster?: string;
      alt: string;
    };

export interface InstagramMediaChild {
  id?: string;
  media_type: 'IMAGE' | 'VIDEO';
  media_url?: string;
  thumbnail_url?: string;
}

export interface InstagramMediaNode {
  id: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url?: string;
  thumbnail_url?: string;
  timestamp?: string;
  children?: {
    data?: InstagramMediaChild[];
  };
}

interface InstagramMediaResponse {
  data?: InstagramMediaNode[];
  paging?: {
    next?: string;
  };
  error?: {
    message?: string;
    code?: number;
  };
}

const GRAPH_API_BASE = 'https://graph.facebook.com';
const DEFAULT_GRAPH_API_VERSION = 'v27.0';
const PAGE_LIMIT = 100;
const MAX_PAGES = 5;
const MEDIA_FIELDS =
  'id,media_type,media_url,thumbnail_url,timestamp,children{media_type,media_url,thumbnail_url}';

const formatAlt = (timestamp?: string): string => {
  if (!timestamp) return 'Gallery photo';
  const date = timestamp.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? `Gallery photo (${date})` : 'Gallery photo';
};

export const mapInstagramMediaToGalleryItems = (nodes: InstagramMediaNode[]): GalleryItem[] => {
  const items: GalleryItem[] = [];

  for (const node of nodes) {
    const alt = formatAlt(node.timestamp);

    if (node.media_type === 'IMAGE') {
      if (node.media_url) {
        items.push({ id: node.id, type: 'image', src: node.media_url, alt });
      }
      continue;
    }

    if (node.media_type === 'VIDEO') {
      if (node.media_url) {
        items.push({
          id: node.id,
          type: 'video',
          src: node.media_url,
          poster: node.thumbnail_url,
          alt,
        });
      } else if (node.thumbnail_url) {
        items.push({ id: node.id, type: 'image', src: node.thumbnail_url, alt });
      }
      continue;
    }

    if (node.media_type === 'CAROUSEL_ALBUM') {
      const firstChild = node.children?.data?.[0];

      if (firstChild) {
        if (firstChild.media_type === 'VIDEO' && firstChild.media_url) {
          items.push({
            id: node.id,
            type: 'video',
            src: firstChild.media_url,
            poster: firstChild.thumbnail_url ?? node.thumbnail_url,
            alt,
          });
        } else {
          const src = firstChild.media_url ?? firstChild.thumbnail_url ?? node.media_url;
          if (src) {
            items.push({ id: node.id, type: 'image', src, alt });
          }
        }
      } else if (node.media_url) {
        items.push({ id: node.id, type: 'image', src: node.media_url, alt });
      }
    }
  }

  return items;
};

export const fetchInstagramGallery = async (): Promise<GalleryItem[]> => {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID;

  if (!accessToken || !userId) {
    console.warn(
      '[gallery] INSTAGRAM_ACCESS_TOKEN or INSTAGRAM_USER_ID is not set — returning empty gallery.',
    );
    return [];
  }

  const version = process.env.INSTAGRAM_GRAPH_API_VERSION || DEFAULT_GRAPH_API_VERSION;
  const initialUrl = new URL(`${GRAPH_API_BASE}/${version}/${encodeURIComponent(userId)}/media`);
  initialUrl.searchParams.set('fields', MEDIA_FIELDS);
  initialUrl.searchParams.set('limit', String(PAGE_LIMIT));
  initialUrl.searchParams.set('access_token', accessToken);

  const nodes: InstagramMediaNode[] = [];
  let nextUrl: string | undefined = initialUrl.toString();

  for (let page = 0; page < MAX_PAGES && nextUrl; page += 1) {
    const res = await fetch(nextUrl, { cache: 'no-store' });
    const body = (await res.json()) as InstagramMediaResponse;

    if (!res.ok || body.error) {
      const detail = body.error?.message ?? `HTTP ${res.status}`;
      throw new Error(`[gallery] Instagram Graph API request failed: ${detail}`);
    }

    if (Array.isArray(body.data)) {
      nodes.push(...body.data);
    }

    nextUrl = body.paging?.next;
  }

  return mapInstagramMediaToGalleryItems(nodes);
};
