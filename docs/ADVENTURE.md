# Adventure Pass · The long dive

[Under the Current checkpoint](https://github.com/KingBosque/ORCINUS/tree/checkpoint/under-the-current) · [Offline launch, build and controls](../README.md)

The optional hunts in the previous build could all be missed by swimming east. I kept the controls and the campaign order, and put the wreck machinery, the migration predator, the volcanic crossing and the calf's return on the main path. Two routes can now have quite different problems depending on which animal you helped.

## Playing through the changes

**The Returning Fish.** A call sends your partner to the other side of the salmon. It shears away while it has room. Cut across its path while your partner closes, or brake sharply at speed to stun it and turn back. The deep bluefin remains an alternative.

**The Broken Coast.** Take a breath. Both the seal route and the upper storm route reach a flooded engine room. Follow the amber arcs under the propeller, around the end of a lower deck. Leave room west of the [load](load.jpg) for a run-up. Ram it east into the striped lever. A glancing hit wastes momentum, and a fluke strike can send a returning weight back the other way. [The catch trips](swing.jpg) and the chains across the last hull drop. Exit via the split east of the propeller. The seal hunt is still optional.

**The Great Departure.** Follow the red feelers down around two shelves. Call across the [den](lair.jpg). The predator locks on, charges and is vulnerable as it turns. [Dodge across the charge](dodge.jpg), turn and surge through the [illuminated gills](gill.jpg), or bring your flukes alongside them and brake. It leads a moving target on repeat attacks. If you took the pale school first, a call leaves a decoy at your original position and buys a longer counterattack window. When the feelers withdraw, take either shaft back up.

**The Smoking Strait.** Dive past the feeding colony. Double back west under it and dive around the lower sill. If you freed the giant at the net, a call below the colony opens a [shortcut](cinder.jpg). Lower down, watch for the current to turn blue and cross the [return gallery](tideway.jpg) east. From the bottom of the [white chimney](geyser.jpg), surge up to break the crust. Ride the plume over the high sill.

**Graveyard of Songs.** Answer the real singer. The Borrower now follows sound through two dimensions. Cruising quietly below the long teeth costs time but avoids drawing it close. Alternatively, leave a [ringing call](decoy.jpg) inside the spiral below the short shelf, then dive out of the line of attack. It follows the sound into the [shell](shell.jpg) and the teeth withdraw. Staying with the call will get you caught. A timely fluke strike still buys separation.

**The Passage of Whales.** After the Witness, listen below the rising pod. Dive around the western end of the roof, swim east over the [blind ribbon](ribbon.jpg) and turn west beneath the bottom shelf. [Call to the calf](found.jpg). It follows the bends in your [wake](trail.jpg). You can quicken its pace by calling, but sound alerts the ribbon. A calf that hunted on the ice already knows how to keep up. If it falls behind, return within nine metres and call. Climb the eastern opening [together](together.jpg) to reach open water.

## Production notes

The Blood state now holds 512 doubles. Keep the allocator, reset loop and comparison runner aligned. New behavior lives in [strata.blood](../engine/strata.blood). Slots 249–254 track the suspended load, 255–257 salmon motion, 260–269 the den, 270–279 the vent and voice encounters, 280–294 the calf and ribbon. The calf reads up to 100 sampled points in slots 300–499. It forgets the missed excursion on recall. New fixed profiles join the west-to-east list in [sounds.blood](../engine/sounds.blood). Moving closures use separate contacts. Chapter saves remember prior outcomes and restart the current encounter from its entrance.

Run `node tools/sim.test.mjs` and `node tools/inspect.mjs --low --compact --check`. Omit `--check` to refresh these captures. Compact mode batches keyboard commands while preserving each 100 ms frame and renders at 640×360. The direct and deep input traces took 416.2 and 479.9 simulated seconds, compared with 298.4 and 369.8 in a fresh run of the checkpoint. The direct trace uses the lower wreck, the longer trace also hunts with the seal. A separate upper-route test stops beyond the chains. These timings describe rehearsed solutions. They cannot tell us how long a first playthrough takes or whether the new encounters are enjoyable.

The release HTML passed the full compact keyboard replay through the Far Shore, pause, reload and new journey. All 47 simulation checks passed. Opening touch and gamepad probes, chapter selection and the old Homecoming save passed separately. A short headless Chromium sample at the start of the Smoking Strait (`node tools/performance.mjs 14`) measured 36 fps at 1280×720 and 44 fps at 960×540 lower detail. This does not measure the busiest scenes or predict performance on a player's machine.

The first upper-route test found an invisible extension of the seal net. The mesh now ends at its drawn depth. Deep dives exposed a camera bias toward the shallow singers and abrupt edges on two lighting layers. The camera offset is now bounded and both layers fade. The den animal's head and gills govern contact, so its tail can cross scenery. The calf follows a sampled path rather than solving arbitrary routes. The Borrower can cross rock. Several interludes including Homecoming and the rise after reunion remain short. Human testing is needed for the visibility of the westward turns, the counterattack timing and the difficulty of keeping the calf close.

---

# Adventure Pass · Under the current

[Checkpoint before this pass](https://github.com/KingBosque/ORCINUS/tree/checkpoint/adventure-pass) · [Launch and controls](../README.md)

I kept the pen, Whale Fall, chapter order, swimming and Far Shore. The strongest lesson from the canyon was the value of seeing an encounter from a second direction. I gave the player reasons to leave a safe line, then let the consequences of those outings change later problems. The main route stays short.

## Where to turn off the main route

- **Kelp and steel.** A rock canopy separates the salmon from the deeper bluefin ambush. After the seal rescue, dive beside the western edge of the wreck into [the propeller chamber](holdfast.jpg). Call while the ball of fish is between you and the far wall. The seal cuts off the opposite side for six seconds. Drive the school toward it, or use a fast brake and turn through the stunned fish. A shared hunt means the scout taps the ice ahead without waiting for a signal.
- **Hollow and Ancient Waters.** The [feeding colony](coral.jpg) commits to where your velocity suggests you will be. Slow down, draw it out and turn, or hit the extended tip with the flukes. Calling with the blue ray briefly inhibits a new strike. In the next region, dive around the amber reef and bait an armored charge into it to expose the spiral without meeting the jaws.
- **Great Departure.** Turn down just before the new low reef. The [pale school](pale.jpg) comes toward your echo. Draw it toward the singer, or stun and gather it. Its return matters much later.
- **Ice.** After opening the breathing hole, [lead the calf down](lesson.jpg) before crossing the second ice keel. Stay low until it joins you. Push the fish back to the calf after a call or take them with the flukes while it watches. It can now answer a call near the orange branch line and break it for the giant. The direct diving strike still works.
- **Giants and the strait.** Dive west of the net to find a [pod hunter below the weights](netreef.jpg). Hunt together and later calls during the glass chase drive the front back as well as delaying it. At the [vents](flue.jpg), cross close to the feeding arm when the red plume slackens or pass below its bed and climb the pale draft.
- **Graveyard.** The voices are separated by rock. After finding the singer, a dash can wake both the Borrower and a colony. The [lower arch](refuge.jpg) breaks pursuit. The fast route above is still open.
- **Mountain.** Dive west of both moving ribs. Without help the lower current pushes you back out. With the pale school, echo every couple of seconds to [reverse the flow](undertow.jpg). Crossing below extends the recurring hunt in the Perfect Bay from eight seconds to fourteen. You can still use the upper gaps and the training float.
- **Last Migration and Witness.** A fluke strike against the feeding arm ahead of the central climb also drives the chasing glass back. At the final cage, follow the western edge of the [mirror](mirror.jpg) down. Call there just before the gaze locks to throw your voice across the cage. Waiting silently protects you but does not free anyone. The original dodge still works. Rise around the western lip for the seam attack.

## Checks and limits

Blood exports one table of new ledge profiles for the drawing code. Body contacts and echo rays use the same profiles. The four hunt outcomes and mountain crossing occupy five bits in the optional local save suffix `.haunts`. Saves resume at chapter boundaries. Practice uses separate progress.

Run `npm test` and `node tools/sim.test.mjs` for the detailed cases. The latter includes direct tests with prepared states and continuous input-only journeys. The direct route took 298.4 simulated seconds and the deep one 377.4. Run `node tools/inspect.mjs --low --check` to replay the latter against the standalone HTML with keyboard events and verify the save, reload and reset. Omit `--check` to refresh these pictures. The browser run uses a controlled animation clock. Gamepad and touch probes cover the opening. Chapter selection and legacy Homecoming resume were tested separately.

A first undertow extended too far west and stopped the whale before it could explore. It now starts under the rock. An early browser capture showed the aquarium paint hiding the collision surface. The mirror draws above it now. The graveyard sample in headless Chromium measured 15 fps at 1280×720 and 31 at 960×540 lower detail. Smooth high-detail play remains unresolved on this renderer.

These are authored basins. A school steers as a group, and companions use local steering or scripted transitions rather than general pathfinding. Animals can overlap, the vent silhouettes remain angular and the reused colonies share a recognizable attack. Homecoming and the final rise are still short interludes. The tests verify reachability. Whether players discover the lower routes, understand the recurring animals and enjoy the balance needs human playtesting.

---

# Adventure pass · The hunt below

[Far Shore checkpoint](https://github.com/KingBosque/ORCINUS/tree/checkpoint/far-shore) · [Before](before-dive.webm) · [After](after-dive.webm)

## Critique and design decisions

A rehearsed swim used to go from a surface breath to the skeleton in one diagonal. The wreck taught route choice, then the canyon immediately discarded it. The matriarch could disappear without affecting the crossing. The late bay evoked a cage with circling animals but nothing that could actually reset. The chase and boss already rewarded reading and changing direction. Adding distance to those would have diluted them. I left the stage order, movement tuning and ending intact.

In the recordings the same timed down, right, down and left probe ends near the bones in the old version and against the lower shelf in the new one. These are silent browser captures with wall-clock input, not synchronized physics traces. That wrong turn exposed how easily the player could lose the sound source. The gold arcs beside the player now point toward the stranded hunter. In an early capture the shark obscured her. I lowered the waiting position and widened the deep camera. The animals can still overlap when moving.

## Route spoilers

- **The Whale Fall.** Breathe at the wreck exit. The two ledges overlap but have different ends. Dive west of both, or follow the skeleton down around the eastern lip and double back below it. Echo from different depths to read the gaps. Heavy strokes spend more breath at depth here. You can return to air by either shaft.
- **The feeding ground.** The shark follows and eats a squid. When pursued the squid jets away and leaves ink. You can move in during a feed, intercept the squid, ram the shark, or draw a charge then brake hard at speed. Call near the waiting orca with the shark clear or stunned. She can push the shark away as she leaves. Follow her east under the lower ledge and up to the skull. Echo and call. A shortcut directly to the bones no longer leaves the hunter behind.
- **The return.** Hard braking also scatters herring and can interrupt the armored hunter. Try it just ahead of the Borrower or the advancing glass. Timing matters. Holding the brake will not repeat a strike.
- **The Perfect Bay.** You can still turn back to the orange float. Alternatively dive down either side of the submerged shelf. The same pair is trapped in an eight-second recurrence. A hit on the shark frees the hunt and opens the glass. That route slows the Witness's seam and extends its exposure from four to seven seconds. A normal chapter save remembers the outcome. Practice chapters use their own progress.
- **Listening.** The original procedural score uses quiet pitched voices, a moving bass, faster dissonance during danger and a reversed contour in the bay. It leaves room for the two calls in the graveyard and drops out at low breath. Pause to disable Adaptive music independently of effects. Existing voices and the new score use Web Audio.

## Comparative evidence

I inspected downloaded reference maps locally for analysis and sampled the three preview frames from each linked recording. No game ROM, footage, soundtrack or map is included. The frames are sparse. They cannot establish actual controller latency, precise encounter lengths, musical timing or enemy attack cadence. I did not emulate the references or watch continuous playback.

- [Genesis recording](https://www.youtube.com/watch?v=WcAHjSKcwOs) and [map archive](https://www.eccoonline.net/sonar-maps/). Medusa Bay puts a tight network of vertical links on the left beside an open field crowded with hazards. Undercaves stacks long lanes with few cross-links. A player can see a nearby destination and still have to decide whether to continue or return for air. The [Genesis walkthrough](https://gamefaqs.gamespot.com/genesis/563323-ecco-the-dolphin/faqs/74701) also illustrates the obscurity of some object interactions. ORCINUS uses offset shelves, directional calls and impact feedback to make wrong approaches informative. It still has fewer connected decisions between landmarks.
- [Tides recording](https://www.youtube.com/watch?v=_VR4uoVPyzg) and [Skyway map](https://www.eccoonline.net/sonar-maps/ecco2-06-skyway.gif). The map stretches upward with narrow connections. The sampled recording contrasts a warm surface leap with close social framing. The surviving lesson here is a change in what vertical space means, first a route back to air and later a way to intervene in a repeating hunt.
- [Hanging Waters](https://www.youtube.com/watch?v=Is84oRwpPtY) and [Dreamcast route notes](https://gamefaqs.gamespot.com/dreamcast/197205-ecco-the-dolphin-defender-of-the-future/faqs/16460). Suspended water against distant ground makes the landing a visible stake. Chaining gap crossings with currents also makes a missed approach costly. Keep the landing readable and allow immediate local recovery. The Borrower and tide remain deliberately forgiving.
- [Coordinated predation study](https://www.sciencedirect.com/science/article/pii/S0960982225007456) informed division of labor and the choice to give a rapid tail movement a physical effect on nearby prey. Shark combat and the pressure radius are fictional. [Spencer Nilsen interview](https://www.sega-16.com/2008/12/interview-spencer-nilsen/) informed the emphasis on negative space between calls and accompaniment.

## Engineering and evidence

This earlier build used a 256-double Blood state. Slots 181–184 track brake release and strike, 185–204 the hunt, 205–207 reunion and release, 208–223 ray ranges. Keep the allocation, reset and comparison runner in sync. The fan samples at emission and returns points with distance-dependent delay. It covers the floor, roof, surface and selected major ledges. It does not model every moving obstacle, diffraction or occlusion of all scripted calls. The squid and shark use bounded steering, the departing companion uses a fixed path, and the cave does not simulate a general food web.

The full direct input route moved from about 283 to 297 simulated seconds. The point of the change is how you approach the hunt. The campaign remains compressed, other passages still favor going right, and the late loop is optional enough to miss. Independent playtesting is needed for breath pressure, discoverability, threat, musical balance and replay value.

Run the README checks. The simulation suite includes three complete journeys, untouched feeding, reset versus continuous time, missed calls, pressure timing and both final seam durations. Chromium replay on low detail used the submerged bay route, then checked the save and ending. The live audio probe checks scheduling, not mix quality. Headless chapter 4 samples at 1280×720 and 960×540 averaged 20 and 37 fps respectively. They do not certify target hardware. The art and performance notes for the previous checkpoint remain historical.
