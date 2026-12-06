import { useEffect, useState } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

export function useLayoutDimensions() {
  const dimensions = useWindowDimensions();
  const [ready, setReady] = useState(Platform.OS !== 'web');

  // Static HTML and its first browser render use the same compact layout.
  useEffect(() => setReady(true), []);
  return ready ? dimensions : { ...dimensions, width: 0 };
}
