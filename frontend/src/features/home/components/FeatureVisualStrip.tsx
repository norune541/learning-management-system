import { Card, CardContent } from '@/components/ui/card';
import { VISUAL_STRIP_ITEMS, type VisualStripItem } from '../data/landingContent';
import { useInViewReveal } from '../hooks/useScrollMotion';

function AnimatedCardArtwork({ id }: { id: VisualStripItem['id'] }) {
  switch (id) {
    case 'experiments':
      return (
        <svg viewBox="0 0 160 112" className="size-full" fill="none" aria-hidden="true">
          <rect
            x="44"
            y="18"
            width="72"
            height="76"
            rx="16"
            className="fill-card stroke-border"
            strokeWidth="2"
          />
          <rect x="52" y="34" width="56" height="14" rx="5" className="fill-course-entrepreneurship" />
          <rect x="52" y="52" width="56" height="14" rx="5" className="fill-muted" />
          <rect x="52" y="70" width="56" height="14" rx="5" className="fill-secondary" />
          <circle cx="68" cy="24" r="4" className="anim-droplet fill-primary" />
          <circle
            cx="90"
            cy="20"
            r="3.5"
            className="anim-droplet fill-primary"
            style={{ animationDelay: '0.8s' }}
          />
          <circle
            cx="80"
            cy="96"
            r="4.5"
            className="anim-droplet fill-status-approved-foreground"
            style={{ animationDelay: '0.4s' }}
          />
        </svg>
      );

    case 'arduino':
      return (
        <svg viewBox="0 0 160 112" className="size-full" fill="none" aria-hidden="true">
          <rect
            x="32"
            y="24"
            width="96"
            height="64"
            rx="14"
            className="fill-card stroke-border"
            strokeWidth="2"
          />
          <path
            d="M48 56 H72 L82 42 H112"
            className="svg-flow-dash stroke-primary"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="52" cy="56" r="6" className="fill-accent" />
          <circle cx="80" cy="42" r="8" className="fill-primary/20" />
          <circle
            cx="80"
            cy="42"
            r="4.5"
            className="anim-droplet fill-primary"
            style={{ animationDuration: '1.8s' }}
          />
          <rect x="96" y="64" width="22" height="10" rx="4" className="fill-status-approved" />
        </svg>
      );

    case 'review':
      return (
        <svg viewBox="0 0 160 112" className="size-full" fill="none" aria-hidden="true">
          <rect
            x="34"
            y="20"
            width="92"
            height="72"
            rx="14"
            className="fill-card stroke-border"
            strokeWidth="2"
          />
          <rect x="46" y="34" width="46" height="8" rx="4" className="fill-muted" />
          <rect x="46" y="48" width="66" height="8" rx="4" className="fill-muted" />
          <rect x="46" y="64" width="38" height="14" rx="7" className="fill-status-approved" />
          <circle
            cx="114"
            cy="70"
            r="14"
            className="fill-primary transition-transform duration-500 group-hover:scale-110"
          />
          <path
            d="M108 70 L112.5 74.5 L121 65.5"
            stroke="white"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'quiz':
      return (
        <svg viewBox="0 0 160 112" className="size-full" fill="none" aria-hidden="true">
          <rect
            x="34"
            y="20"
            width="92"
            height="72"
            rx="14"
            className="fill-card stroke-border"
            strokeWidth="2"
          />
          <rect
            x="52"
            y="58"
            width="14"
            height="22"
            rx="4"
            className="anim-wave-bar fill-primary/40"
          />
          <rect
            x="73"
            y="44"
            width="14"
            height="36"
            rx="4"
            className="anim-wave-bar fill-primary/70"
            style={{ animationDelay: '0.3s' }}
          />
          <rect
            x="94"
            y="32"
            width="14"
            height="48"
            rx="4"
            className="anim-wave-bar fill-primary"
            style={{ animationDelay: '0.6s' }}
          />
        </svg>
      );

    case 'assistants':
      return (
        <svg viewBox="0 0 160 112" className="size-full" fill="none" aria-hidden="true">
          <rect
            x="28"
            y="22"
            width="76"
            height="30"
            rx="12"
            className="fill-card stroke-border transition-transform duration-500 group-hover:-translate-y-1"
            strokeWidth="2"
          />
          <rect x="40" y="34" width="44" height="6" rx="3" className="fill-primary/70" />
          <rect
            x="54"
            y="60"
            width="78"
            height="30"
            rx="12"
            className="fill-primary transition-transform duration-500 group-hover:translate-y-1"
          />
          <circle cx="76" cy="75" r="3" className="anim-droplet fill-primary-foreground" />
          <circle
            cx="90"
            cy="75"
            r="3"
            className="anim-droplet fill-primary-foreground"
            style={{ animationDelay: '0.25s' }}
          />
          <circle
            cx="104"
            cy="75"
            r="3"
            className="anim-droplet fill-primary-foreground"
            style={{ animationDelay: '0.5s' }}
          />
        </svg>
      );
  }
}

export function FeatureVisualStrip() {
  const { ref, visible } = useInViewReveal<HTMLElement>();

  return (
    <section
      id="features"
      ref={ref}
      aria-labelledby="features-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="reveal-block max-w-2xl" data-visible={visible}>
        <h2
          id="features-heading"
          className="text-3xl leading-tight font-bold tracking-[-0.025em] text-foreground sm:text-4xl"
        >
          Всё для роста ребёнка.{' '}
          <span className="block text-muted-foreground">Ничего лишнего.</span>
        </h2>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {VISUAL_STRIP_ITEMS.map((item, idx) => (
          <Card
            key={item.id}
            data-visible={visible}
            style={{ transitionDelay: `${idx * 70}ms` }}
            className="reveal-block group overflow-hidden rounded-3xl border-border bg-card shadow-none transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
          >
            <CardContent className="flex flex-col gap-3 p-3.5">
              <div
                className={`h-28 overflow-hidden rounded-2xl ${item.surfaceClass} transition-transform duration-500 group-hover:scale-[1.03]`}
              >
                <AnimatedCardArtwork id={item.id} />
              </div>
              <div className="px-1 pb-1">
                <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.caption}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
