import { useParams } from 'react-router-dom';
import { DefenseRedefense } from '@/features/examination/defense';

export default function DefenseRedefensePage() {
  const { studentId } = useParams();
  return <DefenseRedefense studentId={studentId ?? ''} />;
}
