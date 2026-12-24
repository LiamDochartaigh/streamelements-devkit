// StreamElements lets a field leave out its group.
const UNGROUPED = 'General';

export const groupOf = (field: { group?: unknown }) => String(field.group || UNGROUPED);

export const fieldGroups = (fields: Record<string, { group?: unknown }>) => [...new Set(Object.values(fields).map(groupOf))];

export function readFields(json = '{}'): { fields: Record<string, any>; error?: string } {
    try {
        return { fields: JSON.parse(json) };
    } catch (error) {
        return { fields: {}, error: (error as Error).message };
    }
}
