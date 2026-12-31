import type { APIRoute } from 'astro';

export const prerender = false;

interface ExtractedMedia {
  label: string;
  type: 'mp4' | 'gif' | 'image' | 'mp3';
  quality: string;
  url: string;
}

function extractStatusId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'x.com' && host !== 'twitter.com' && host !== 'mobile.twitter.com') {
      return null;
    }
    const match = parsed.pathname.match(/\/status\/(\d+)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json().catch(() => null)) as { url?: string; format?: string } | null;
    const rawUrl = body?.url ?? '';
    const preferredFormat = body?.format ?? 'auto';

    const statusId = extractStatusId(rawUrl);
    if (!statusId) {
      return new Response(JSON.stringify({ error: 'Invalid public X / Twitter status URL.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const upstreamRes = await fetch(`https://api.fxtwitter.com/i/status/${statusId}`, {
      headers: {
        'User-Agent': 'XDownloaderOnline/1.0 (+https://xdownloaderonline.com)',
        Accept: 'application/json',
      },
    });

    if (!upstreamRes.ok) {
      return new Response(JSON.stringify({ error: 'Unable to fetch post metadata. Make sure the post is public.' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const payload = (await upstreamRes.json()) as {
      tweet?: {
        possibly_sensitive?: boolean;
        text?: string;
        author?: { screen_name?: string };
        media?: {
          videos?: Array<{
            type?: string;
            url?: string;
            width?: number;
            height?: number;
            variants?: Array<{ bitrate?: number; content_type?: string; url?: string }>;
          }>;
          photos?: Array<{ url?: string; width?: number; height?: number }>;
        };
      };
    };

    const tweet = payload?.tweet;
    if (!tweet) {
      return new Response(JSON.stringify({ error: 'Post not found or unavailable.' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (tweet.possibly_sensitive) {
      return new Response(
        JSON.stringify({
          code: 'NSFW_BLOCKED',
          error: 'Sensitive or restricted content cannot be processed.',
        }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const media: ExtractedMedia[] = [];

    if (tweet.media?.videos?.length) {
      for (const vid of tweet.media.videos) {
        const isGif = vid.type === 'gif';
        if (vid.variants?.length) {
          const mp4Variants = vid.variants
            .filter((v) => v.content_type === 'video/mp4' && v.url)
            .sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0));

          mp4Variants.forEach((variant, idx) => {
            if (!variant.url) return;
            const kbps = variant.bitrate ? `${Math.round(variant.bitrate / 1000)} kbps` : 'HD';
            media.push({
              label: isGif ? `GIF Loop (${idx === 0 ? 'HD' : 'Standard'})` : `MP4 Video ${idx === 0 ? 'Full HD' : `#${idx + 1}`}`,
              type: isGif ? 'gif' : 'mp4',
              quality: kbps,
              url: variant.url,
            });
          });
        } else if (vid.url) {
          media.push({
            label: isGif ? 'GIF Loop (HD)' : 'MP4 Video (HD)',
            type: isGif ? 'gif' : 'mp4',
            quality: vid.width && vid.height ? `${vid.width}x${vid.height}` : 'HD',
            url: vid.url,
          });
        }
      }
    }

    if (tweet.media?.photos?.length) {
      tweet.media.photos.forEach((photo, idx) => {
        if (!photo.url) return;
        media.push({
          label: `Original Photo #${idx + 1}`,
          type: 'image',
          quality: photo.width && photo.height ? `${photo.width}x${photo.height}` : 'Original',
          url: photo.url,
        });
      });
    }

    const filtered =
      preferredFormat !== 'auto' && preferredFormat !== 'mp3'
        ? media.filter((m) => m.type === preferredFormat)
        : media;

    const finalMedia = filtered.length > 0 ? filtered : media;

    if (finalMedia.length === 0) {
      return new Response(JSON.stringify({ error: 'No downloadable video, GIF, or photo found in this post.' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({
        author: tweet.author?.screen_name ?? '',
        text: tweet.text ?? '',
        media: finalMedia,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=300',
        },
      }
    );
  } catch {
    return new Response(JSON.stringify({ error: 'Unexpected error while extracting media.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
