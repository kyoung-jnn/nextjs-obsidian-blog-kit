interface Props {
  src: string;
  poster?: string;
  alt: string;
}

function GalleryVideo({ src, poster, alt }: Props) {
  return (
    <video
      loop
      autoPlay
      muted
      playsInline
      poster={poster}
      aria-label={alt}
      className="bg-gray-4 dark:bg-gray-5 relative h-[600px] w-full overflow-hidden rounded object-cover"
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}

export default GalleryVideo;
