import { S } from './sim'
export const titles = [
  'Behind Glass',
  'Beyond the Gate',
  'The Returning Fish',
  'The Broken Coast',
  'The Whale Fall',
  'The Hollow Sea',
  'The Ancient Waters',
  'The Far Shoal',
  'The Great Departure',
  'Under the Ice',
  'An Opening',
  'Two Shadows',
  'Homecoming',
  'Where Giants Surface',
  'The Smoking Strait',
  'Graveyard of Songs',
  'The Mountain That Swims',
  'The Perfect Bay',
  'The Last Migration',
  'The Eternal Aquarium',
  'The Passage of Whales',
  'The Far Shore',
]
export function bearing(s: Float64Array) {
  const x = s[0],
    y = s[1],
    stage = s[S.Stage]
  if (stage === 3 && x > 133) {
    if (!s[249]) {
      if (y > 89)
        return x > 180
          ? 'Circle west of the weight. Strike it toward the striped lever'
          : 'Build speed and ram the hanging weight to the right'
      if (y > 77)
        return x > 185
          ? 'Sink past the eastern edge of the lower deck'
          : 'Dive beside the western edge of the lower deck'
      if (x > 199 && y < 57) return 'Dive through the crack between the two hulls'
      if (x > 168 && y < 33) return 'Go around the prow and down into the hold'
      if (x < 168 && y < 47)
        return 'Dive beside the orange snare. Strike it at speed to free the seal'
      if (y < 58) return 'Dive west of the broken deck'
      if (!s[43] || s[235] || x < 158 || x > 196)
        return 'Follow the amber return beneath the lower deck'
    } else if (y > 80) return 'Rise around either end of the deck'
    else if (y > 49) return 'Rise through the split east of the propeller'
    else return 'Swim under the last hull and surface beyond the chains'
  }
  if (stage === 8) {
    if (s[260] === 4)
      return y > 48
        ? 'Leave the den by either shaft. Rise to the light'
        : 'The passage east is clear'
    if (s[260] === 3) return 'Surge into the gold gills or strike with your flukes'
    if (s[260] === 1 || s[260] === 2) return 'Leave the red line. Turn back as it stalls'
    if (y > 96) return 'Call from across the den. Watch where it aims'
    if (y < 56) return 'Dive down the west wall. The red feelers lead to the den'
    if (s[236] || y > 78 || x < 647 || x > 681)
      return 'Pass around either end of the lower reef and call in the deep'
  }
  if (stage === 14 && y > 69) {
    if (x > 1060)
      return s[274]
        ? 'Ride the white plume up and over the sill'
        : 'Surge straight up from below the white crust'
    if (y > 175) return 'Rise around the end of the shelf'
    if (y > 140) return 'Cross east when the streaks turn blue. Climb the far chimney'
    if (y < 116) return 'Dive west of the feeding arm. Follow the falling ash'
    if (x < 1004) return 'Dive here. Turn east below the shelf'
    if (s[275]) return 'Dive through the broken sill'
    return s[178]
      ? 'Call beneath the colony or double back west'
      : 'Swim west under the colony. Dive at the far end'
  }
  if (stage === 20 && s[280] < 2) {
    if (s[287]) return 'Return to the small amber voice and call from nearby'
    if (s[280] === 1) {
      if (y > 155) return 'Lead the calf east. Stop at the bend for it to catch up'
      if (y > 113) return 'Glide quietly west above the ribbon. Rise around the shelf'
      if (y > 60) return 'Cross east below the roof, then climb the last shaft together'
      return 'Wait for the calf at the eastern opening'
    }
    if (y > 157) return 'Follow the amber voice west. Call beside the calf'
    if (y > 115) return 'Go east above the ribbon. Dive under the last shelf'
    if (y > 72) return 'Reach the western end of the middle shelf and dive'
    return 'A calf calls from below. Dive west of the first shelf'
  }
  if (s[224] && x > s[224] - 10 && x < s[224] + 38 && y > s[226] - 12 && !s[234]) {
    if (stage === 11 && !s[247]) return 'Lead the calf down the west side of the ice'
    if (s[229] > 0) return 'Turn back through the stunned fish'
    if (stage === 8) return 'Echo to draw the pale school toward the singer'
    if (stage === 11) return 'Drive them back to the calf or surge and brake beside them'
    return s[232] > 0
      ? 'Drive the shoal toward your hunting partner'
      : 'Call to close the far side or brake hard beside the fish'
  }
  if (stage === 3 && x < 166 && y > 34 && s[43])
    return 'Dive beside the seal or take the current east'

  if (stage === 11 && x < 767)
    return 'Lead the calf under the low ridge to hunt or swim over it together'
  if (stage === 13 && s[237] && !s[S.Giant] && x > 888) return 'Call the young hunter to the line'
  if (stage === 13 && y > 36 && x < 891) return 'Dive beneath the net reef to hunt with the pod'
  if (stage === 14 && y > 69 && x < 1030)
    return 'Wait for the arm to strike or swim beneath its bed'
  if (stage === 15 && s[162]) {
    if (s[276] || x > 1226) return 'Rise east of the teeth and swim toward the mountain'
    if (s[278] > 0) return 'Leave the ringing shell. The Borrower follows your voice'
    if (y > 150) return 'Pass below the teeth. Rise on the far side'
    if (Math.hypot(x - 1204, y - 100) < 9) return 'Call inside the shell, then dive away'
    return 'Cruise down below the teeth or lure it to the spiral shell east and below'
  }
  if (stage === 16 && y > 80 && x < 1364)
    return s[236]
      ? 'Echo to draw the school through the undertow'
      : 'The current runs west. Rise west of the ribs.'
  if (stage === 16 && x < 1274 && s[236])
    return 'Dive under both ribs with the pale school or ride the gaps'
  if (stage === 19 && !s[170] && y > 78) return 'Call from below the prison as the gaze narrows'
  if (stage === 0) return 'Swim right toward the gate'
  if (stage === 1) return 'Answer the wild orca with a call'
  if (stage === 2) {
    if (y > 21 && x < 111) {
      if (!s[151]) return 'Call from the deep kelp to set an ambush'
      if (x > 77 && s[153] <= 0) return 'Circle west below the bluefin'
      if (s[22] < 32) return 'Wait in the kelp while your companion dives'
      return 'Surge east at the striped bluefin as it turns'
    }
    if (s[127] === 1) return 'Call again to turn the salmon toward the shallows'
    if (s[127] === 2)
      return s[255] > 0
        ? 'Turn and take the stunned salmon'
        : s[133] < x
          ? 'Cut back west across the salmon'
          : 'Surge east toward your partner or brake beside the salmon'
    if (x > 90) return 'Turn back toward the silver shoal'
    if (x < 60) return 'Follow the other orca to the right'
    return 'Surge through the shoal or dive into the kelp below'
  }
  if (stage === 3) {
    if (x < 117) return 'Follow the other orca to the orange float'
    if (y > 30 && x < 170 && !s[43]) return 'Strike the orange snare beside the seal'
    if (y > 31 && x < 226) return 'Ride the lower current under the wreck'
    if (x > 137 && x < 168) return 'Rise past the prow or dive to the trapped seal'
    if (x < 159) return 'Dive below the wreck and surge against the tide'
    if (x < 189) return 'Rise over the ridge and take a breath'
    return 'Pass beneath the second hull'
  }
  if (stage === 4) {
    if (!s[205]) {
      if (y < 24)
        return x > 258
          ? 'A call under the western edge of the reef'
          : 'Take a breath. Dive down the west wall'
      if (y < 69)
        return x < 250
          ? 'Dive past the second ledge'
          : x > 276
            ? 'Dive below the bones, then turn west'
            : 'Swim around either end of the lower shelf'
      if (
        Math.hypot(x - 259, y - 92) < 13 &&
        (s[191] > 0 || Math.hypot(x - s[186], y - s[187]) > 11)
      )
        return 'Call beside the stranded hunter'
      if (s[190] > 0) return 'Meet the charge or brake hard after a surge'
      return 'Drive off the shark or slip past while it feeds'
    }
    if (y > 60)
      return x < 279 ? 'Follow your companion east under the shelf' : 'Rise to the whale bones'
    if (s[S.Open]) return 'Follow the light beneath the cliff'
    if (y < 33) return 'Follow the sound down the canyon'
    if (x < 272) return 'Trace the spine to the right'
    if (!s[S.Bones]) return 'Echolocate over the bones'
    return 'Call beside the skull'
  }
  if (stage === 5) {
    if (s[150] && s[46] && !s[154] && y > 85 && x > 365)
      return s[155] < 101 ? 'Surge up in its wake' : 'Echo beneath the striped shadow'
    if (s[44] + s[45] + s[46] < 3) {
      if (y < 60)
        return x < 350
          ? 'Dive down the western shaft'
          : 'Dive down the eastern shaft near the curtain'
      if (y > 84)
        return !s[46] ? 'Call to the golden ray in the deep bowl' : 'Rise along the western wall'
      if (!s[45] && x < 355) return 'Stay still beside the blue ray until it trusts you'
      if (!s[44]) return 'Echo beside the pink ray at the east end'
      if (!s[45]) return 'Follow the passage west to the blue ray'
      return 'Dive at the west end and turn east below the shelf'
    }
    if (y > 61) return 'Climb the west shaft toward the silver curtain'
    if (x < 376) return 'Swim east with the great whale'
    if (x < 402)
      return s[S.First] ? 'Rise through the opening' : 'Send an echo into the silver curtain'
    return s[S.Second] ? 'Dive through the lower opening' : 'Sound the second curtain'
  }
  if (stage === 6) {
    if (s[S.Hunt] === 4) {
      const dx = x - s[S.SpiralX]
      if (dx > 0) return 'Swim left past the great spiral'
      if (dx < -16 || Math.abs(y - 43) > 8)
        return 'Find the great spiral at the depth of the amber seam'
      return 'Ping from behind to drive the spiral through the amber'
    }
    if (y > 61 && x < 528) return 'Draw the charge into the stone. Rise around either end.'
    if (x < 490) return 'Follow the spiral shells east'
    if (s[S.Hunt] === 1) return 'Dodge or surge head-on into its jaws'
    if (s[S.Hunt] === 2) return ''
    if (x < 529) return 'Draw the hunter toward the amber wall'
    return 'Call near the wall, then dodge its charge'
  }
  if (stage === 7 && !s[138] && s[S.SpiralX] && y < 58 && x < 602)
    return s[S.Shaft]
      ? 'Dive down the shaft to the golden voice'
      : 'Follow the spiral over the reef. Ping from above.'
  if (stage === 7 && s[S.Shaft] && s[138] === 0.5 && x > 575 && x < 589)
    return 'Call the singer straight up the shaft in short stages'
  if (stage === 7 && !s[138])
    return y < 68
      ? 'Dive beyond the eastern tip of the reef'
      : 'Call beside the lone singer under the reef'
  if (stage === 7 && s[138] < 1 && Math.hypot(s[139] - x, s[140] - y) > 32)
    return 'Return to the golden voice and call from closer range'
  if (stage === 7 && s[138] < 1)
    return x < 604
      ? 'Swim east under the reef and call in short stages'
      : 'Call the singer up in stages. Stay within 30 m'
  if (stage === 7) return x < 595 ? 'Follow the returning voices' : 'Call to the passing pod'
  if (stage === 8) return 'Follow the migration east into the light'
  if (stage === 9) {
    if (s[S.SealTap] > 0 && x > 746 && x < 762) return 'Swim up through the weakened ice'
    if (s[43] && !s[S.SealTap] && x > 728 && x < 762) return 'Call to the seal beneath the ice'
    if (x < 738) return 'Dive under the ice toward the calf'
    if (x > 762) return 'Return to the calf beneath the thin ice'
    if (x < 749) return 'Find the fracture above the calf'
    return 'Dive deep, then surge straight up into the crack'
  }
  if (stage === 10)
    return x < 743 || x > 765 ? 'Return to the opening' : 'Call to the calf as it breathes'
  if (stage === 11)
    return x < 800 ? 'Lead the calf under the ice to the right' : 'Surface together beyond the ice'
  if (stage === 12) return 'Swim east with the calf into open water'
  if (stage === 13) {
    if (!s[S.Giant] && x > 882 && x < 917 && y > 16)
      return 'Dive hard through the orange line to free the whale'
    if (x < 922) return 'Clear the drifting net with a rising surge or dive beneath its weights'
    if (s[S.CaptureTime]) return 'Follow the stolen calf down the smoking strait'
    return 'Follow the great whales to the smoking strait'
  }
  if (stage === 14) {
    if (x < 1036) return 'Take a breath. Dive against the red plume and below the arch'
    if (x < 1081) return 'Ride the pale updraft over the basalt sill'
    return 'Two voices answer from the east'
  }
  if (stage === 15) {
    if (s[S.SingerFree]) return 'Swim quietly past the teeth or outrun them to the east'
    if (x < 1130) return 'Listen for the two singers to the east'
    return 'Echo between the singers. Answer the smaller return up close'
  }
  if (stage === 16)
    return x < 1350
      ? 'Follow the moving gaps between its ribs'
      : 'Swim out past the crown of the mountain'
  if (stage === 17) {
    if (y > 70 && s[S.GlassOpen]) return 'Rise beyond the east tip of the reef'
    if (y > 70) return 'The same hunt repeats. Strike the shark to break the loop'
    if (!s[S.GlassOpen] && x > 1485 && y >= 49)
      return 'Something moves under the ledge. Dive or return west to the float'
    if (s[S.GlassOpen]) return 'Take the pod east through the broken glass'
    if (s[S.Rebound]) return 'Return west. Strike the training float at speed'
    return 'Follow the pod to the edge of the bay'
  }
  if (stage === 18) {
    if (y < 55 && x > 1548 && x < 1569) return 'Dive beneath the arch'
    if (x < 1555) return 'Dive under the falling arch. Call to slow the glass'
    if (x < 1619) return 'Climb over the middle reef. The pod can hold back the glass'
    return 'Dive below the last arch and race the tide'
  }
  if (stage === 19) {
    if (s[S.Witness] === 0 && x < 1716 && y > 54)
      return 'Draw the gaze or dive beneath the mirrored floor'
    if (s[S.Witness] === 0)
      return s[S.GazeTime] > 2.8
        ? 'Leave the line before it freezes'
        : 'Draw its gaze across the cage below. Dodge when the line hardens'
    if (s[S.Witness] === 1)
      return s[S.Exposed]
        ? 'Surge east into the shining seam'
        : 'Echo near the face. Dodge the line of glass'
    if (s[S.Witness] === 2) return 'Swim back to the cage below and call the pod'
    return 'Pass through the open crown'
  }
  if (stage === 20)
    return x < 1880 ? 'Follow the freed whales east' : 'Rise with the calf into daylight'
  return 'The Far Shore   ·   The sea is open'
}
export const shoreCues: Record<number, string> = {
  67: 'The shell keeps your voice. Dive clear',
  68: 'The teeth withdraw',
  53: 'The weight is swinging',
  54: 'The chains fall away. Return above the propeller',
  55: 'It has your line. Dodge across it',
  56: 'It tracks the turn. Draw it from farther away',
  57: 'Strike the bright gills while it turns',
  58: 'The feelers release the passage',
  59: 'The crust bursts. Ride the plume',
  60: 'The ribbon hears you. Move away from the ring',
  61: 'Glide past quietly or strike the ribbon',
  62: 'The calf follows your wake. Call to quicken its pace',
  63: 'The calf has stopped. Go back and call',
  64: 'It follows again',
  65: 'Two breaths. The open sea lies east',
  66: 'The great whale answers. The shelf splits',
  43: 'The fluke strike buys you a turn',
  44: 'The glass recoils',
  45: 'The school reels. Turn through it.',
  46: 'Silver scales in the water. A voice answers.',
  47: 'The school dissolves into the song',
  48: 'The arm coils. Change course.',
  49: 'The tendril recoils',
  50: 'Slip beneath it or draw its strike',
  52: 'Time stretches on the far side of the ribs',
  38: 'The shark rolls away. Call to the hunter below.',
  39: 'Give the shark room or brake hard at speed to strike',
  40: 'Two calls in the dark. Follow her to the bones.',
  41: 'The hunt escapes the glass',
  42: 'The squid disappears in ink',
  20: 'Those teeth wore a familiar voice',
  21: 'The singer slips free. Something follows.',
  22: 'The mountainside answers with a heartbeat',
  23: 'The same turn. The same glass. The float to the west.',
  24: 'This time the gate opens from inside',
  25: 'The pod holds the tide',
  26: 'The tide caught you. Call while you swim to hold it back',
  27: 'Wait for the line to lock, then dive or rise',
  28: 'The glass splits. Echo near the face.',
  29: 'Surge through the bright seam',
  30: 'Return to the broken cage. Call them out.',
  31: 'Every voice at once',
  33: 'A deep voice answers as the line breaks',
  34: 'The calf falls silent',
  35: 'Its shell turns you back. Listen for a seam.',
  32: 'The calf chooses the open sea.     ·     ORCINUS     ·     End',
}
