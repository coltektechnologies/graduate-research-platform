import { Card, CardHeader, ChoiceCard, Panel, StatusBadge } from '@/shared/components/ui';
import { useTheme, type ThemePreference } from '@/shared/hooks/useTheme';
import { useToast } from '@/shared/hooks/useToast';
import { ACCOUNT_TEXT } from '@/features/platform/account/content/account';
import { THEME_OPTIONS } from './config';

const TEXT = ACCOUNT_TEXT.appearance;

/** Theme preference for this device. */
export function AppearanceScreen() {
  const { preference, setPreference } = useTheme();
  const toast = useToast();

  const choose = (value: ThemePreference) => {
    if (value === preference) return;
    setPreference(value);
    toast.success(TEXT.changed(TEXT.options[value].title));
  };

  return (
    <div className="stagger flex flex-col gap-4">
      <div className="flex flex-col gap-6 rounded-md border border-info/20 bg-info-soft p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-md flex-col gap-1">
          <p className="type-section text-fg">{TEXT.previewTitle}</p>
          <p className="text-body text-fg-muted">{TEXT.previewText}</p>
        </div>
        {/* Miniature of the workspace that follows the active theme */}
        <div aria-hidden="true" className="flex h-24 w-full max-w-60 overflow-hidden rounded-sm border border-border bg-app shadow-sm">
          <span className="w-12 bg-sidebar transition-colors duration-300" />
          <span className="flex flex-1 flex-col gap-2 p-3">
            <span className="h-2 w-2/3 rounded-pill bg-fg/70 transition-colors duration-300" />
            <span className="h-2 w-full rounded-pill bg-border transition-colors duration-300" />
            <span className="h-2 w-5/6 rounded-pill bg-border transition-colors duration-300" />
            <span className="mt-auto h-4 w-1/3 rounded-xs bg-primary transition-colors duration-300" />
          </span>
        </div>
      </div>

      <Card>
        <CardHeader title={TEXT.themeTitle} description={TEXT.themeDescription} />
        <div role="radiogroup" aria-label={TEXT.themeTitle} className="flex flex-col gap-3">
          {THEME_OPTIONS.map((option) => (
            <ChoiceCard
              key={option.value}
              icon={option.icon}
              title={TEXT.options[option.value].title}
              description={TEXT.options[option.value].description}
              selected={preference === option.value}
              onSelect={() => choose(option.value)}
              trailing={
                preference === option.value ? (
                  <StatusBadge tone="info" size="sm" className="animate-check">
                    {TEXT.selected}
                  </StatusBadge>
                ) : undefined
              }
            />
          ))}
        </div>
      </Card>

      <Panel size="sm" title={TEXT.accessibilityTitle}>
        {TEXT.accessibilityText}
      </Panel>
    </div>
  );
}
