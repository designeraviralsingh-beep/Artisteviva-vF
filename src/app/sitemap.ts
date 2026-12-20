import type { MetadataRoute } from 'next';
import { getPublishedArtists, getAllShopProducts } from '@/lib/db';
import { getAllBlogPosts } from '@/lib/blogData';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://artisteviva.com').replace(/\/$/, '');
  const now = new Date();

  const staticPaths = [
    '',
    '/artists',
    '/shop',
    '/commissions',
    '/commissions/portrait-artists',
    '/blog',
    '/about',
    '/how-it-works',
    '/reviews',
    '/faq',
    '/contact',
    '/let-us-find-your-artist',
    '/request-a-quote',
    '/want-to-join',
    '/want-to-join/portrait-artist',
    '/want-to-join/shop-seller',
    '/privacy',
    '/terms',
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' || route === '/shop' || route === '/artists' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : 0.8,
  }));

  try {
    const artists = getPublishedArtists();
    for (const a of artists) {
      if (a.slug) {
        entries.push({
          url: `${siteUrl}/artists/${a.slug}`,
          lastModified: now,
          changeFrequency: 'weekly',
          priority: 0.75,
        });
      }
    }
  } catch {}

  try {
    const products = getAllShopProducts({ status: 'published' });
    for (const p of products) {
      if (p.slug) {
        entries.push({
          url: `${siteUrl}/shop/${p.slug}`,
          lastModified: now,
          changeFrequency: 'weekly',
          priority: 0.75,
        });
      }
    }
  } catch {}

  try {
    const posts = getAllBlogPosts();
    for (const post of posts) {
      if (post.slug) {
        entries.push({
          url: `${siteUrl}/blog/${post.slug}`,
          lastModified: now,
          changeFrequency: 'monthly',
          priority: 0.7,
        });
      }
    }
  } catch {}

  return entries;
}
