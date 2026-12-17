import manifest from '@/data/media-manifest.json';

type Entry = { w: number; h: number; widths: number[]; color: string };
const MEDIA = manifest as Record<string, Entry>;

export function mediaEntry(slug: string): Entry {
  const entry = MEDIA[slug];
  if (!entry) throw new Error(`Foto não encontrada no manifesto: ${slug}`);
  return entry;
}

export function mediaSrc(slug: string, maxWidth = 1600, ext: 'webp' | 'avif' = 'webp'): string {
  const { widths } = mediaEntry(slug);
  const w = [...widths].reverse().find((x) => x <= maxWidth) ?? widths[0];
  return `/media/${slug}-${w}.${ext}`;
}

const srcSet = (slug: string, ext: string) =>
  mediaEntry(slug)
    .widths.map((w) => `/media/${slug}-${w}.${ext} ${w}w`)
    .join(', ');

type PictureProps = {
  slug: string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Mostra a cor dominante enquanto a foto carrega. */
  placeholder?: boolean;
  style?: React.CSSProperties;
};

/** Foto oficial do hotel servida em AVIF/WebP responsivo, sem ampliar além do original. */
export function Picture({ slug, alt, sizes, className, imgClassName, priority, placeholder = true, style }: PictureProps) {
  const entry = mediaEntry(slug);
  return (
    <picture className={className} style={style}>
      <source type="image/avif" srcSet={srcSet(slug, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(slug, 'webp')} sizes={sizes} />
      <img
        src={mediaSrc(slug)}
        alt={alt}
        width={entry.w}
        height={entry.h}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : undefined}
        className={imgClassName}
        style={placeholder ? { backgroundColor: entry.color } : undefined}
      />
    </picture>
  );
}
