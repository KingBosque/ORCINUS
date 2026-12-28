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
]
export function bearing(s: Float64Array) {
  const x = s[0],
    y = s[1],
    stage = s[S.Stage]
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
      return x > 88
        ? 'Turn west and surge at the salmon near the surface'
        : 'Surge east at the salmon just below the waves'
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
    if (x < 252) return 'Catch a breath beyond the wreck'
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
  return 'Homecoming'
}
