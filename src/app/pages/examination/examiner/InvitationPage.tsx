import { useNavigate } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { ExaminerInvitationScreen } from '@/features/examination/external-examiner';
import { useSession } from '@/shared/hooks/useSession';

const EXAMINER_WORKSPACE = 'examiner';

export default function ExaminerInvitationPage() {
  const navigate = useNavigate();
  const { user, switchWorkspace } = useSession();

  return (
    <ExaminerInvitationScreen
      onAccepted={({ assignmentId, createdAccount }) => {
        if (createdAccount || !user) {
          void navigate(PATHS.auth.signIn, { replace: true });
          return;
        }
        const open = () => void navigate(buildPath(PATHS.examiner.assignment, { assignmentId }), { replace: true });
        // Move this tab into the examiner workspace so the assignment page is allowed.
        if (user.workspaceId !== EXAMINER_WORKSPACE && (user.workspaces ?? []).some((item) => item.id === EXAMINER_WORKSPACE)) {
          void switchWorkspace(EXAMINER_WORKSPACE).then(open, open);
        } else {
          open();
        }
      }}
    />
  );
}
