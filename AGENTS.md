# Agent Guidelines for copy-as-python-requests

## Build/Test Commands
- `npm run build` - Build the plugin using yaakcli
- `npx vitest` - Run all tests
- `npx vitest [filename]` - Run specific test file
- `npx vitest run` - Run tests once without watch mode

## Code Style Guidelines
- **Language**: TypeScript with strict mode enabled
- **Imports**: Use named imports from `@yaakapp/api` for plugin types
- **Types**: Strict TypeScript with `noUncheckedIndexedAccess` enabled
- **Formatting**: Use double quotes for strings, no semicolons optional
- **Naming**: Use camelCase for variables/functions, PascalCase for types
- **Error Handling**: Use async/await pattern, handle errors with toast notifications
- **Testing**: Use vitest with describe/test blocks, expect assertions

## Architecture
- This is a Yaak plugin that extends HTTP request functionality
- Main entry point: `src/index.ts` exports `plugin: PluginDefinition`
- Plugin provides `httpRequestActions` with clipboard and toast utilities
- Target: ES2021 with DOM libraries for browser compatibility