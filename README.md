# integrations

Small, self-contained service modules that wrap third-party SDKs (AI providers,
payments, cloud, messaging, etc.) for internal prototypes and examples. Each
top-level directory is an independent integration; modules are intentionally
minimal so they're easy to copy into a service.

## Layout

```
<integration>/        # one directory per SDK/provider integration
  *.ts                # the module(s)
  lib/                # small local helpers/stubs used by the module
```

## Development

```bash
bun install
bunx tsc --noEmit
```
