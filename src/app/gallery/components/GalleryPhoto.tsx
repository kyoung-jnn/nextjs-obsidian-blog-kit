import Image from 'next/image';

interface Props {
  src: string;
  alt: string;
}

function GalleryPhoto({ src, alt }: Props) {
  return (
    <figure className="all-unset">
      <article className="bg-gray-4 dark:bg-gray-5 relative h-[600px] w-full cursor-zoom-in overflow-hidden rounded">
        <Image
          src={src}
          fill
          unoptimized
          alt={alt}
          style={{ objectFit: 'cover' }}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          data-pswp-src={src}
        />
      </article>
    </figure>
  );
}

export default GalleryPhoto;
