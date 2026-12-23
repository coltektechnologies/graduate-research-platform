/** Wording used by the app shell. */
export const SHELL_TEXT = {
  sidebar: {
    label: 'Primary',
    collapse: 'Collapse sidebar',
    expand: 'Expand sidebar',
  },
  accountMenu: {
    open: 'Open account menu',
    profile: 'View profile',
    settings: 'Account & settings',
    lightMode: 'Light mode',
    darkMode: 'Dark mode',
    help: 'Help & support',
    switchRole: 'Switch role (mock)',
    switchWorkspace: 'Switch workspace',
    switchFailed: 'Could not open that workspace',
    signOut: 'Sign out',
  },
  account: {
    crumbRoot: 'Account',
    back: 'Back to workspace',
    navLabel: 'Account',
    helpTitle: 'Need help?',
    helpText: 'Account and access questions can be handled by institution support.',
    platformHelpText: 'Account and access questions for platform staff go to a Platform Admin.',
    items: {
      profile: 'Profile',
      security: 'Security',
      appearance: 'Appearance',
      academicContext: 'Academic context',
    },
  },
} as const;
