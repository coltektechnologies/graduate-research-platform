import { useNavigate } from "react-router-dom";
import { ROLE_HOME } from "@/app/layouts/navigation";
import { Avatar, Button, Card, StatusBadge } from "@/shared/components/ui";
import { isPlatformRole, roleLabel } from "@/shared/config/roles";
import { useSession } from "@/shared/hooks/useSession";
import type { SessionUser } from "@/shared/types/platform";
import { staggerStyle } from "@/shared/utils/stagger";
import { MOCK_ACCOUNTS } from "@/mocks";
import { MOCK_SESSION_TEXT as TEXT } from "./content/mockSession";

const ACCOUNTS = MOCK_ACCOUNTS as SessionUser[];
const HOME_BY_ROLE = ROLE_HOME as Record<SessionUser["role"], string>;

interface AccountGroup {
  id: string;
  label: string;
  accounts: SessionUser[];
}

/** Local page for switching between sample accounts. */
export default function MockSessionPage() {
  const navigate = useNavigate();
  const { user, switchRole } = useSession();

  const choose = (account: SessionUser) => {
    switchRole(account.role);
    void navigate(HOME_BY_ROLE[account.role]);
  };

  const groups: readonly AccountGroup[] = [
    {
      id: "platform",
      label: TEXT.platformGroup,
      accounts: ACCOUNTS.filter((account) => isPlatformRole(account.role)),
    },
    {
      id: "tenant",
      label: TEXT.tenantGroup,
      accounts: ACCOUNTS.filter((account) => !isPlatformRole(account.role)),
    },
  ];

  return (
    <main className="min-h-dvh bg-app px-4 py-12">
      <div className="mx-auto flex max-w-content animate-rise flex-col gap-8">
        <header className="flex flex-col gap-2">
          <p className="type-label text-primary uppercase">
            {TEXT.eyebrow}
          </p>
          <h1 className="type-page-title text-fg">
            {TEXT.title}
          </h1>
          <p className="max-w-xl type-body text-fg-muted">{TEXT.description}</p>
        </header>
        {groups.map((group) => (
          <section key={group.id} className="flex flex-col gap-3">
            <h2 className="type-label text-fg-muted uppercase">
              {group.label}
            </h2>
            <div className="stagger grid gap-3 sm:grid-cols-2">
              {group.accounts.map((account, index) => (
                <Card
                  key={account.id}
                  style={staggerStyle(index)}
                  className="flex items-center gap-4"
                >
                  <Avatar name={account.name} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="truncate type-card-heading text-fg">
                      {account.name}
                    </p>
                    <p className="truncate text-caption text-fg-muted">
                      {roleLabel(account.role)}
                    </p>
                    <p className="truncate type-caption text-fg-subtle">
                      {account.email}
                    </p>
                  </div>
                  {user?.id === account.id ? (
                    <StatusBadge tone="success" dot>
                      {TEXT.current}
                    </StatusBadge>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => choose(account)}
                    >
                      {TEXT.continue}
                    </Button>
                  )}
                </Card>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
