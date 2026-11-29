# Foundry consumer fixtures

Every fixture here is fictional. `dashboard-metrics-table.json` and
`dashboard-empty-table.json` are hand-authored boundary cases for the export
shape at Foundry `357ef62`. Keep those tests even when refreshing produced bytes.

[dashboard-producer-source.json](dashboard-producer-source.json) is the reviewed
`dashboard/v1` input. [dashboard-producer-export.json](dashboard-producer-export.json)
is the unedited stdout of the Foundry `diagramgen tesserae` command below. Its
widget declaration and dataset column orders deliberately differ from the
intended layout and selected table order. The consumer test checks fixed
expectations separately from the producer, then invokes the public Tesserae CLI.
It covers the ordered components, selected columns, a decimal and zero, and
literal text escaped in the HTML. Normal `npm test` remains Node-only.

## Replay the pinned producer

From the Tesserae root, with a clean [Foundry checkout at
`ea6aa1e30522573ce6f60222c93edb0f14b14e65`](https://github.com/spik3r/clanker-foundry/tree/ea6aa1e30522573ce6f60222c93edb0f14b14e65)
and Go 1.27.3 on `PATH`:

```sh
(
  set -eu
  tesserae="$PWD"
  foundry="/absolute/path/to/clanker-foundry"
  pin=ea6aa1e30522573ce6f60222c93edb0f14b14e65
  test "$(git -C "$foundry" rev-parse HEAD)" = "$pin"
  test -z "$(git -C "$foundry" status --porcelain)"
  export GOTOOLCHAIN=local
  test "$(go env GOVERSION)" = go1.27.3
  fixtures="$tesserae/test/fixtures/foundry"
  scratch="$(mktemp -d)"
  trap 'rm -rf "$scratch"' EXIT
  cd "$foundry/modeling/diagram"
  go run ./cmd/diagramgen tesserae "$fixtures/dashboard-producer-source.json" > "$scratch/export.json"
  cmp "$fixtures/dashboard-producer-export.json" "$scratch/export.json"
  cd "$tesserae"
  node bin/tesserae.js "$scratch/export.json" > "$scratch/dashboard.html"
  node --test test/foundry-consumer.test.js
)
```

A byte mismatch is drift, not permission to overwrite the fixture. For an
intentional change review the producer pin, source and export together; update
the independently authored assertions only when the intended outcome changes.
This is a bounded synthetic compatibility check, not coverage of diagrams,
unsupported widgets, deployment or production data.
