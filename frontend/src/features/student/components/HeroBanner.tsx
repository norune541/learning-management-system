import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

type HeroBannerProps = {
  continueTo: string;
};

export function RobotIllustration() {
  return (
    <div className="relative grid size-36 shrink-0 place-items-center rounded-full bg-primary-foreground/15 sm:size-44">
      <div className="grid size-28 place-items-center rounded-full bg-primary-foreground/15 sm:size-32">
        <svg
          viewBox="0 0 120 120"
          className="size-24 sm:size-28"
          role="img"
          aria-label="Дружелюбный робот лаборатории будущего"
        >
          <circle cx="18" cy="24" r="4" fill="#ffe08a" />
          <circle cx="102" cy="28" r="3" fill="#ffe08a" />
          <line x1="60" y1="16" x2="60" y2="28" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="14" r="5" fill="#ffe08a" />
          <rect x="28" y="28" width="64" height="44" rx="18" fill="#ffffff" />
          <rect x="38" y="38" width="44" height="24" rx="10" fill="#243fba" />
          <circle cx="49" cy="50" r="4.5" fill="#ffe08a" />
          <circle cx="71" cy="50" r="4.5" fill="#ffe08a" />
          <path d="M52 57 Q60 62 68 57" stroke="#ffffff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <rect x="34" y="76" width="52" height="30" rx="12" fill="#e3e8ff" />
          <path d="M51 90 L57 96 L69 84" stroke="#3157d9" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

export function HeroBanner({ continueTo }: HeroBannerProps) {
  return (
    <section
      aria-label="Приветственный баннер"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-hero-start to-hero-end p-6 text-primary-foreground shadow-sm sm:p-8"
    >
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="flex max-w-xl flex-col gap-3">
          <p className="text-xs font-semibold tracking-[0.08em] text-primary-foreground/80 uppercase">
            Твоя лаборатория будущего
          </p>
          <h1 className="text-2xl leading-tight font-bold tracking-[-0.02em] sm:text-4xl">
            Маленькие идеи — большие открытия!
          </h1>
          <p className="text-sm text-primary-foreground/90 sm:text-base">
            Выбирай урок, исследуй мир и создавай своё будущее.
          </p>
          <div className="pt-2">
            <Button
              nativeButton={false}
              render={<Link to={continueTo} />}
              className="h-12 rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground hover:bg-accent/90"
            >
              Продолжить обучение
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </div>
        <div className="hidden sm:block">
          <RobotIllustration />
        </div>
      </div>
    </section>
  );
}
