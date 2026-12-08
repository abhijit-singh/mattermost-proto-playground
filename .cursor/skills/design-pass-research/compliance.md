# Writing the control table

Read this when `request.yaml` has `compliance: true`. Research writes `## Control table` in `research.md`; rubric line 10 checks it.

## Sources

NIST SP 800-53, NIST SP 800-207, NIST SP 800-162, the DoD Zero Trust Reference Architecture, ACP 240, and NATO STANAG 4774 and 4778. Open the document before you cite it. Do not cite a control id, a pillar name or a clause from memory. If you could not open a source, write `not opened` in the Source cell. Such a row is a question for the pull request and cannot be a ground for a change (see `design/follow-ups.md`, C1 to C4).

## Rows

3 to 10 rows. Each row has the control, its source, and what the UI must show.

- State the requirement, not a widget. "The state does not rely on color alone" is a requirement. "The row has a text tag" is one way to meet it, and it shuts out an icon with an accessible name. The frame's Proposed controls table picks the widget.
- Say which screen the control applies to. A control that can be met on a surface already in the frame's change manifest constrains that surface. It does not add a new one.
- A control that applies to a neighbouring screen is `adjacent`. Write it under `## Scope notes`. It becomes a follow-up in the design note, not a scene.
- A control may be the ground for a new manifest row only when it cannot be met on a surface the manifest already has. Say why in the row.
- Do not copy a row from another packet without opening its source again.
