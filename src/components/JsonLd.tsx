import { buildJsonLd } from '@/lib/seo';

export function JsonLd() {
  // JSON estático gerado no build a partir de dados confirmados; "<" escapado para não fechar a tag.
  const json = JSON.stringify(buildJsonLd()).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
