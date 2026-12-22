import { useParams } from 'react-router-dom';
import { DefenseSessionActions } from '@/features/examination/defense';

export default function DefenseSessionActionsPage() {
  const { sessionId, defenseId } = useParams();
  return <DefenseSessionActions sessionId={sessionId ?? defenseId ?? ''} />;
}
