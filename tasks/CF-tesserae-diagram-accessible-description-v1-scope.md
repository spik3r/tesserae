---
id: CF-tesserae-diagram-accessible-description-v1
status: in-progress
owner: Kai Tait
repositories: [spik3r/tesserae]
---

# Associate diagram titles and descriptions with SVGs

## Implementation claim

Update only `html/diagram-view.js`, `test/visual-views.test.js` and
`examples/generated/foundry-process-view.html` and
`examples/generated/foundry-swimlane.svg` to associate the existing required diagram title and `scene.alt` description
with each rendered SVG image using unique title and description IDs. Avoid
collisions with IDs already supplied by the diagram model, preserve escaping,
and retain the current model and adapter contracts. Test multiple diagrams,
model ID collisions and hostile-looking title/description text. Regenerate only the two named checked-in diagram outputs so they match the renderer. Do not
change Foundry, other examples or documentation, React/Solid adapters, view models, or other
renderers. Run the relevant Tesserae tests on available Node versions and
report any unavailable toolchain or browser checks. This slice does not claim
accessibility conformance.

Writable files are this task record, `html/diagram-view.js`,
`test/visual-views.test.js`, `examples/generated/foundry-process-view.html`,
`examples/generated/foundry-swimlane.svg`, and new immutable Project Memory source and event
files under `.project-memory/tasks/CF-tesserae-diagram-accessible-description-v1/`.
No other paths are in scope.
