import { useEffect, useState } from 'react';
import { AssessmentProgressIndicator } from '../components/questionnaire/AssessmentProgressIndicator';
import { QuestionnaireContainer } from '../components/questionnaire/QuestionnaireContainer';
import { usePreferences } from '../context/PreferencesContext';
import { Container } from '../design-system/primitives';
import { AssessmentEngine } from '../services/AssessmentEngine';
import type { AppRoute } from '../types/foundation';
import { ResultsPage } from './ResultsPage';

interface AssessmentPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function AssessmentPage({ onNavigate }: AssessmentPageProps) {
  const { preferences } = usePreferences();
  const [engine] = useState(
    () =>
      new AssessmentEngine({
        locale: preferences.language,
        executionMode: 'production',
        persistDraft: true,
      })
  );

  useEffect(() => {
    engine.setLocale(preferences.language);
  }, [engine, preferences.language]);

  const [showResults, setShowResults] = useState(false);

  if (showResults) {
    return (
      <ResultsPage
        engine={engine}
        onEditAssessment={() => setShowResults(false)}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <>
      <Container narrow className="pt-8 sm:pt-12 pb-2">
        <AssessmentProgressIndicator engine={engine} />
      </Container>
      <QuestionnaireContainer
        engine={engine}
        hideInlineProgress
        onComplete={() => {
          setShowResults(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </>
  );
}
