import type { MetadataRoute } from 'next';
import { HOTEL } from '@/data/hotel';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${HOTEL.siteUrl}/sitemap.xml`,
    host: HOTEL.siteUrl,
  };
}
