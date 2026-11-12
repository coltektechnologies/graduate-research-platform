/**
 * Mock session used by the shell until authentication is implemented.
 * Values mirror the Figma "Identity Block" sample.
 */
export interface MockSessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  context: string;
  avatarUrl: string | null;
  unreadNotifications: number;
}

export const MOCK_SESSION_USER: MockSessionUser = {
  id: 'usr_demo_student',
  name: 'Frederick Owusu-Bonsu',
  email: 'frederick.owusu-bonsu@example.edu',
  role: 'Student',
  context: 'MPhil Computer Science',
  avatarUrl: null,
  unreadNotifications: 3,
};
