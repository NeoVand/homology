// From where the solids of Figures 2.6.1 and 2.6.5 are seen: from a little above, so that a solid standing upright
// shows its top, and stays upright while it is turned.
const ABOVE = 0.42;
const FAR = 7.3;
export const CAMERA = { position: [0, FAR * Math.sin(ABOVE), FAR * Math.cos(ABOVE)] as [number, number, number], fov: 26 };
/** the radius of the ball that must stay in view */
export const FIT = 1.62;
/** how far the cube of Figure 2.6.5 is turned at first, and half its side: the same in either of its two scenes */
export const TURN = 0.62;
export const HALF_SIDE = 1.6 / Math.sqrt(3);
