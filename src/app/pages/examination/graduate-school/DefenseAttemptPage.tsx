import { useParams } from 'react-router-dom';
import { GraduateSchoolDefenseAttempt } from '@/features/examination/graduate-school';

/** The `:studentId` segment carries the defense attempt id. */
export default function DefenseAttemptPage() {
  const { studentId } = useParams();
  return <GraduateSchoolDefenseAttempt key={studentId} attemptId={studentId ?? ''} />;
}
