import { ClientTestimonialSection } from "@/components/sections/ClientTestimonialSection";

// ─── Public types ─────────────────────────────────────────────────────────────

export interface VideoTestimonial {
  id: number;
  name: string;
  role?: string;
  quote: string;
  image: string;
  videoUrl?: string;
}

interface TestimonialsSectionProps {
  label: string;
  heading: string;
  testimonials: VideoTestimonial[];
}

// ─── Section ──────────────────────────────────────────────────────────────────

/** Home and Projects pages — shares the card design used on every other page. */
export function TestimonialsSection({
  label,
  heading,
  testimonials,
}: TestimonialsSectionProps) {
  return (
    <ClientTestimonialSection
      label={label}
      heading={heading}
      variant="card"
      // videoUrl is intentionally not passed: video playback is not enabled here.
      testimonials={testimonials.map((t) => ({
        quote: t.quote,
        author: t.name,
        authorRole: t.role,
        image: { src: t.image, alt: t.name },
      }))}
    />
  );
}
