import { useState, type ReactNode } from 'react';
import { ThemeToggle } from '@/app/layouts/ThemeToggle';
import { PATHS } from '@/app/router/paths';
import { BrandMark } from '@/shared/components/brand';
import { Icon, NAV_ICONS, type NavIconName } from '@/shared/components/icons';
import {
  Avatar,
  Button,
  Card,
  Dialog,
  Dropdown,
  FileRow,
  IdentityBlock,
  Input,
  MetricCard,
  PageHeader,
  Pagination,
  PersonRow,
  Select,
  SidebarNavItem,
  StatusBadge,
  Table,
  Tabs,
  type TableColumn,
} from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { formatDate } from '@/shared/utils/format';

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="type-section text-fg">{title}</h2>
        {description && <p className="text-caption text-fg-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}

const TYPE_SCALE = [
  { label: 'Display', spec: '36 / 44 · 600', className: 'type-display underline-accent', sample: 'Graduate research, clearly managed.' },
  { label: 'Page title', spec: '28 / 36 · 600', className: 'type-page-title', sample: 'Graduate School overview' },
  { label: 'Section heading', spec: '18 / 26 · 600', className: 'type-section', sample: 'Needs attention' },
  { label: 'Card heading', spec: '15 / 22 · 600', className: 'type-card-heading', sample: 'Thesis submission' },
  { label: 'Body', spec: '14 / 22 · 400', className: 'type-body', sample: 'Every active case has a current stage, action owner, next action and timing context.' },
  { label: 'Body medium', spec: '14 / 22 · 500', className: 'type-body-medium', sample: 'Dr. Sample Name' },
  { label: 'Label', spec: '12 / 18 · 500', className: 'type-label', sample: 'Institutional email' },
  { label: 'Caption', spec: '11 / 16 · 400', className: 'type-caption text-fg-muted', sample: 'Updated 9 Nov 2026 · 10:42' },
  { label: 'Button', spec: '13 / 18 · 500', className: 'type-button', sample: 'Submit for review' },
] as const;

const SPACING = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64] as const;

/** Placeholder rows for reviewing the table component. They are not real people or records. */
interface SampleCase {
  id: string;
  student: string;
  programme: string;
  stage: string;
  status: string;
  updated: string;
}

const SAMPLE_CASES: SampleCase[] = [
  { id: 'RC-0001', student: 'Student A', programme: 'MPhil programme', stage: 'Submission', status: 'Due soon', updated: '2026-01-15' },
  { id: 'RC-0002', student: 'Student B', programme: 'PhD programme', stage: 'Examination', status: 'In review', updated: '2026-01-12' },
  { id: 'RC-0003', student: 'Student C', programme: 'MSc programme', stage: 'Defense', status: 'Approved', updated: '2026-01-08' },
  { id: 'RC-0004', student: 'Student D', programme: 'MPhil programme', stage: 'Corrections', status: 'Overdue', updated: '2026-01-05' },
];

const CASE_COLUMNS: TableColumn<SampleCase>[] = [
  { key: 'student', header: 'Student', mobile: 'title', cell: (row) => <span className="font-medium">{row.student}</span> },
  { key: 'id', header: 'Case', cell: (row) => <span className="tabular-nums text-fg-muted">{row.id}</span> },
  { key: 'programme', header: 'Programme', mobile: 'hidden' },
  { key: 'stage', header: 'Stage' },
  { key: 'status', header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
  { key: 'updated', header: 'Updated', align: 'right', cell: (row) => formatDate(row.updated) },
];

/** Living reference of the shared components. Development only. */
export default function DesignSystemPage() {
  const [page, setPage] = useState(2);
  const [dialogOpen, setDialogOpen] = useState(false);
  const toast = useToast();

  return (
    <div className="min-h-dvh bg-app">
      <header className="mx-auto flex h-20 w-full max-w-main items-center justify-between px-4 md:px-6 lg:px-content-inset">
        <BrandMark withName />
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-main flex-col gap-12 px-4 pb-20 md:px-6 lg:px-content-inset">
        <PageHeader
          eyebrow="Design system"
          title="Core components"
          description="Token-bound primitives for all future screens. Toggle the theme to check parity."
        />

        <Section title="Typography">
          <Card padding="lg" className="flex flex-col divide-y divide-border">
            {TYPE_SCALE.map((item) => (
              <div key={item.label} className="grid gap-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[160px_1fr] sm:items-baseline">
                <span className="flex flex-col">
                  <span className="type-label text-fg">{item.label}</span>
                  <span className="type-caption text-fg-subtle">{item.spec}</span>
                </span>
                <span className={`${item.className} text-fg`}>{item.sample}</span>
              </div>
            ))}
          </Card>
        </Section>

        <Section title="Semantic status language">
          <div className="flex flex-wrap gap-3">
            <StatusBadge tone="info">Information</StatusBadge>
            <StatusBadge tone="success">Success</StatusBadge>
            <StatusBadge tone="warning">Due soon</StatusBadge>
            <StatusBadge tone="danger">Overdue / blocked</StatusBadge>
            <StatusBadge tone="neutral">Neutral</StatusBadge>
            <StatusBadge tone="info" dot pulse>
              Live
            </StatusBadge>
          </div>
        </Section>

        <Section title="Spacing & geometry" description="Radii: 6 / 8 / 12 / 16 / pill · Sidebar: 252px · Standard control height: 40–44px">
          <div className="flex flex-wrap items-end gap-4">
            {SPACING.map((size) => (
              <div key={size} className="flex flex-col items-center gap-2">
                <span className="block h-10 rounded-xs bg-primary" style={{ width: size }} />
                <span className="type-caption text-fg-subtle">{size}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Button">
          <div className="grid gap-3 sm:grid-cols-2 sm:max-w-md">
            {(['primary', 'secondary', 'subtle', 'danger'] as const).map((variant) => (
              <div key={variant} className="contents">
                <Button variant={variant}>Button</Button>
                <Button variant={variant} disabled>
                  Button
                </Button>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" leftIcon="plus">
              Small
            </Button>
            <Button size="lg">
              Large
            </Button>
            <Button loading>Saving</Button>
            <Button variant="ghost" size="icon" leftIcon="more" aria-label="More actions" />
          </div>
        </Section>

        <Section title="Input & select">
          <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
            <Input placeholder="Placeholder" aria-label="Placeholder example" />
            <Input defaultValue="Field value" aria-label="Focus example" hint="Tab into this field to see the focus state." />
            <Input defaultValue="Field value" error="This field is required." aria-label="Error example" />
            <Input defaultValue="Field value" disabled aria-label="Disabled example" />
            <Input label="Search cases" leftIcon="search" placeholder="Student, case or title" />
            <Select
              label="Programme"
              placeholder="Select a programme"
              options={[
                { value: 'mphil-cs', label: 'MPhil Computer Science' },
                { value: 'phd-ph', label: 'PhD Public Health' },
              ]}
            />
          </div>
        </Section>

        <Section title="Avatar">
          <div className="flex items-center gap-4">
            <Avatar name="Student Name" />
            <Avatar />
            <Avatar name="Sample Name" size="lg" />
            <Avatar name="Kwesi Appiah" size="sm" />
          </div>
        </Section>

        <Section title="Sidebar nav item" description="Default and active states on the navy sidebar surface.">
          <div className="grid max-w-md grid-cols-2 gap-2 rounded-md bg-sidebar p-3">
            <SidebarNavItem to={PATHS.platform.dashboard} label="Dashboard" icon="dashboard" />
            <SidebarNavItem to={PATHS.platform.designSystem} label="Dashboard" icon="dashboard" />
            <SidebarNavItem to={PATHS.platform.notifications} label="Notifications" icon="notifications" />
            <SidebarNavItem to={PATHS.platform.designSystem} label="Notifications" icon="notifications" count={3} />
          </div>
        </Section>

        <Section title="Composite blocks">
          <div className="grid items-start gap-4 md:grid-cols-[220px_220px_1fr]">
            <div className="rounded-md bg-sidebar p-1">
              <IdentityBlock
                name="Student Name"
                roleLabel="Student"
                context="MPhil CS"
                profileHref={PATHS.platform.profile}
                settingsHref={PATHS.platform.settings}
              />
            </div>
            <MetricCard label="Active research cases" value={327} delta="+18 this month" trend="up" />
            <PageHeader title="Graduate School overview" description="2026/2027 academic year" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <PersonRow name="Dr. Sample Name" meta={['Computer Science', 'Machine Learning']} />
            <FileRow name="Final Thesis v3" type="PDF" sizeBytes={5_800_000} updatedAt="2026-10-10" />
          </div>
        </Section>

        <Section title="Tabs & card">
          <Tabs
            ariaLabel="Example tabs"
            items={[
              { value: 'overview', label: 'Overview', content: <Card className="h-40" /> },
              { value: 'timeline', label: 'Timeline', count: 4, content: <Card className="h-40" /> },
              { value: 'files', label: 'Files', content: <Card className="h-40" /> },
            ]}
          />
        </Section>

        <Section title="Table & pagination" description="Collapses to stacked cards below 768px.">
          <Table columns={CASE_COLUMNS} data={SAMPLE_CASES} rowKey={(row) => row.id} caption="Research cases" />
          <Pagination page={page} pageCount={12} onPageChange={setPage} summary={{ pageSize: 4, total: 46 }} />
        </Section>

        <Section title="Dropdown & dialog">
          <div className="flex flex-wrap gap-3">
            <Dropdown
              align="start"
              sections={[
                {
                  id: 'actions',
                  items: [
                    { id: 'view', label: 'View case', icon: 'view' },
                    { id: 'download', label: 'Download thesis', icon: 'download' },
                  ],
                },
                { id: 'danger', items: [{ id: 'withdraw', label: 'Withdraw submission', icon: 'danger', tone: 'danger' }] },
              ]}
              trigger={({ triggerProps }) => (
                <Button variant="secondary" rightIcon="chevronDown" {...triggerProps}>
                  Actions
                </Button>
              )}
            />
            <Button variant="danger" onClick={() => setDialogOpen(true)}>
              Withdraw submission
            </Button>
          </div>
          <Dialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            title="Withdraw this submission?"
            description="Your supervisor will be notified and the case returns to draft. This cannot be undone."
            footer={
              <>
                <Button variant="secondary" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="danger" onClick={() => setDialogOpen(false)}>
                  Withdraw
                </Button>
              </>
            }
          />
        </Section>

        <Section title="Toast">
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => toast.success('Changes saved', 'Your thesis draft was updated.')}>
              Success
            </Button>
            <Button variant="secondary" onClick={() => toast.info('New review assigned')}>
              Info
            </Button>
            <Button variant="secondary" onClick={() => toast.warning('Deadline in 3 days')}>
              Warning
            </Button>
            <Button variant="secondary" onClick={() => toast.error('Upload failed', 'Check your connection and try again.')}>
              Error
            </Button>
          </div>
        </Section>

        <Section title="Icons" description="Central registry · 20px · 1.75 stroke">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5">
            {(Object.keys(NAV_ICONS) as NavIconName[]).map((name) => (
              <div key={name} className="flex items-center gap-3 rounded-sm border border-border bg-surface px-3 py-2.5">
                <Icon name={name} className="text-fg-muted" />
                <span className="truncate text-caption text-fg">{name}</span>
              </div>
            ))}
          </div>
        </Section>
      </main>
    </div>
  );
}
