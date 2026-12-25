export const PERMISSIONS = {
  'analytics.view': 'See statistics', 'festivals.view': 'See festivals', 'festivals.edit': 'Add and edit festivals and dates', 'festivals.delete': 'Delete festivals', 'wishes.edit': 'Manage messages', 'templates.edit': 'Manage templates',
  'content.edit': 'Manage pages, homepage and translations', 'reports.manage': 'Handle reports', 'users.manage': 'Manage visitor accounts', 'settings.edit': 'Change site settings', 'staff.manage': 'Manage staff and roles',
} as const;
const all = Object.keys(PERMISSIONS);
export const ROLES: { key: string; name: string; permissions: string[] }[] = [
  { key: 'super_admin', name: 'Super Admin', permissions: all },
  { key: 'admin', name: 'Admin', permissions: all.filter((p) => p !== 'staff.manage') },
  { key: 'editor', name: 'Editor', permissions: ['analytics.view', 'festivals.view', 'festivals.edit', 'wishes.edit', 'templates.edit', 'content.edit'] },
  { key: 'content_manager', name: 'Content Manager', permissions: ['festivals.view', 'wishes.edit', 'content.edit'] },
];
