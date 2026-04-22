import React, { useState, useRef, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import Markdown from "react-markdown";
import { Send, User, Bot, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { getActiveApiKey } from "../lib/api-key";

interface Message {
  role: "user" | "model";
  text: string;
}

export default function ChatSession() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState<string | undefined>(getActiveApiKey());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<any>(null);

  useEffect(() => {
    // Check for key availability periodically if not found initially
    if (!apiKey) {
      const interval = setInterval(() => {
        const key = getActiveApiKey();
        if (key) {
          setApiKey(key);
          clearInterval(interval);
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [apiKey]);

  useEffect(() => {
    if (!apiKey) return;
    
    try {
      const ai = new GoogleGenAI({ apiKey });
      chatRef.current = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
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
3. **CONDUZA WITH PERGUNTAS DIRECIONADAS:** Use os dados do contexto (perfil, medos, relatos anteriores, mentira ativa) para formular PERGUNTAS ESPECÍFICAS que guiem o próprio usuário a levantar sua hipótese.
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
        },
      });
    } catch (err) {
      console.error("Failed to initialize chat:", err);
    }
  }, [apiKey]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await chatRef.current.sendMessage({ message: userMessage });
      setMessages((prev) => [...prev, { role: "model", text: response.text || "No response received." }]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [...prev, { role: "model", text: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-transparent text-white">
      <div className="p-6 border-b border-white/10 bg-white/5 backdrop-blur-xl flex items-center justify-between sticky top-0 z-10">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-slate-400" />
            Zion Chat
          </h2>
          <p className="text-slate-400 text-sm">Multi-turn intelligent assistant</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto">
            <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center border border-white/10">
              <Bot className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold">How can I help you today?</h3>
            <p className="text-slate-500">
              Ask me anything, from writing code to explaining complex topics or just having a friendly chat.
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-4 max-w-3xl mx-auto",
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
                msg.role === "user" ? "bg-white/10 border border-white/10" : "bg-black/60 border border-white/10"
              )}>
                {msg.role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              <div className={cn(
                "p-4 rounded-3xl prose prose-invert max-w-none",
                msg.role === "user" 
                  ? "bg-slate-900 border border-slate-800 rounded-tr-none" 
                  : "bg-slate-900/50 border border-slate-800 rounded-tl-none"
              )}>
                <Markdown>{msg.text}</Markdown>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <div className="flex gap-4 max-w-3xl mx-auto">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 animate-pulse">
              <Bot className="w-5 h-5 text-slate-400" />
            </div>
            <div className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-3xl rounded-tl-none flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
              <span className="text-slate-400 text-sm">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-6 bg-white/5 backdrop-blur-xl border-t border-white/10">
        <form onSubmit={handleSend} className="max-w-3xl mx-auto relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="w-full bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl py-4 pl-6 pr-14 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center hover:bg-white/20 disabled:opacity-50 disabled:hover:bg-white/10 transition-colors"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </form>
      </div>
    </div>
  );
}
