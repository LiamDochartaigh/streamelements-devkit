const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Puts field values into a widget's code, written there as {{name}} or {name}.
export function applyFields(code: string, fields: Record<string, { value?: unknown }>): string {
    for (const wrap of [(name: string) => `{{\\s*${name}\\s*}}`, (name: string) => `{\\s*${name}\\s*}`]) {
        for (const [name, field] of Object.entries(fields)) {
            // A function, because $& and the like in a plain replacement string mean something.
            code = code.replace(new RegExp(wrap(escapeRegExp(name)), 'g'), () => String(field.value ?? ''));
        }
    }
    return code;
}
