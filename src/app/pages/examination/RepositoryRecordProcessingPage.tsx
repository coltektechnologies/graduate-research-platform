import { useParams } from 'react-router-dom';
import { GraduateSchoolRepositoryRecord } from '@/features/examination/graduate-school';

export default function RepositoryRecordProcessingPage() {
  const { recordId, caseId } = useParams();
  const id = recordId ?? caseId ?? '';
  return <GraduateSchoolRepositoryRecord key={id} recordId={id} />;
}
