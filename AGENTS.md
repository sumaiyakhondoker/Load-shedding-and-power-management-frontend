<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Form implementation rule

- Use React Hook Form with a Zod schema and `zodResolver` for every user-input form, including filters and search forms.
- Submit through `handleSubmit`; show field-level validation messages and preserve existing API behavior.
- Do not add manually managed form state, ad hoc submit handlers, or native-only validation for user-input forms.
- Migrate existing manual forms one at a time and verify each migration before continuing.
