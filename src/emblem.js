// The Prospera mark, redrawn from the client's letterhead.
// Units are pixels of the source artwork; y points down, as in SVG.
export const VIEW = [345, 128, 402, 340]

export const PARTS = {
  // Upper P: serif, stem down to the diagonal cut, and the bowl
  pillarTop: 'M397 136 L560 136 C632 136 672 168 672 217 C672 262 636 298 580 307 C578 307 577 304 579 303 C606 288 620 258 620 218 C620 176 596 152 556 152 L499 152 L499 240 L431 286 L431 172 C431 152 420 141 397 139 Z',
  // Foot of the stem, below the arrow
  pillarBase: 'M437 438 L499 420 C499 444 509 455 531 457 L531 460 L403 460 L403 457 C424 454 434 449 437 438 Z',
  bar1: 'M418 308 L457 284 L457 386 L418 390 Z',
  bar2: 'M469 274 L509 250 L509 367 L469 380 Z',
  bar3: 'M521 218 L566 192 L566 339 L521 359 Z',
  arrowHead: 'M739 198 L700 215 L715 220 L727 229 L735 243 Z'
}

// The sweep, as matching points along its outer and inner edges (tail to arrowhead)
export const SWEEP_OUTER = [[383, 325], [362, 352], [354, 384], [362, 414], [388, 430], [424, 432], [470, 425], [520, 407], [570, 381], [616, 347], [660, 307], [694, 268], [725, 225]]
export const SWEEP_INNER = [[383, 325], [371, 352], [369, 376], [380, 394], [402, 403], [432, 404], [474, 397], [522, 381], [571, 357], [617, 328], [659, 292], [692, 257], [720, 220]]
