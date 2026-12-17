import type { MetadataRoute } from 'next';
import { HOTEL } from '@/data/hotel';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${HOTEL.siteUrl}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 }];
}
