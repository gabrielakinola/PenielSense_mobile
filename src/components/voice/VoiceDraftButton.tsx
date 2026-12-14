import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text } from 'react-native';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { Mic, Square } from 'lucide-react-native';
import { MIN_TOUCH_TARGET } from '@/src/constants/app';
import { useThemeColors } from '@/src/hooks/use-theme-colors';
import { radius } from '@/src/theme/radius';
import { typography } from '@/src/theme/typography';

interface VoiceDraftButtonProps {
  disabled?: boolean;
  onRecording: (uri: string) => Promise<void>;
}

export function VoiceDraftButton({
  disabled = false,
  onRecording,
}: VoiceDraftButtonProps) {
  const colors = useThemeColors();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 250);
  const [processing, setProcessing] = useState(false);

  const start = async () => {
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Microphone access needed',
        'Allow microphone access in Settings to dictate a care update.',
      );
      return;
    }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record({ forDuration: 90 });
  };

  const stop = async () => {
    setProcessing(true);
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false });
      if (!recorder.uri) throw new Error('The recording could not be saved');
      await onRecording(recorder.uri);
    } catch (error) {
      Alert.alert(
        'Voice draft unavailable',
        error instanceof Error ? error.message : 'Please try again or type the update.',
      );
    } finally {
      setProcessing(false);
    }
  };

  const isRecording = recorderState.isRecording;
  const seconds = Math.max(1, Math.round(recorderState.durationMillis / 1000));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isRecording ? 'Stop voice recording' : 'Record voice update'}
      disabled={disabled || processing}
      onPress={() => void (isRecording ? stop() : start())}
      style={{
        minHeight: MIN_TOUCH_TARGET,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: isRecording ? colors.status.critical : colors.primary,
        paddingHorizontal: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      {processing ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : isRecording ? (
        <Square size={17} color={colors.status.critical} fill={colors.status.critical} />
      ) : (
        <Mic size={19} color={colors.primary} />
      )}
      <Text
        style={{
          ...typography.bodyMedium,
          color: isRecording ? colors.status.critical : colors.primary,
        }}
      >
        {processing
          ? 'Creating draft…'
          : isRecording
            ? `Stop recording · ${seconds}s`
            : 'Speak care update'}
      </Text>
    </Pressable>
  );
}
