import Image from "next/image";
import type { ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Photography                                                          */
/* ------------------------------------------------------------------ */

interface PhotoProps {
  /** File stem under /public/img, e.g. "hero_columns". */
  image: string;
  alt: string;
  /** Aspect class, e.g. "aspect-[4/5]"; omit when the parent sizes the box. */
  aspect?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function Photo({ image, alt, aspect, className = "", priority = false, sizes = "(max-width: 759px) 100vw, 40vw" }: PhotoProps) {
  return (
    <div className={`photo-filter relative overflow-hidden bg-paper-3 ${aspect ?? ""} ${className}`}>
      <Image src={`/img/${image}.jpg`} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}

/** Photo with a mono caption underneath. */
export function Figure({ image, alt, caption, figNumber, aspect, className = "", priority = false, sizes }: Omit<PhotoProps, "className"> & { caption?: ReactNode; figNumber?: string; className?: string }) {
  return (
    <figure className={`m-0 ${className}`}>
      <Photo image={image} alt={alt} aspect={aspect} priority={priority} sizes={sizes} />
      {caption && (
      <figcaption className="pt-3.5">
        <span className="font-mono text-[11.5px] leading-normal text-ink-3">
          {figNumber && (
            <>
              <b className="font-medium text-accent">Fig. {figNumber}</b> —{" "}
            </>
          )}
          {caption}
        </span>
      </figcaption>
      )}
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* JSON-LD                                                              */
/* ------------------------------------------------------------------ */

/** Serialise structured data; `<` is escaped so a payload can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
