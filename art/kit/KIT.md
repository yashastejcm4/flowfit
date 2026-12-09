# Flowfit character kit: what to draw

One character, side view, facing right, standing straight with arms hanging down. Use `template.svg` (1000 × 1000) as the artboard.

## Rules
1. Every part is its own group, named exactly: `head`, `neck`, `torso`, `pelvis`, `upperarm`, `forearm`, `thigh`, `shin`, `foot`, and three hands: `hand-open`, `hand-grip`, `hand-fist`.
2. Draw only ONE arm and ONE leg. The far arm and leg are the same art, drawn slightly darker behind the body by the app.
3. Keep the joints (red dots) exactly where they are. A part may overlap its neighbour past the joint so the joint stays covered when it bends (round ends at the elbow, knee, shoulder and hip).
4. Colours as plain fills: body, outline, shadow. Pick your own palette; the app can swap them for light and dark themes.
5. Muscles: inside each part, draw each muscle as a separate path with id `muscle-<name>`, in any colour (the app turns them lime when they work):
   - torso: `muscle-chest`, `muscle-abs`, `muscle-obliques`, `muscle-lats`, `muscle-traps`, `muscle-lowerback`
   - upperarm: `muscle-delt`, `muscle-biceps`, `muscle-triceps`
   - forearm: `muscle-forearm`
   - pelvis: `muscle-glutes`
   - thigh: `muscle-quads`, `muscle-hamstrings`, `muscle-adductors`
   - shin: `muscle-calves`, `muscle-shins`
6. `hand-grip`: the closed hand around a bar; the bar's centre sits on the wrist-to-hand line, 24 px below the wrist dot.
7. Export as plain SVG (no embedded images, no clipping masks if possible, outline text).

## Equipment (same style, separate files or groups)
`dumbbell` (end view and side view), `barbell` (end view), `bench-flat`, `bench-incline`, `cable-stack`, `cable-handle`, `rope`, `pullup-bar`, `mat`, `band`, `box`, `machine-seat`.

## Later
A front-view character (same parts) for exercises seen from the front: lateral raises, flys, pulldowns.
