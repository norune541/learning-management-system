import { useState } from 'react';
import { getAccessToken } from '@/common/api/tokenStorage';
import { DemoPopupModal } from '../components/DemoPopupModal';
import { FaqAndFooter } from '../components/FaqAndFooter';
import { FeatureShowcases } from '../components/FeatureShowcases';
import { FeatureVisualStrip } from '../components/FeatureVisualStrip';
import { InteractivePracticeGrid } from '../components/InteractivePracticeGrid';
import { LabsAndContrastBand } from '../components/LabsAndContrastBand';
import { LandingHeader } from '../components/LandingHeader';
import { LandingHero } from '../components/LandingHero';
import { WorkflowStepsSection } from '../components/WorkflowStepsSection';

export function HomePage() {
  const isAuthenticated = Boolean(getAccessToken());
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <div className="min-h-svh bg-background text-foreground">
      <LandingHeader isAuthenticated={isAuthenticated} />
      <main id="main-content">
        <LandingHero isAuthenticated={isAuthenticated} onOpenDemo={() => setDemoOpen(true)} />
        <FeatureVisualStrip />
        <FeatureShowcases />
        <InteractivePracticeGrid />
        <WorkflowStepsSection />
        <LabsAndContrastBand isAuthenticated={isAuthenticated} />
        <FaqAndFooter isAuthenticated={isAuthenticated} onOpenDemo={() => setDemoOpen(true)} />
      </main>
      <DemoPopupModal
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        isAuthenticated={isAuthenticated}
      />
    </div>
  );
}
