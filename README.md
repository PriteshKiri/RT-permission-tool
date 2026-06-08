# Chaos Permissions Helper

A small static web app that hands Harness Chaos Engineering users the exact set of permissions they need to apply before running an experiment. Pick a target environment, a fault, and the relevant modifiers; the app outputs ready-to-apply Kubernetes RBAC manifests or AWS IAM policy JSON.

No login, no backend, no database. Everything is a client-side lookup against a typed dataset bundled at build time.

## Scope

- Kubernetes faults: Pod Delete, Pod Network Loss, Pod CPU Hog, Container Kill, Node Drain.
- AWS faults: EC2 Stop by ID, EC2 Stop by Tag, EBS Loss by ID, ECS Agent Stop, plus the superset policy that covers all AWS faults.
- Kubernetes scope picker (cluster-wide or namespace) with invalid combinations disabled (Node Drain is cluster-only).
- AWS auth picker (IRSA or Kubernetes Secret) that swaps only the setup steps, not the IAM policy itself.

Out of scope for this MVP: a "what permissions do I already have" diff, GCP / Azure, Linux / Windows targets, anything that requires a backend.

## Stack

- Next.js 16 (App Router) with TypeScript
- Tailwind CSS v4
- Statically exported (`output: "export"` in `next.config.ts`), so the build folder can be served from any static host

## Run locally

```bash
npm install
npm run dev
```

The app is at `http://localhost:3000`.

## Build a static site

```bash
npm run build
```

The static output lands in `out/`. Serve that directory with any static host or `npx serve out`.

## Project layout

```
src/
  app/
    layout.tsx          Root layout and metadata
    page.tsx            Composes the wizard and output panel
    globals.css         Dark theme tokens + scrollbar styles
  components/
    SelectionForm.tsx   Conditional wizard (env, fault, scope or auth)
    OutputPanel.tsx     Renders the K8s or AWS output
    CodeBlock.tsx       Copy button + token highlighting + placeholder badges
    Breadcrumb.tsx      Compact running-selection summary
  data/
    faults.ts           The fixed dataset, transcribed from the Harness docs
  lib/
    types.ts            Fault / rule / statement type definitions
    generators.ts       YAML and JSON generators
    highlight.ts        Dependency-free token highlighter
```

## Adding a fault

Append a new object to `src/data/faults.ts`. The type system enforces the required shape. For Kubernetes faults, transcribe each rule directly from the corresponding Harness doc page. For AWS faults, copy the IAM policy block verbatim and split it into `statements`.

Always link the new entry's `docUrl` to its source page so the "Verify against Harness docs" link points at the right place.
