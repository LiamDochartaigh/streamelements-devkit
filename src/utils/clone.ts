// For plain data only. structuredClone refuses Vue's reactive objects.
export const clone = <T>(data: T): T => JSON.parse(JSON.stringify(data));
