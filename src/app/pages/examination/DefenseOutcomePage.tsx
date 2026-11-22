import { useParams } from 'react-router-dom';
import { DefenseOutcome } from '@/features/examination/defense';

export default function DefenseOutcomePage() {
  const { sessionId, studentId } = useParams();
  return <DefenseOutcome sessionId={sessionId ?? ''} studentId={studentId ?? ''} />;
}
