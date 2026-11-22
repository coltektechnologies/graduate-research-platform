import { useParams } from 'react-router-dom';
import { GraduateSchoolExternalInvitationRecovery } from '@/features/examination/graduate-school';

export default function ExternalInvitationRecoveryPage() {
  const { invitationId = '' } = useParams();
  return <GraduateSchoolExternalInvitationRecovery invitationId={invitationId} />;
}
