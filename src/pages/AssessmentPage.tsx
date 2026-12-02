import { useState } from 'react';
import { QuestionnaireContainer } from '../components/questionnaire/QuestionnaireContainer';
import { AssessmentOutcomeView } from '../components/results/AssessmentOutcomeView';
import type { AssessmentSubmissionOutput } from '../services/assessmentSubmissionService';
import type { AppRoute } from '../types/foundation';

interface AssessmentPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function AssessmentPage({ onNavigate }: AssessmentPageProps) {
  const [submission, setSubmission] = useState<AssessmentSubmissionOutput | null>(
    null
  );

  if (submission) {
    return (
      <AssessmentOutcomeView
        normalizedPayload={submission.normalizedPayload}
        initialResult={submission.calculationResult}
        onEditAssessment={() => setSubmission(null)}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <QuestionnaireContainer
      onComplete={(output) => {
        setSubmission(output);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    />
  );
}
