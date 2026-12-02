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
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Tokens, Typography & Accessible Controls
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Reusable primitives shared across public pages, the 25-question assessment, and statistical dashboards.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Surface className="p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold">Typography Scale</h2>
            <p className="font-display text-2xl font-bold">
              Display Heading — Plus Jakarta Sans
            </p>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Body Prose — DM Sans with balanced line length and accessible contrast.
            </p>
            <p className="font-mono-tabular text-lg font-semibold">
              78.4 yrs · 90% CI [75.2, 81.6] — IBM Plex Mono Tabular
            </p>
          </Surface>

          <Surface className="p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold">Interactive Controls</h2>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary">Primary Action</Button>
              <Button variant="secondary">Secondary Action</Button>
              <Button variant="ghost">Ghost Action</Button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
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
