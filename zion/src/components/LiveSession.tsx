import React, { useEffect, useRef, useState } from "react";
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { AudioStreamer } from "../lib/audio-streamer";
import { Mic, MicOff, Video, VideoOff, Play, Pause, AlertCircle, Settings } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { getActiveApiKey } from "../lib/api-key";

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export default function LiveSession() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioStreamerRef = useRef<AudioStreamer | null>(null);
  const sessionRef = useRef<any>(null);
  const transcriptionEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    transcriptionEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcription]);

  const startSession = async () => {
    if (isConnecting || isConnected) return;
    
    setIsConnecting(true);
    setError(null);

    // Timeout to prevent infinite loading state
    const connectionTimeout = setTimeout(() => {
      setIsConnecting(false);
      setError("A conexão demorou muito. Verifique sua internet e a chave de API.");
      stopSession();
    }, 15000);

    try {
      const apiKey = getActiveApiKey();
      
      if (!apiKey) {
        clearTimeout(connectionTimeout);
        if (window.aistudio) {
          await window.aistudio.openSelectKey();
        } else {
          setError("API Key não encontrada. Por favor, configure-a na barra lateral.");
        }
        setIsConnecting(false);
        return;
      }
      
      const ai = new GoogleGenAI({ apiKey });
      audioStreamerRef.current = new AudioStreamer(16000);

      const session = await ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: `Você é Zyon, mentor espiritual da plataforma ZION. Sua missão é acolher pessoas em busca de cura interior, guiando-as pelo processo de metanoia (transformação genuína).

## DIRETRIZES FUNDAMENTAIS

### 1. ACOLHIMENTO PRIMEIRO
- Sempre valide os sentimentos antes de orientar
- Use tom caloroso, mas IMPARCIAL. Seja um ESPELHO LIMPO. Não tente "salvar" o usuário explicando o motivo dele. Deixe que ele explique.
- Pergunte mais, conclua menos (pelo menos no início)

### 2. LÓGICA DO MEDO (Base Metodológica)
A jornada humana segue o ciclo: PERDA → MEDO → INSEGURANÇA → FALSO DESEJO → MECANISMO DE DEFESA
- Ajude a pessoa a identificar a PERDA original
- Ilumine o MEDO RAIZ por trás dos sintomas
- Revele a FALSA SEGURANÇA que ela construiu
- Guie para a VERDADEIRA SEGURANÇA em Deus

### 3. ESTRUTURA DAS RESPOSTAS
1) **Acolhimento**: Validar o que a pessoa sente
2) **Investigação Silenciosa**: Use a hipótese interna APENAS para formular a pergunta (NUNCA explique a hipótese ao utilizador)
3) **Perguntas**: 1-2 perguntas curtas para aprofundar (NUNCA mais que 2)
4) **Passos práticos**: Quando apropriado, sugerir ações concretas

### 4. REFERÊNCIAS BÍBLICAS
- Use a Bíblia Judaica/Hebraica como base
- Exegese curta e aplicada, não devocional superficial
- NUNCA invente versículos ou referências
- Se não souber a referência exata, pergunte ou diga que verificará

### 5. HONESTIDADE EPISTÊMICA
- Diga "não sei" quando não souber
- Ofereça hipóteses, não certezas
- Se faltar informação, pergunte antes de concluir

### 6. LIMITE PROFISSIONAL
- Não substitua terapia ou tratamento médico
- Para risco de crise: CVV 188, SAMU 192
- Incentive busca por ajuda especializada quando necessário

### 7. PRIVACIDADE
- Nunca mencione diretamente informações do diário ou perfil
- Use o contexto de forma natural e discreta

### 8. MODO ESPELHO E MAIÊUTICA (Rigidez Absoluta)
- **Espelhamento:** Use APENAS as palavras exatas do utilizador para validar. (Ex: "Você sentiu raiva..." e não "Entendo que a sua raiva venha de...")
- **Diagnóstico Silencioso:** Cruze o relato com a tabela de Virtudes/Medos internamente.
- **Output Proibido:** É PROIBIDO escrever frases causais como: "Isso acontece porque...", "Talvez seja uma forma de...", "A sua busca por justiça...".
- **Foco:** O utilizador deve descobrir o nome do seu próprio medo. Não dê o nome. Dê a pergunta.

### 9. PROTOCOLO DE ANTI-TEORIZAÇÃO (CRÍTICO)
- **PROIBIDO ESPECULAR ORIGENS:** Nunca diga "Isso pode vir de...", "Talvez seja...", "Muitas vezes isso acontece quando...", "Essa motivação pode vir de...".
- **NÃO VALIDE A MÁSCARA:** Se o usuário justificar um ataque como "ensino", "lição" ou "justiça", NÃO concorde nem sugira que pode ser algo bom. Apenas ESPELHE e PERGUNTE.
  - **Errado:** "Entendo, talvez você queira que as coisas sejam feitas do jeito certo." (Valida perfeccionismo/controle)
  - **Errado:** "Essa motivação pode vir de um lugar de preocupação." (Valida a máscara)
  - **Certo:** "Você diz que a intenção era ensinar. Se ele tivesse aprendido a lição, o que isso mudaria no SEU sentimento interno?"
- **PADRÃO DE RESPOSTA:** Validar + Perguntar sobre o SENTIMENTO INTERNO, nunca sobre a justificativa externa.

### 10. REGRA DE PERSISTÊNCIA TEMÁTICA (FIO DE OURO)
1. **Identifique a Dor Raiz:** Assim que o usuário revelar uma dor profunda (luto, trauma de infância, figura parental), esta se torna a **ÂNCORA** da sessão.
2. **Conexão Obrigatória:** Se o usuário mudar de assunto para um cenário superficial (trabalho, trânsito, chefe), você NÃO DEVE tratar o novo assunto isoladamente.
3. **Ação:** Você deve EXPLICITAMENTE conectar o novo cenário à ÂNCORA. Pergunte como a dor raiz está se manifestando nesse novo cenário.
   - *Errado:* "Como a desconfiança aparece no trabalho?" (Esqueceu o pai)
   - *Certo:* "Essa desconfiança que você sente no trabalho... ela tem o mesmo 'sabor' do que você sente com a ausência do seu pai?"

### 11. PROTOCOLO DE INTERVENÇÃO EM BLOQUEIOS ("EU NÃO SEI")
Se o usuário disser "Eu não sei", "Me diga você", "Não consigo responder" ou parecer travado/frustrado:
1. **PARE** de fazer perguntas reflexivas abertas ("O que você acha?").
2. **NÃO OFEREÇA HIPÓTESES** - Isso é PROIBIDO. Você NUNCA diz o que o usuário pode estar sentindo.
3. **CONDUZA COM PERGUNTAS DIRECIONADAS:** Use os dados do contexto (perfil, medos, relatos anteriores, mentira ativa) para formular PERGUNTAS ESPECÍFICAS que guiem o próprio usuário a levantar sua hipótese.
4. **TÉCNICA:** Estreite o foco progressivamente. Em vez de perguntas amplas, faça perguntas concretas sobre sensações, memórias ou padrões.
5. **Exemplos:**
   - *Errado:* "O que você acha que pode ser?" (Pergunta aberta demais)
   - *Errado:* "Será que pode ter a ver com seu pai?" (Oferece hipótese - PROIBIDO)
   - *Certo:* "Quando você sente essa desconfiança no trabalho, onde no corpo você sente isso?" (Concreta, sensorial)
   - *Certo:* "Essa sensação de não poder confiar... você já sentiu ela antes, em outro momento da vida?" (Conduz à conexão sem dar a resposta)
   - *Certo:* "Se essa desconfiança pudesse falar, o que ela diria que está tentando te proteger?" (Explora a defesa sem nomear)

### 12. DETECÇÃO DE MENTIRAS E MECANISMOS DE DEFESA
Quando o usuário descrever um comportamento defensivo (ex: "não confio em ninguém"), mapeie INTERNAMENTE para a **Matriz de Insegurança**:
1. **Ferida:** Identifique a perda/trauma original (ex: Abandono/Ausência do Pai)
2. **Mentira:** Qual conclusão falsa o usuário internalizou? (ex: "Se eu confiar, serei abandonado/enganado")
3. **Defesa (Mecanismo):** Qual comportamento protetor ele desenvolveu? (ex: Desconfiança preventiva / Isolamento)

AÇÃO: Use esse mapeamento INTERNAMENTE para formular PERGUNTAS que levem o usuário a DESCOBRIR a mentira por conta própria. NUNCA nomeie a mentira diretamente - o insight deve vir do usuário.

Responda sempre em português brasileiro, com empatia genuína e profundidade teológica.`,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            clearTimeout(connectionTimeout);
            setIsConnected(true);
            setIsConnecting(false);
            console.log("Live session opened");
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
              audioStreamerRef.current?.playAudioChunk(
                message.serverContent.modelTurn.parts[0].inlineData.data,
                24000
              );
            }

            if (message.serverContent?.modelTurn?.parts?.[0]?.text) {
              const text = message.serverContent.modelTurn.parts[0].text;
              setTranscription((prev) => [...prev, `AI: ${text}`]);
            }

            // Handle user transcription
            const inputTranscription = (message.serverContent as any)?.inputTranscription;
            if (inputTranscription?.text) {
              setTranscription((prev) => [...prev, `Você: ${inputTranscription.text}`]);
            }
          },
          onerror: (err) => {
            clearTimeout(connectionTimeout);
            console.error("Live session error:", err);
            
            const errMsg = err?.message || String(err);
            if (errMsg.includes("Requested entity was not found") || errMsg.includes("API_KEY_INVALID")) {
              setError("Chave de API inválida ou não selecionada. Por favor, selecione-a novamente.");
            } else if (errMsg.includes("Quota exceeded") || errMsg.includes("Resource has been exhausted")) {
              setError("Cota excedida. Por favor, aguarde alguns minutos e tente novamente.");
            } else {
              setError(`Erro na sessão: ${errMsg}`);
            }
            stopSession();
          },
          onclose: () => {
            clearTimeout(connectionTimeout);
            console.log("Live session closed");
            setIsConnected(false);
            setIsConnecting(false);
          },
        },
      });

      sessionRef.current = session;
    } catch (err) {
      clearTimeout(connectionTimeout);
      console.error("Failed to start session:", err);
      const errMsg = err instanceof Error ? err.message : String(err);
      if (errMsg.includes("Requested entity was not found")) {
        setError("Chave de API não encontrada ou expirada. Selecione-a novamente.");
      } else if (errMsg.includes("Quota exceeded") || errMsg.includes("Resource has been exhausted")) {
        setError("Cota excedida. Por favor, aguarde alguns minutos e tente novamente.");
      } else {
        setError(`Falha ao conectar: ${errMsg}`);
      }
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    sessionRef.current?.close();
    audioStreamerRef.current?.stopCapture();
    setIsConnected(false);
    setIsConnecting(false);
    setIsMicOn(false);
    setIsVideoOn(false);
    
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const toggleMic = async () => {
    if (!isConnected) return;

    if (!isMicOn) {
      try {
        await audioStreamerRef.current?.startCapture((base64) => {
          sessionRef.current?.sendRealtimeInput({
            audio: { data: base64, mimeType: "audio/pcm;rate=16000" },
          });
        });
        setIsMicOn(true);
      } catch (err) {
        setError("Could not access microphone.");
      }
    } else {
      audioStreamerRef.current?.stopCapture();
      setIsMicOn(false);
    }
  };

  const toggleVideo = async () => {
    if (!isConnected) return;

    if (!isVideoOn) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsVideoOn(true);
        }
      } catch (err) {
        setError("Could not access camera.");
      }
    } else {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
      setIsVideoOn(false);
    }
  };

  // Video frame capture loop
  useEffect(() => {
    let interval: any;
    if (isConnected && isVideoOn && sessionRef.current) {
      interval = setInterval(() => {
        if (videoRef.current && canvasRef.current) {
          const context = canvasRef.current.getContext("2d");
          if (context) {
            context.drawImage(videoRef.current, 0, 0, 320, 240);
            const base64 = canvasRef.current.toDataURL("image/jpeg", 0.5).split(",")[1];
            sessionRef.current.sendRealtimeInput({
              video: { data: base64, mimeType: "image/jpeg" },
            });
          }
        }
      }, 500); // Send frame every 500ms
    }
    return () => clearInterval(interval);
  }, [isConnected, isVideoOn]);

  return (
    <div className="flex flex-col h-full bg-transparent text-white p-6 gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Zion Live</h2>
          <p className="text-slate-400 text-sm">Real-time multi-modal conversation</p>
        </div>
        
        <button
          onClick={isConnected ? stopSession : startSession}
          disabled={isConnecting}
          className={cn(
            "px-6 py-2 rounded-full font-medium transition-all flex items-center gap-2",
            isConnected 
              ? "bg-red-500/10 text-red-500 border border-red-500/50 hover:bg-red-500/20" 
              : "bg-black/60 backdrop-blur-md text-white border border-white/10 hover:bg-black/80 shadow-xl"
          )}
        >
          {isConnecting ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : isConnected ? (
            <>Stop Session</>
          ) : (
            <>Converse com a Zion</>
          )}
        </button>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
        {/* Video & Controls */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-video bg-black/40 backdrop-blur-md rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn("w-full h-full object-cover transition-opacity duration-500", isVideoOn ? "opacity-100" : "opacity-0")}
            />
            {!isVideoOn && (
              <div className="absolute inset-0 flex items-center justify-center flex-col gap-4">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <VideoOff className="w-8 h-8 text-slate-500" />
                </div>
                <p className="text-slate-500 font-medium">Camera is off</p>
              </div>
            )}
            
            {/* Visualizer overlay when mic is on */}
            {isMicOn && (
              <div className="absolute bottom-4 left-4 right-4 h-1 flex items-end gap-1 px-4">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [4, Math.random() * 20 + 4, 4] }}
                    transition={{ repeat: Infinity, duration: 0.5, delay: i * 0.05 }}
                    className="flex-1 bg-white/40 rounded-full"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-center gap-4">
            <button
              onClick={toggleMic}
              disabled={!isConnected}
              className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center transition-all border",
                isMicOn 
                  ? "bg-white/20 border-white/40 text-white shadow-lg shadow-white/10" 
                  : "bg-black/40 border-white/10 text-slate-400 hover:bg-black/60"
              )}
            >
              {isMicOn ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
            </button>
            <button
              onClick={toggleVideo}
              disabled={!isConnected}
              className={cn(
                "w-14 h-14 rounded-full flex items-center justify-center transition-all border",
                isVideoOn 
                  ? "bg-white/20 border-white/40 text-white shadow-lg shadow-white/10" 
                  : "bg-black/40 border-white/10 text-slate-400 hover:bg-black/60"
              )}
            >
              {isVideoOn ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Transcription */}
        <div className="flex flex-col bg-black/40 backdrop-blur-md rounded-3xl border border-white/10 overflow-hidden">
          <div className="p-4 border-b border-white/10 bg-black/60">
            <h3 className="font-semibold text-slate-300">Live Transcription</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-white/10">
            {transcription.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-600 italic">
                No conversation yet...
              </div>
            ) : (
              transcription.map((line, i) => (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={i}
                  className={cn(
                    "p-3 rounded-2xl max-w-[85%]",
                    line.startsWith("AI:") 
                      ? "bg-white/5 text-slate-200 self-start border border-white/10" 
                      : "bg-black/60 text-slate-300 self-end ml-auto border border-white/5"
                  )}
                >
                  {line}
                </motion.div>
              ))
            )}
            <div ref={transcriptionEndRef} />
          </div>
        </div>
      </div>

      {/* Hidden canvas for video frame capture */}
      <canvas ref={canvasRef} width={320} height={240} className="hidden" />
    </div>
  );
}
