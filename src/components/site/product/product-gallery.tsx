import Image from "next/image";
import { Sparkle } from "@/components/brand/sparkle";

/** 2×2 grid on desktop (Verragio layout); swipeable strip on mobile. */
export function ProductGallery({
  images,
  name,
}: {
  images: { url: string; alt: string | null }[];
  name: string;
}) {
  if (!images.length) {
    return (
      <div className="flex aspect-square items-center justify-center bg-areia text-bordo/40">
        <Sparkle className="size-10" />
      </div>
    );
  }
  return (
    <>
      <ul className="-mx-4 scrollbar-none flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:hidden">
        {images.map((image, index) => (
          <li
            key={image.url}
            className="relative aspect-square w-[88%] shrink-0 snap-center bg-areia"
          >
            <Image
              src={image.url}
              alt={image.alt ?? name}
              fill
              sizes="90vw"
              loading={index === 0 ? "eager" : "lazy"}
              className="object-cover"
            />
          </li>
        ))}
      </ul>
      <ul className="hidden grid-cols-2 gap-2 lg:grid">
        {images.slice(0, 6).map((image, index) => (
          <li
            key={image.url}
            className={`relative aspect-square overflow-hidden bg-areia ${images.length === 1 ? "col-span-2" : ""}`}
          >
            <Image
              src={image.url}
              alt={image.alt ?? name}
              fill
              sizes="(min-width: 1024px) 30vw, 50vw"
              loading={index < 2 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : undefined}
              quality={90}
              className="object-cover transition-transform duration-[1200ms] ease-(--ease-luxe) hover:scale-105"
            />
          </li>
        ))}
      </ul>
    </>
  );
}
