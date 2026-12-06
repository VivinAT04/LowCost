import { AndroidHaptics, performAndroidHapticsAsync, selectionAsync } from 'expo-haptics';
import { Platform } from 'react-native';

export function selectionFeedback() {
  if (Platform.OS === 'ios') void selectionAsync().catch(() => {});
  if (Platform.OS === 'android') {
    void performAndroidHapticsAsync(AndroidHaptics.Segment_Tick).catch(() => {});
  }
}
