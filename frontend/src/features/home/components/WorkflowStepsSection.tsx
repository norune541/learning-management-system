import { COURSE_VISUAL_META } from '@/features/student/utils/courseMeta';
import { WORKFLOW_STEPS } from '../data/landingContent';
import { useInViewReveal } from '../hooks/useScrollMotion';

export function WorkflowStepsSection() {
  const { ref, visible } = useInViewReveal<HTMLElement>();

  return (
    <section
      id="workflow"
      ref={ref}
      aria-labelledby="workflow-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="reveal-block max-w-2xl" data-visible={visible}>
        <h2
          id="workflow-heading"
          className="text-3xl leading-tight font-bold tracking-[-0.025em] text-foreground sm:text-4xl"
        >
          От идеи до результата за четыре понятных шага.
        </h2>
      </div>

      <div className="relative mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {/* Animated dashed curved arrows between steps on desktop */}
        <svg
          viewBox="0 0 1100 120"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-14 right-20 left-20 hidden h-28 w-[calc(100%-10rem)] text-primary/45 lg:block"
        >
          <path
            d="M 120 75 Q 200 115 280 75"
            stroke="currentColor"
            strokeWidth="2"
            className="svg-flow-dash"
          />
          <path
            d="M 430 45 Q 515 5 600 45"
            stroke="currentColor"
            strokeWidth="2"
            className="svg-flow-dash"
          />
          <path
            d="M 760 75 Q 845 115 930 75"
            stroke="currentColor"
            strokeWidth="2"
            className="svg-flow-dash"
          />
        </svg>

        {WORKFLOW_STEPS.map((item, idx) => {
          const courseVisual = COURSE_VISUAL_META[item.courseSlug];
          const Icon = courseVisual.icon;

          return (
            <div
              key={item.step}
              data-visible={visible}
              style={{ transitionDelay: `${idx * 90}ms` }}
              className="reveal-block relative z-10 flex flex-col items-center text-center"
            >
              <div className="group flex h-28 w-44 flex-col justify-between rounded-2xl border border-border bg-card p-3.5 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <span
                    className={`grid size-7 place-items-center rounded-lg ${courseVisual.surfaceClass}`}
                    aria-hidden="true"
                  >
                    <Icon className="size-4 text-foreground" />
                  </span>
                  <span className="text-[11px] font-bold text-muted-foreground">{item.step}</span>
                </div>
                <div className="rounded-lg bg-muted/70 px-2.5 py-1.5 text-left text-[11px] font-semibold text-foreground">
                  {item.previewLabel}
                </div>
              </div>

              <h3 className="mt-5 text-base font-bold text-foreground">{item.title}</h3>
              <p className="mt-1.5 max-w-[26ch] text-xs leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
