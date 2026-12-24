import { useParams } from 'react-router-dom';
import { GraduateSchoolDefenseSession } from '@/features/examination/graduate-school';

export default function DefenseSessionPage() {
  const { defenseId } = useParams();
  return <GraduateSchoolDefenseSession key={defenseId} sessionId={defenseId ?? ''} />;
}
