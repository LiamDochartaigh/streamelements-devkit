import { type Plugin, transformWithOxc } from 'vite';
import fs from 'node:fs/promises';
import path from 'node:path';

const EXCLUDED_DIRS = ['.git', '__tests__', 'node_modules'];

export default function customTransformer(options = {
    modulesDir: 'src/widgets'
}): Plugin {
    const { modulesDir } = options;

    return {
        name: 'custom-transformer',
        buildStart: {
            // Before the widget registry looks for .js files, or a new widget would have none until the next start.
            order: 'pre',
            sequential: true,
            async handler() {
                const entries = await fs.readdir(modulesDir, { withFileTypes: true });
                const folders = entries.filter(entry => entry.isDirectory() && !EXCLUDED_DIRS.includes(entry.name));
                await Promise.all(folders.map(async ({ name }) => {
                    const files = await fs.readdir(path.join(modulesDir, name));
                    await Promise.all(files.map(file => transform(modulesDir, path.join(modulesDir, name, file))));
                }));
            },
        },
        async handleHotUpdate({ file }) {
            await transform(modulesDir, file);
        }
    }
}

export async function compileWidget(code: string, file: string) {
    const { code: js } = await transformWithOxc(code, file, { target: 'esnext', sourcemap: false });
    // The export only made TypeScript treat the file as a module, and means nothing in a widget.
    const script = js.replace(/^export \{\s*\};?\s*$/gm, '').trimEnd();
    return `(() => {\n${script}\n})();\n`;
}

async function transform(modulesDir: string, file: string) {
    const folders = path.relative(modulesDir, file).split(path.sep);
    if (folders[0] === '..' || folders.some(folder => EXCLUDED_DIRS.includes(folder))) return;
    if (!file.endsWith('.ts') || file.endsWith('.d.ts')) return;
    try {
        console.log('Transforming File', file);
        const js = await compileWidget(await fs.readFile(file, 'utf-8'), file);
        await fs.writeFile(file.replace(/\.ts$/, '.js'), js);
    } catch (error) {
        // A typo in one widget must not stop the others, or the dev server.
        console.error(`Could not compile ${file}`, error);
    }
}
