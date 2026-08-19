import { useWindowDimensions } from 'react-native';

import { DESKTOP_BREAKPOINT, IS_PHONE_FRAME } from '../theme/layout';

/** True only in responsive layout mode on a desktop-width viewport. */
export function useIsDesktop(): boolean {
  const { width } = useWindowDimensions();
  return !IS_PHONE_FRAME && width >= DESKTOP_BREAKPOINT;
}
