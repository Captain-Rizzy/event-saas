import { trpc } from "@/lib/trpc";
import { useState } from "react";

export default function GallerySection() {
  const { data: images, isLoading } = trpc.gallery.listImages.useQuery();
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);

  return (
    <section id="gallery" className="py-24 md:py-32 bg-background relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold-500/30 to-transparent" />
      </div>

      <div className="container relative z-10">
        <div className="text-center mb-16">
          <p className="font-display text-xs tracking-[0.4em] uppercase text-gold-500 mb-4">
            Moments Captured
          </p>
          <div className="deco-divider max-w-xs mx-auto mb-6">
            <span className="text-gold-500/60 text-sm">◆</span>
          </div>
          <h2 className="section-title text-foreground mb-4">Gallery</h2>
          <p className="section-subtitle">A glimpse into the grandeur</p>
        </div>

        {isLoading ? (
          <div className="columns-2 md:columns-3 gap-4 space-y-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className={`w-full bg-onyx-800/50 animate-shimmer break-inside-avoid mb-4 ${
                  i % 3 === 0 ? "h-64" : i % 2 === 0 ? "h-48" : "h-56"
                }`}
              />
            ))}
          </div>
        ) : images && images.length > 0 ? (
          <div className="columns-2 md:columns-3 gap-4">
            {images.map((img) => (
              <div
                key={img.id}
                className="break-inside-avoid mb-4 group relative overflow-hidden cursor-pointer border border-gold-500/10 hover:border-gold-500/40 transition-colors"
                onClick={() => setLightboxImg(img.url)}
              >
                <img
                  src={img.url}
                  alt={img.caption ?? "Gallery image"}
                  className="w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                {img.caption && (
                  <div className="absolute inset-0 bg-onyx-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <p className="font-serif text-gold-300 italic text-sm">{img.caption}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="font-serif text-onyx-400 italic text-lg">
              Gallery images will be added soon.
            </p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            className="absolute top-6 right-6 text-onyx-400 hover:text-gold-400 transition-colors"
            onClick={() => setLightboxImg(null)}
          >
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            src={lightboxImg}
            alt="Gallery"
            className="max-w-full max-h-[90vh] object-contain border border-gold-500/20"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
