/** Layout is a build-time choice, same pattern as the data provider:
 *
 *   EXPO_PUBLIC_LAYOUT_MODE=phone-frame  -> the app (and its modal sheets) pin
 *     to a centered phone-sized column at any viewport width. Used by the
 *     public portfolio demo, where the point is dense data on small screens.
 *
 *   unset / anything else -> responsive product layout: full-bleed on phones,
 *     and on viewports >= DESKTOP_BREAKPOINT the table gets full width, the
 *     list/directory read in a centered column, and the table becomes the
 *     default view.
 */
export const PHONE_FRAME_MAX_WIDTH = 430;
export const DESKTOP_BREAKPOINT = 768;
export const LIST_MAX_WIDTH = 680;

// Static member expression so Expo inlines it at build time.
const ENV_LAYOUT_MODE = process.env.EXPO_PUBLIC_LAYOUT_MODE;

export const IS_PHONE_FRAME = ENV_LAYOUT_MODE === 'phone-frame';
