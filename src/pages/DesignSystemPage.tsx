import {
  Button,
  Container,
  DisclosureNotice,
  Eyebrow,
  Section,
  Surface,
} from '../design-system/primitives';

export function DesignSystemPage() {
  return (
    <Section>
      <Container className="space-y-10">
        <div className="space-y-2">
          <Eyebrow>Design System Reference</Eyebrow>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1A1D1B] dark:text-[#F3F1EB]">
            Tokens, Typography & Accessible Controls
          </h1>
          <p className="text-sm sm:text-base text-[#464C48] dark:text-[#C9CEC8]">
            Reusable primitives shared across public pages, the 25-question assessment, and statistical dashboards.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Surface className="p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
              Typography Scale
            </h2>
            <p className="font-display text-2xl font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
              Display Heading — Fraunces Serif
            </p>
            <p className="text-base text-[#464C48] dark:text-[#C9CEC8]">
              Body Prose — DM Sans with balanced line length and WCAG AA contrast.
            </p>
            <p className="font-mono-tabular text-lg font-semibold text-[#1B4D3E] dark:text-[#58B894]">
              78.4 yrs · 90% CI [75.2, 81.6] — IBM Plex Mono Tabular
            </p>
          </Surface>

          <Surface className="p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1A1D1B] dark:text-[#F3F1EB]">
              Interactive Controls
            </h2>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary">Primary Action</Button>
              <Button variant="secondary">Secondary Action</Button>
              <Button variant="ghost">Ghost Action</Button>
            </div>
            <p className="text-xs text-[#626964] dark:text-[#98A19B]">
              Minimum 44px touch height enforced across all buttons and selectable answer rows.
            </p>
          </Surface>
        </div>

        <DisclosureNotice
          tone="neutral"
          title="Neutral Scientific Disclosure Pattern"
          body="Used across methodology, results, and consent notices without thick left accent bars or alarming warning colors."
        />
      </Container>
    </Section>
  );
}
