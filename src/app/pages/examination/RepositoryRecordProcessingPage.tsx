import { useParams } from 'react-router-dom';
import { RepositoryRecordProcessing } from '@/features/examination/repository';

export default function RepositoryRecordProcessingPage() {
  const { caseId, recordId } = useParams();
  return <RepositoryRecordProcessing caseId={caseId ?? recordId ?? ''} />;
}
