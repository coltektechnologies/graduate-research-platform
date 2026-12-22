import { useParams } from 'react-router-dom';
import { DefenseSessionDetail } from '@/features/examination/defense';

export default function DefenseSessionDetailPage() {
  const { sessionId, defenseId } = useParams();
  return <DefenseSessionDetail sessionId={sessionId ?? defenseId ?? ''} />;
}
