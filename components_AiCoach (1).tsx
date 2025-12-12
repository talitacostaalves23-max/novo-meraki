import React, { useRef, useState, useEffect } from 'react';
import { getLiveClient, createBlob, decodeAudio, decodeAudioData } from '../services/geminiService';
import { Mic, MicOff, Volume2, Radio, Activity } from 'lucide-react';
import { LiveServerMessage, Modality } from '@google/genai';

const AiCoach: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isTalking, setIsTalking] = useState(false);
  
  // Audio Refs
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<any>(null); // Type 'any' for the session to avoid strict TS issues with the SDK alpha
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const handleConnect = async () => {
    if (isConnected) {
      handleDisconnect();
      return;
    }

    try {
      // 1. Initialize Audio Contexts
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const outputNode = outputAudioContextRef.current!.createGain();
      outputNode.connect(outputAudioContextRef.current!.destination);

      // 2. Get Media Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // 3. Connect to Live API
      const liveClient = getLiveClient();
      
      const sessionPromise = liveClient.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
            },
            systemInstruction: "Você é um especialista em redes sociais e coach de influenciadores. Dê conselhos curtos, diretos e em português sobre como melhorar engajamento, consistência de postagem e conteúdo. Seja encorajador, mas firme sobre prazos.",
        },
        callbacks: {
          onopen: () => {
             console.log("Live API Connected");
             setIsConnected(true);
             
             // Setup Input Stream
             if (!inputAudioContextRef.current) return;
             const source = inputAudioContextRef.current.createMediaStreamSource(stream);
             const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
             
             scriptProcessor.onaudioprocess = (e) => {
                const inputData = e.inputBuffer.getChannelData(0);
                const pcmBlob = createBlob(inputData);
                sessionPromise.then(session => {
                    session.sendRealtimeInput({ media: pcmBlob });
                });
             };
             
             source.connect(scriptProcessor);
             scriptProcessor.connect(inputAudioContextRef.current.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
             // Handle Audio Output
             const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
             if (base64Audio && outputAudioContextRef.current) {
                 setIsTalking(true);
                 const ctx = outputAudioContextRef.current;
                 nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                 
                 const audioBuffer = await decodeAudioData(
                     decodeAudio(base64Audio),
                     ctx,
                     24000,
                     1
                 );
                 
                 const source = ctx.createBufferSource();
                 source.buffer = audioBuffer;
                 source.connect(outputNode);
                 source.addEventListener('ended', () => {
                     sourcesRef.current.delete(source);
                     if (sourcesRef.current.size === 0) setIsTalking(false);
                 });
                 
                 source.start(nextStartTimeRef.current);
                 nextStartTimeRef.current += audioBuffer.duration;
                 sourcesRef.current.add(source);
             }
             
             if (message.serverContent?.interrupted) {
                 sourcesRef.current.forEach(s => s.stop());
                 sourcesRef.current.clear();
                 nextStartTimeRef.current = 0;
                 setIsTalking(false);
             }
          },
          onclose: () => {
              setIsConnected(false);
          },
          onerror: (err) => {
              console.error("Live API Error", err);
              setIsConnected(false);
          }
        }
      });
      
      sessionRef.current = sessionPromise;

    } catch (error) {
        console.error("Failed to connect", error);
        alert("Falha ao acessar o microfone ou conectar ao serviço de IA.");
    }
  };

  const handleDisconnect = () => {
      // Clean up WebSockets and Audio
      // Since we don't have a direct .close() on the session promise result easily exposed in this pattern without storing the resolved session,
      // we primarily rely on closing the stream and contexts to stop flow.
      if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (inputAudioContextRef.current) inputAudioContextRef.current.close();
      if (outputAudioContextRef.current) outputAudioContextRef.current.close();
      
      setIsConnected(false);
      setIsTalking(false);
      window.location.reload(); // Hard reset for clean state in this demo
  };

  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-140px)] bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 rounded-2xl p-8 text-white relative overflow-hidden">
        
        {/* Visualizer Background Effect */}
        <div className={`absolute w-96 h-96 bg-purple-500 rounded-full blur-[128px] opacity-20 transition-all duration-500 ${isTalking ? 'scale-150 opacity-40' : 'scale-100'}`}></div>

        <div className="z-10 text-center space-y-8">
            <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Coach de Campanha IA</h2>
                <p className="text-purple-200 max-w-md mx-auto">
                    Tenha uma conversa de voz em tempo real com nossa IA para ter ideias de posts, melhorar legendas ou receber motivação.
                </p>
            </div>

            <div className="relative">
                <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 ${isConnected ? 'bg-red-500 shadow-[0_0_40px_rgba(239,68,68,0.5)]' : 'bg-purple-600 shadow-[0_0_40px_rgba(147,51,234,0.5)]'}`}>
                    {isConnected ? (
                        <div className="flex gap-1 items-center h-8">
                             {[1,2,3,4,5].map(i => (
                                 <div key={i} className={`w-1 bg-white rounded-full animate-pulse`} style={{ height: isTalking ? `${Math.random() * 32 + 8}px` : '4px', animationDuration: '0.4s' }}></div>
                             ))}
                        </div>
                    ) : (
                        <Mic size={40} />
                    )}
                </div>
                
                {isConnected && (
                     <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-mono text-red-300 flex items-center gap-2">
                        <Activity size={12} className="animate-pulse" /> SESSÃO AO VIVO
                     </div>
                )}
            </div>

            <button 
                onClick={handleConnect}
                className={`px-8 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105 active:scale-95 flex items-center gap-3 mx-auto
                    ${isConnected 
                        ? 'bg-slate-800 hover:bg-slate-700 text-red-400 border border-red-900/50' 
                        : 'bg-white text-purple-900 hover:bg-slate-100'
                    }`}
            >
                {isConnected ? (
                    <>
                        <MicOff size={20} /> Encerrar Sessão
                    </>
                ) : (
                    <>
                       <Radio size={20} /> Iniciar Conversa
                    </>
                )}
            </button>
        </div>
    </div>
  );
};

export default AiCoach;