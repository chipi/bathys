# Underwater scene

## Why this exists

A 3D model shows a thing. A scene shows it where it was: on its reef, in its water, at its hour, with what lived
there, or on the surface above. A reader believes a scene more readily than a sentence, so its water and its life are
claims like any other, and they are reviewed like any other.

This page is the road from a finished model to a full scene, under water and above it. It begins with the first
large one, the village of Conshelf Two.

## Who does what

| Hand | Before the scene | After the scene |
|---|---|---|
| Builder | gathers place, date, hour, depths, sources | builds, then answers the findings |
| `water-reviewer` | the water brief: light, clarity, surface, what moves | reviews light, water, air, weight, waves |
| `ocean-life-reviewer` | the life brief: who lives there, how many, where, that year | reviews every living thing |
| Reviewer of facts | | reads the words, the sizes and the sources |
| Owner | sees the first frame early | sees each pass |

Both reviewers are defined in `.claude/agents/`. Neither builds, and neither reviews its own brief as if it were
fact: the review goes back to the sources.

## Steps

1. **The model stands.** It has true scale in metres, a named origin, parts that can move and lamps that can be lit,
   and its own review is closed or named as open.
2. **Fix the moment.** Place, date, hour, sea state, who was there and what happened. One moment, from a source. If
   the source gives no hour, choose one and say so.
3. **The two briefs**, at the same time, one to two pages each, the accounts of those who were there first. The builder
   asks what is unclear before building. A scene that was built without them gets them before its review.
4. **Grey scene.** Ground, buildings, craft, people for scale, camera stops. Overlaid on plans and photographs where
   there are any. A table says what is measured, derived, judged by eye or arranged by us.
5. **Water first, then life.** Light, haze and surface by the water brief; then the ground's growth; then what swims.
   Life judged under wrong light is judged twice.
6. **The first frame.** One picture that makes a reader stop, on a desktop and on a phone.
7. **The two reviews**, side by side, on the running scene and not on pictures only. Where a finding on life hangs on the
   light (what stands dark against the blue, what colour is left), the water reviewer decides. One round of changes,
   then each reviewer looks at its own points once more.
8. **Words.** Each stop says what happened there, with its source. The page says which parts are our arrangement and
   which liberties the picture takes: brighter, clearer, more animals in one frame than at one time.
9. **The record**: both reviews and what was changed, beside the review of facts.

## Above the water

A ship, a buoy or a coast gets the same two briefs. Water: sky and sun for the hour, waves that fit the wind, the
waterline at the draught of its source, what shows through the surface. Life: birds, dolphins, fish under the hull,
and more often nothing, which is also true.

A scene that goes through the surface has one sea: the same waves, sun and hour from both sides.

## Budget

A scene keeps to the limits of the models: 800,000 triangles in a frame, a first load in the range of the present
dives, 30 frames a second on a phone. Detail stands near the camera. A finding that costs more than the budget has
says so, and names what could go in return. With reduced motion, and where 3D cannot run, a still picture and the
full text tell the same story.

## Checks

- [ ] Moment, place, depths and hour have sources, or are said to be chosen
- [ ] Both briefs exist, and what the scene does otherwise is explained
- [ ] Nothing hangs free: every coral, rock, foot and rope touches what holds it, and no animal is inside rock or floor
- [ ] Every animal and thing the words name can be seen from the stop that names it
- [ ] Dragging and zooming never end under the ground, inside a wall or in the dark
- [ ] Red, green and blue fade each at their own rate, along the whole path of the light
- [ ] Light on the sand, shafts and shadows fit hour and depth
- [ ] Every living thing has a name, two sources for place and depth, a size and a reason to be there
- [ ] The scene of a past year shows that year
- [ ] The page says what is arranged by us and which liberties the picture takes
- [ ] No withheld position can be read from the scene
- [ ] Size, triangles and frame rate are measured, on a phone's screen too
- [ ] Both reviews are closed and recorded
