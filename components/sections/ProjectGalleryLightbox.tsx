"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { motion } from "framer-motion";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

export interface GalleryImage {
  src: string;
  alt: string;
}

interface ProjectGalleryLightboxProps {
  images: GalleryImage[];
  initialIndex: number;
  title?: string;
  onClose: () => void;
}

function NavButton({
  direction,
  onClick,
  disabled,
}: {
  direction: "prev" | "next";
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={direction === "prev" ? "Previous photo" : "Next photo"}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 z-10 -translate-y-1/2 flex size-11 sm:size-12 items-center justify-center rounded-full bg-white shadow-md transition-all duration-200",
        "hover:bg-white/90 disabled:pointer-events-none disabled:opacity-40",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black",
        "motion-safe:hover:scale-105 motion-safe:active:scale-95",
        direction === "prev" ? "left-2 sm:left-6" : "right-2 sm:right-6",
      )}
    >
      {direction === "prev" ? (
        <ChevronLeft className="size-5 text-[#0C0C0C]" aria-hidden="true" />
      ) : (
        <ChevronRight className="size-5 text-[#0C0C0C]" aria-hidden="true" />
      )}
    </button>
  );
}

function Dots({
  count,
  active,
  onSelect,
}: {
  count: number;
  active: number;
  onSelect: (i: number) => void;
}) {
  if (count > 24) return null;
  return (
    <div
      role="tablist"
      aria-label="Photo indicators"
      className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2"
    >
      {Array.from({ length: count }).map((_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-label={`Go to photo ${i + 1}`}
          aria-selected={i === active}
          onClick={() => onSelect(i)}
          className={cn(
            "size-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black",
            i === active ? "bg-white scale-125" : "bg-white/40 hover:bg-white/70",
          )}
        />
      ))}
    </div>
  );
}

export function ProjectGalleryLightbox({
  images,
  initialIndex,
  title,
  onClose,
}: ProjectGalleryLightboxProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(initialIndex);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateState = useCallback((a: CarouselApi) => {
    if (!a) return;
    setCurrent(a.selectedScrollSnap());
    setCanPrev(a.canScrollPrev());
    setCanNext(a.canScrollNext());
  }, []);

  const handleApi = useCallback(
    (nextApi: CarouselApi) => {
      setApi(nextApi);
      updateState(nextApi);
    },
    [updateState],
  );

  useEffect(() => {
    if (!api) return;
    api.on("select", updateState);
    api.on("reInit", updateState);
    return () => {
      api.off("select", updateState);
      api.off("reInit", updateState);
    };
  }, [api, updateState]);

  const scrollTo = useCallback((i: number) => api?.scrollTo(i), [api]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  if (images.length === 0) return null;

  const multiple = images.length > 1;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={title ? `${title} gallery` : "Photo gallery"}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-3 sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Close gallery"
        onClick={onClose}
        className="absolute right-3 top-3 z-20 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-200 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black sm:right-6 sm:top-6"
      >
        <X className="size-5" aria-hidden="true" />
      </button>

      {title && (
        <div className="absolute left-3 top-3 z-20 text-sm font-medium text-white/70 sm:left-6 sm:top-6">
          {title}
        </div>
      )}

      <motion.div
        className="relative w-full max-w-5xl"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
      >
        <Carousel
          opts={{ loop: true, startIndex: initialIndex, align: "center" }}
          setApi={handleApi}
          className="w-full"
        >
          <CarouselContent className="-ml-0">
            {images.map((img, i) => (
              <CarouselItem
                key={img.src + i}
                className="pl-0"
                aria-label={`Photo ${i + 1} of ${images.length}`}
              >
                <div className="relative mx-auto flex h-[65vh] w-full items-center justify-center sm:h-[78vh]">
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    sizes="100vw"
                    className="object-contain"
                    priority={i === initialIndex}
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {multiple && (
            <>
              <NavButton
                direction="prev"
                onClick={() => api?.scrollPrev()}
                disabled={!canPrev}
              />
              <NavButton
                direction="next"
                onClick={() => api?.scrollNext()}
                disabled={!canNext}
              />
              <Dots count={images.length} active={current} onSelect={scrollTo} />
            </>
          )}
        </Carousel>

        {multiple && (
          <div className="mt-4 text-center text-sm font-medium text-white/60">
            {current + 1} / {images.length}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
