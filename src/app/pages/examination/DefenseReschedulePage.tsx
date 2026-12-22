import { useParams } from 'react-router-dom';
import { DefenseReschedule } from '@/features/examination/defense';

export default function DefenseReschedulePage() {
  const { sessionId, defenseId, studentId } = useParams();
  return <DefenseReschedule sessionId={sessionId ?? defenseId ?? ''} studentId={studentId ?? ''} />;
}
