import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, View, Text } from 'react-native';
import { g } from '@/theme/style-variables';
import TopBar from '@/components/TopBar';
import MicButton from '@/components/MicButton';
import Waveform from '@/components/Waveform';
import VitalChip from '@/components/VitalChip';
import { requestMicrophonePermission } from '@/lib/permissions';
import { Recorder } from '@/voice/recorder';
import { createMockTranscriptionService } from '@/services/transcription';
import { replyToSentence } from '@/services/ai';
import { useVoiceStore } from '@/state/useVoiceStore';
import { Sentence } from '@/voice/types';
import { getVitalsSince } from '@/wearables';
import { getResources } from '@/ehr/smart';
import { buildPatientContext } from '@/domain/context';
import { useAppStore } from '@/state/useAppStore';

export default function RecordTab() {
  const [granted, setGranted] = useState(false);
  const [state, setState] = useState<'idle' | 'listening' | 'processing'>('idle');
  const chunks = useVoiceStore((s) => s.chunks);
  const addSentence = useVoiceStore((s) => s.addSentence);
  const addAIReply = useVoiceStore((s) => s.addAIReply);
  const persist = useVoiceStore((s) => s.persist);
  const recorderRef = useRef<Recorder | null>(null);
  const streamRef = useRef<ReturnType<typeof createMockTranscriptionService> | null>(null);
  const setPatientContext = useAppStore((s) => s.setPatientContext);
  const patientContext = useAppStore((s) => s.patientContext);

  useEffect(() => {
    useVoiceStore.getState().load();
  }, []);

  useEffect(() => {
    persist();
  }, [chunks, persist]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') {
        setState('idle');
        recorderRef.current?.stop();
        streamRef.current?.stopStream();
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    // Build initial patient context from stubs
    (async () => {
      const ehr = await getResources(['Patient', 'Condition', 'MedicationRequest', 'AllergyIntolerance', 'Observation'] as any);
      const wearable = await getVitalsSince(new Date(Date.now() - 7 * 86400000));
      const ctx = buildPatientContext({ ehr, wearable });
      setPatientContext(ctx);
    })();
  }, [setPatientContext]);

  const onPressIn = async () => {
    if (!granted) {
      const ok = await requestMicrophonePermission();
      setGranted(ok);
      if (!ok) return;
    }
    setState('listening');
    // Start mock transcription
    if (!recorderRef.current) recorderRef.current = new Recorder();
    const recorder = recorderRef.current;
    const stream = createMockTranscriptionService({
      onPartial: () => {},
      onSentence: async (text) => {
        const now = Date.now();
        const snt: Sentence = { id: String(now), text, startedAt: now - 1000, endedAt: now };
        addSentence(snt);
        const aiText = await replyToSentence(snt, patientContext);
        addAIReply({ id: String(now + 1), sentenceId: snt.id, text: aiText, createdAt: Date.now() });
      },
      onEnd: () => setState('idle'),
    });
    streamRef.current = stream;
    stream.startStream();
    await recorder.prepare((frame) => stream.pushAudio(frame));
    await recorder.start();
  };
  const onPressOut = () => {
    setState('processing');
    recorderRef.current?.stop();
    streamRef.current?.stopStream();
  };

  return (
    <View style={{ flex: 1, backgroundColor: g.neutral150 }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <TopBar title="Record" />
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <MicButton state={state} onPressIn={onPressIn} onPressOut={onPressOut} size={72} />
        {state !== 'idle' ? <Waveform height={40} /> : null}
        {state === 'processing' ? (
          <VitalChip label="Auto-segmenting…" value="" severity="low" />
        ) : null}
        <View style={{ position: 'absolute', bottom: 16 }}>
          {chunks.slice(-3).map((c) => (
            <View key={c.sentence.id} style={{ marginTop: 6 }}>
              {c.ai.map((m) => (
                <Text key={m.id} style={[g.bodySmall, { color: g.neutral700 }]}>
                  {m.text}
                </Text>
              ))}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}


