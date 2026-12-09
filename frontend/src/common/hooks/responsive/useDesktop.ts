import { useMediaQuery } from './useMediaQuery';

export function useDesktop() {
  return {
    medium: useMediaQuery('(min-width: 600px) and (max-width: 839px)'),
    short: useMediaQuery('(min-width: 840px) and (max-height: 479px)'),
    large: useMediaQuery('(min-width: 1920px) and (min-height: 1080px)'),
  };
}
