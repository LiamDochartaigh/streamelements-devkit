// StreamElements lets a field leave out its group.
const UNGROUPED = 'General';

export const groupOf = (field: { group?: unknown }) => String(field.group || UNGROUPED);

export const fieldGroups = (fields: Record<string, { group?: unknown }>) => [...new Set(Object.values(fields).map(groupOf))];
