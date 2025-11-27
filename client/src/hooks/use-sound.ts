import { useQuery } from "@tanstack/react-query";
import { getSetting } from "@/lib/api";
import { useCallback, useRef } from "react";

export type SoundEvent =
  | "task_validation"
  | "level_up"
  | "reward_purchase"
  | "reward_consume"
  | "reward_stored"
  | "note_create"
  | "wheel_spin";

interface SoundOptions {
  volume?: number;
  enabled?: boolean;
}

export function useSound() {
  const audioRefs = useRef<Map<string, HTMLAudioElement>>(new Map());

  const { data: taskValidationSound } = useQuery({
    queryKey: ['/api/settings/sound_task_validation'],
    queryFn: () => getSetting('sound_task_validation'),
  });

  const { data: levelUpSound } = useQuery({
    queryKey: ['/api/settings/sound_level_up'],
    queryFn: () => getSetting('sound_level_up'),
  });

  const { data: rewardPurchaseSound } = useQuery({
    queryKey: ['/api/settings/sound_reward_purchase'],
    queryFn: () => getSetting('sound_reward_purchase'),
  });

  const { data: rewardConsumeSound } = useQuery({
    queryKey: ['/api/settings/sound_reward_consume'],
    queryFn: () => getSetting('sound_reward_consume'),
  });

  const { data: noteCreateSound } = useQuery({
    queryKey: ['/api/settings/sound_note_create'],
    queryFn: () => getSetting('sound_note_create'),
  });

  const { data: wheelSpinSound } = useQuery({
    queryKey: ['/api/settings/sound_wheel_spin'],
    queryFn: () => getSetting('sound_wheel_spin'),
  });

  const { data: rewardStoredSound } = useQuery({
    queryKey: ['/api/settings/sound_reward_stored'],
    queryFn: () => getSetting('sound_reward_stored'),
  });

  const { data: soundsEnabled } = useQuery({
    queryKey: ['/api/settings/sounds_enabled'],
    queryFn: () => getSetting('sounds_enabled'),
    select: (data) => data?.value === 'true',
  });

  const getAudioUrl = useCallback((event: SoundEvent): string | null => {
    switch (event) {
      case "task_validation":
        return taskValidationSound?.value || null;
      case "level_up":
        return levelUpSound?.value || null;
      case "reward_purchase":
        return rewardPurchaseSound?.value || null;
      case "reward_consume":
        return rewardConsumeSound?.value || null;
      case "reward_stored":
        return rewardStoredSound?.value || null;
      case "note_create":
        return noteCreateSound?.value || null;
      case "wheel_spin":
        return wheelSpinSound?.value || null;
      default:
        return null;
    }
  }, [
    taskValidationSound,
    levelUpSound,
    rewardPurchaseSound,
    rewardConsumeSound,
    rewardStoredSound,
    noteCreateSound,
    wheelSpinSound,
  ]);

  const playSound = useCallback((event: SoundEvent, options: SoundOptions = {}) => {
    const enabled = options.enabled !== undefined ? options.enabled : (soundsEnabled ?? true);
    if (!enabled) return;

    const audioUrl = getAudioUrl(event);
    if (!audioUrl) return;

    try {
      let audio = audioRefs.current.get(audioUrl);
      
      if (!audio) {
        audio = new Audio(audioUrl);
        audioRefs.current.set(audioUrl, audio);
      }

      audio.volume = 1.0;
      audio.currentTime = 0;
      audio.play().catch((error) => {
        console.warn(`Failed to play sound for ${event}:`, error);
      });
    } catch (error) {
      console.warn(`Error playing sound for ${event}:`, error);
    }
  }, [soundsEnabled, getAudioUrl]);

  return {
    playSound,
    soundsEnabled: soundsEnabled ?? true,
  };
}
