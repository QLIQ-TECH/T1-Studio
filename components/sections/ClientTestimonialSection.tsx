'use client';

import Image from 'next/image';
import { Play, X, ChevronLeft, ChevronRight, ArrowRight, User } from 'lucide-react';
import { motion, useInView } from 'framer-motion';
import { useLocale } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';

const EASE = [0.22, 1, 0.36, 1] as const;

// ─── Public types ─────────────────────────────────────────────────────────────

export interface ClientTestimonialItem {
  quote: string;
  author: string;
  authorRole?: string;
  image: { src: string; alt: string };
  avatar?: { src: string; alt: string };
  badge?: string;
  readTime?: string;
  videoUrl?: string;
}

export interface ClientTestimonialSectionProps {
  label: string;
  heading: string;
  /** Single testimonial used by the banner variant */
  testimonial?: ClientTestimonialItem;
  /** Multiple testimonials used by the card carousel variant */
  testimonials?: ClientTestimonialItem[];
  playLabel?: string;
  closeLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  variant?: 'banner' | 'card';
}

// ─── Video modal ──────────────────────────────────────────────────────────────

function VideoModal({
  url,
  title,
  closeLabel,
  onClose,
}: {
  url: string;
  title: string;
  closeLabel: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="absolute -top-10 right-0 flex size-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-200 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="size-4" aria-hidden="true" />
        </button>

        <div className="relative aspect-video overflow-hidden rounded-xl">
          <iframe
            src={url}
            title={title}
            className="size-full"
            allow="autoplay; fullscreen"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}

// ─── Banner variant (default) ─────────────────────────────────────────────────

function BannerLayout({
  label,
  heading,
  testimonial,
  playLabel,
  inView,
  onPlay,
}: {
  label: string;
  heading: string;
  testimonial: ClientTestimonialItem;
  playLabel: string;
  inView: boolean;
  onPlay: () => void;
}) {
  return (
    <div className="relative min-h-[360px] w-full aspect-[21/9]">
      <Image
        src={testimonial.image.src}
        alt={testimonial.image.alt}
        fill
        sizes="100vw"
        className="object-cover object-center"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.88) 30%, rgba(0,0,0,0.45) 58%, transparent 78%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 lg:hidden"
        style={{
          background:
            'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 60%)',
        }}
      />

      <div className="absolute inset-0 flex flex-col justify-between p-8 sm:p-12 lg:p-16">
        <motion.div
          className="flex flex-col gap-1.5"
          initial={{ opacity: 0, y: 14 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
            {label}
          </p>
          <h2
            id="client-testimonial-heading"
            className="text-2xl font-bold text-white sm:text-3xl"
          >
            {heading}
          </h2>
        </motion.div>

        <div className="flex items-end justify-between gap-6">
          <motion.div
            className="max-w-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
          >
            <blockquote>
              <p className="mb-4 text-2xl font-semibold leading-snug text-white sm:text-3xl lg:text-[2rem] lg:leading-[1.3]">
                &ldquo;{testimonial.quote}&rdquo;
              </p>
              <cite className="text-sm font-semibold text-white not-italic">
                {testimonial.author}
              </cite>
            </blockquote>
          </motion.div>

          {testimonial.videoUrl && (
            <motion.div
              className="shrink-0"
              initial={{ opacity: 0, scale: 0.75 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5, ease: EASE, delay: 0.25 }}
            >
              <button
                type="button"
                onClick={onPlay}
                aria-label={playLabel}
                className="flex size-14 items-center justify-center rounded-full bg-white text-black transition-transform duration-200 motion-safe:hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <Play className="size-5 fill-current ms-0.5" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Single card ──────────────────────────────────────────────────────────────

// function TestimonialCard({
//   testimonial,
//   playLabel,
//   index,
//   onPlay,
// }: {
//   testimonial: ClientTestimonialItem;
//   playLabel: string;
//   index: number;
//   onPlay: () => void;
// }) {
//   if (!testimonial?.image) return null;

//   return (
//     <div className="relative overflow-hidden rounded-2xl aspect-[4/3] sm:aspect-[16/9]">
//       <Image
//         src={testimonial.image.src}
//         alt={testimonial.image.alt}
//         fill
//         sizes="(max-width: 640px) 100vw, (max-width: 1280px) 90vw, 1280px"
//         className="object-cover object-center"
//         priority={index === 0}
//       />

//       <div
//         aria-hidden="true"
//         className="absolute inset-0"
//         style={{
//           background:
//             'linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.8) 100%)',
//         }}
//       />

//       <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-8">
//         {/* Top row: badge + read time */}
//         <div className="flex items-center justify-between">
//           {testimonial.badge && (
//             <span className="rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
//               {testimonial.badge}
//             </span>
//           )}
//           {testimonial.readTime && (
//             <span className="ms-auto text-xs font-medium text-white/70">
//               {testimonial.readTime}
//             </span>
//           )}
//         </div>

//         {/* Center: play button + quote */}
//         <div className="flex flex-col items-center gap-5 text-center">
//           {testimonial.videoUrl && (
//             <button
//               type="button"
//               onClick={onPlay}
//               aria-label={playLabel}
//               className="flex size-14 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm transition-all duration-200 hover:bg-white/30 motion-safe:hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
//             >
//               <Play className="size-5 fill-current ms-0.5" aria-hidden="true" />
//             </button>
//           )}
//           <blockquote>
//             <p className="text-lg font-semibold leading-snug text-white sm:text-xl lg:text-2xl lg:leading-snug">
//               &ldquo;{testimonial.quote}&rdquo;
//             </p>
//           </blockquote>
//         </div>

//         {/* Bottom: avatar + name + role */}
//         <div className="flex items-center gap-3">
//           {testimonial.avatar && (
//             <div className="relative size-10 shrink-0 overflow-hidden rounded-full ring-2 ring-white/30">
//               <Image
//                 src={testimonial.avatar.src}
//                 alt={testimonial.avatar.alt}
//                 fill
//                 sizes="40px"
//                 className="object-cover"
//               />
//             </div>
//           )}
//           <cite className="not-italic">
//             <p className="text-sm font-semibold text-white">{testimonial.author}</p>
//             {testimonial.authorRole && (
//               <p className="text-xs text-white/60">{testimonial.authorRole}</p>
//             )}
//           </cite>
//         </div>
//       </div>
//     </div>
//   );
// }
function TestimonialCard({
  testimonial,
  playLabel,
  index,
  isActive,
  onPlay,
}: {
  testimonial: ClientTestimonialItem;
  playLabel: string;
  index: number;
  isActive: boolean;
  onPlay: () => void;
}) {
  const isArabic = useLocale() === 'ar';
  const quoteRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [isClipped, setIsClipped] = useState(false);

  // Offer "Read more" only when the quote does not fit in three lines
  useEffect(() => {
    const el = quoteRef.current;
    if (!el || expanded) return;
    const observer = new ResizeObserver(() =>
      setIsClipped(el.scrollHeight > el.clientHeight + 1),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [expanded, testimonial.quote]);

  if (!testimonial?.image) return null;

  const title = testimonial.author || testimonial.authorRole;
  const subtitle = testimonial.author ? testimonial.authorRole : undefined;

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border bg-white/[0.04] transition-colors duration-500',
        isActive ? 'border-white/50' : 'border-white/15 hover:border-white/35',
      )}
    >
      {/* Photo */}
      <div className="relative isolate aspect-[16/9] w-full shrink-0 overflow-hidden bg-white/5">
        {testimonial.image.src && (
          <Image
            src={testimonial.image.src}
            alt={testimonial.image.alt || testimonial.author}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 440px"
            className="object-cover object-center motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-in-out motion-safe:group-hover:scale-[1.07]"
            fetchPriority={index === 0 ? 'high' : 'auto'}
            draggable={false}
          />
        )}
      </div>

      {/* Quote */}
      <div className="flex flex-1 flex-col p-6 lg:px-9 lg:py-7">
        <div className="mb-2 flex items-start justify-between gap-3">
          <span
            aria-hidden="true"
            className="block h-7 font-serif text-6xl leading-none text-white"
          >
            &ldquo;
          </span>

          {(testimonial.badge || testimonial.readTime) && (
            <span className="text-xs text-white/50">
              {[testimonial.badge, testimonial.readTime].filter(Boolean).join(' · ')}
            </span>
          )}
        </div>

        <blockquote>
          <p
            ref={quoteRef}
            className={cn(
              'text-[15px] leading-relaxed text-white/90 lg:text-base',
              !expanded && 'line-clamp-3',
            )}
          >
            {testimonial.quote}
          </p>

          {(isClipped || expanded) && (
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((value) => !value)}
              className="group/more mt-3 inline-flex items-center gap-2 text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {expanded
                ? isArabic ? 'عرض أقل' : 'Show less'
                : isArabic ? 'اقرأ المزيد' : 'Read more'}
              <ArrowRight
                aria-hidden="true"
                className={cn(
                  'size-4 transition-transform duration-300',
                  expanded
                    ? '-rotate-90'
                    : 'rtl:rotate-180 motion-safe:group-hover/more:translate-x-1 rtl:motion-safe:group-hover/more:-translate-x-1',
                )}
              />
            </button>
          )}
        </blockquote>

        {/* Client — pinned to the bottom so the dividers line up */}
        <div className="mt-auto pt-6">
          <div className="flex items-center gap-4 border-t border-white/15 pt-5">
            {testimonial.avatar?.src ? (
              <div className="relative size-10 shrink-0 overflow-hidden rounded-full">
                <Image
                  src={testimonial.avatar.src}
                  alt={testimonial.avatar.alt || testimonial.author}
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
            ) : (
              <User className="size-6 shrink-0 text-white/80" strokeWidth={1.5} aria-hidden="true" />
            )}

            <cite className="min-w-0 not-italic">
              <p className="truncate text-base font-medium text-white">{title}</p>

              {subtitle && (
                <p className="mt-1 truncate text-xs uppercase tracking-[0.18em] text-white/50">
                  {subtitle}
                </p>
              )}
            </cite>

            {testimonial.videoUrl && (
              <button
                type="button"
                onClick={onPlay}
                aria-label={playLabel}
                className="ms-auto flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform duration-200 motion-safe:hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <Play className="size-4 fill-current ms-0.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

// ─── Card carousel variant ────────────────────────────────────────────────────

function CardCarouselLayout({
  label,
  heading,
  testimonials,
  playLabel,
  prevLabel,
  nextLabel,
  inView,
  onPlay,
}: {
  label: string;
  heading: string;
  testimonials: ClientTestimonialItem[];
  playLabel: string;
  prevLabel: string;
  nextLabel: string;
  inView: boolean;
  onPlay: (item: ClientTestimonialItem) => void;
}) {
  const isRtl = useLocale() === 'ar';
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [snapCount, setSnapCount] = useState(0);

  const updateState = useCallback((api: CarouselApi) => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    setCanPrev(api.canScrollPrev());
    setCanNext(api.canScrollNext());
    setSnapCount(api.scrollSnapList().length);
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
    api.on('select', updateState);
    api.on('reInit', updateState);
    return () => {
      api.off('select', updateState);
      api.off('reInit', updateState);
    };
  }, [api, updateState]);

  return (
    <div className="page-wrap py-16">
      {/* Header */}
      <motion.div
        className="mb-10"
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-white/60">
          {label}
        </p>
        <h2
          id="client-testimonial-heading"
          className="text-2xl font-bold text-white sm:text-3xl lg:text-4xl xl:text-5xl"
        >
          {heading}
        </h2>
      </motion.div>

      {/* Carousel */}
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.75, ease: EASE, delay: 0.15 }}
      >
        <Carousel
          opts={{
            loop: true,
            align: 'start',
            direction: isRtl ? 'rtl' : 'ltr',
          }}
          setApi={handleApi}
          className="w-full"
        >
          <CarouselContent className="-ml-6 rtl:ml-0 rtl:-mr-6">
            {testimonials.map((item, i) => (
              <CarouselItem
                key={`${item.author}-${i}`}
                className="pl-6 rtl:pl-0 rtl:pr-6 sm:basis-1/2 lg:basis-1/3"
                aria-label={`Testimonial ${i + 1} of ${testimonials.length} — ${item.author}`}
              >
                <TestimonialCard
                  testimonial={item}
                  playLabel={playLabel}
                  index={i}
                  isActive={i === current}
                  onPlay={() => onPlay(item)}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        {/* Prev / next + dots — hidden when everything already fits in view */}
        {snapCount > 1 && (
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <button
              type="button"
              aria-label={prevLabel}
              disabled={!canPrev}
              onClick={() => api?.scrollPrev()}
              className="flex size-14 items-center justify-center rounded-full border text-white transition-colors duration-200 hover:border-white hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C] border-white/20"
            >
              <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label={nextLabel}
              disabled={!canNext}
              onClick={() => api?.scrollNext()}
              className="flex size-14 items-center justify-center rounded-full border text-white transition-colors duration-200 hover:border-white hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0C0C] border-white/60"
            >
              <ChevronRight className="size-5 rtl:rotate-180" aria-hidden="true" />
            </button>

            <div className="flex items-center ms-6">
              {Array.from({ length: snapCount }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to testimonial ${i + 1}`}
                  aria-current={i === current}
                  onClick={() => api?.scrollTo(i)}
                  className="group/dot flex size-6 items-center justify-center focus-visible:outline-none"
                >
                  <span
                    className={cn(
                      'size-2 rounded-full transition-colors duration-300 group-focus-visible/dot:ring-2 group-focus-visible/dot:ring-white',
                      i === current ? 'bg-white' : 'bg-white/30 group-hover/dot:bg-white/60',
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────

export function ClientTestimonialSection({
  label,
  heading,
  testimonial,
  testimonials,
  playLabel = 'Play video testimonial',
  closeLabel = 'Close video',
  prevLabel = 'Previous testimonial',
  nextLabel = 'Next testimonial',
  variant = 'banner',
}: ClientTestimonialSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, {
    once: true,
    margin: '-60px',
  });

  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  // Resolve the list used by the card carousel
  const cardItems: ClientTestimonialItem[] =
    testimonials && testimonials.length > 0
      ? testimonials
      : testimonial
        ? [testimonial]
        : [];

  // The banner variant still needs a single item
  const bannerItem = testimonial ?? cardItems[0];

  if (variant === 'banner' && !bannerItem) return null;
  if (variant === 'card' && cardItems.length === 0) return null;

  return (
    <>
      <section
        ref={ref}
        aria-labelledby="client-testimonial-heading"
        className="relative w-full overflow-hidden"
      >
        {variant === 'card' ? (
          <CardCarouselLayout
            label={label}
            heading={heading}
            testimonials={cardItems}
            playLabel={playLabel}
            prevLabel={prevLabel}
            nextLabel={nextLabel}
            inView={inView}
            onPlay={(item) => item.videoUrl && setActiveVideo(item.videoUrl)}
          />
        ) : (
          <BannerLayout
            label={label}
            heading={heading}
            testimonial={bannerItem!}
            playLabel={playLabel}
            inView={inView}
            onPlay={() => bannerItem?.videoUrl && setActiveVideo(bannerItem.videoUrl)}
          />
        )}
      </section>

      {/* Video modal — outside section to avoid stacking-context clipping */}
      {activeVideo && (
        <VideoModal
          url={activeVideo}
          title={playLabel}
          closeLabel={closeLabel}
          onClose={() => setActiveVideo(null)}
        />
      )}
    </>
  );
}
