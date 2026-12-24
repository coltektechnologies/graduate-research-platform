import { useParams } from 'react-router-dom';
import { ExaminerAssignment } from '@/features/examination/external-examiner';

export default function AssignmentPage() {
  const { assignmentId = '' } = useParams();
  return <ExaminerAssignment assignmentId={assignmentId} />;
}
