import { registerHooks } from 'node:module';

// Lets Node understand the app's "@/..." import paths when running tests.
const sourceFolder = new URL('../../src/', import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!specifier.startsWith('@/')) return nextResolve(specifier, context);
    const name = specifier.slice(2);
    const path = ['content', 'i18n'].includes(name) ? `${name}/index` : name;
    return nextResolve(new URL(`${path}.ts`, sourceFolder).href, context);
  },
});
