import { registerHooks } from 'node:module';

// Lets Node understand the app's "@/..." import paths when running tests.
const sourceFolder = new URL('../../src/', import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!specifier.startsWith('@/')) return nextResolve(specifier, context);
    const path = specifier === '@/content' ? 'content/index' : specifier.slice(2);
    return nextResolve(new URL(`${path}.ts`, sourceFolder).href, context);
  },
});
