import React, { useState } from "react";
import { GoogleGenAI } from "@google/genai";
import { Image, Download, Sparkles, Loader2, Maximize2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { getActiveApiKey } from "../lib/api-key";

type ImageSize = "1K" | "2K" | "4K";

export default function ImageGen() {
  const [prompt, setPrompt] = useState("");
  const [size, setSize] = useState<ImageSize>("1K");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateImage = async () => {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setError(null);

    try {
      const apiKey = getActiveApiKey();
      
      if (!apiKey) {
        if (window.aistudio) {
          await window.aistudio.openSelectKey();
        } else {
          setError("API Key não encontrada. Por favor, configure-a na barra lateral.");
        }
        setIsGenerating(false);
        return;
      }

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-image-preview",
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
            imageSize: size,
          },
        },
      });

      let imageUrl = null;
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (imageUrl) {
        setGeneratedImage(imageUrl);
      } else {
        throw new Error("No image was generated in the response.");
      }
    } catch (err) {
      console.error("Image generation error:", err);
      setError("Failed to generate image. Please check your API key and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement("a");
    link.href = generatedImage;
    link.download = `gemini-gen-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="flex flex-col h-full bg-transparent text-white p-6 gap-6 overflow-y-auto">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Image className="w-6 h-6 text-slate-400" />
          Zion Studio
        </h2>
        <p className="text-slate-400 text-sm">Generate high-quality AI images with Zion</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-6">
          <div className="space-y-4">
            <label className="text-sm font-medium text-slate-300">Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic city with neon lights and flying cars..."
              className="w-full h-40 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all resize-none"
            />
          </div>

          <div className="space-y-4">
            <label className="text-sm font-medium text-slate-300">Image Size</label>
            <div className="grid grid-cols-3 gap-2">
              {(["1K", "2K", "4K"] as ImageSize[]).map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={cn(
                    "py-2 rounded-xl border transition-all font-medium",
                    size === s 
                      ? "bg-white/20 border-white/40 text-white shadow-lg shadow-white/10" 
                      : "bg-black/40 border-white/10 text-slate-400 hover:bg-black/60"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={generateImage}
            disabled={!prompt.trim() || isGenerating}
            className="w-full py-4 rounded-2xl bg-white/10 border border-white/10 hover:bg-white/20 font-bold transition-all flex items-center justify-center gap-2 shadow-xl shadow-white/5 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-white" />
                Generate Image
              </>
            )}
          </button>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="text-xs font-medium">{error}</p>
            </div>
          )}
        </div>

        {/* Preview */}
        <div className="lg:col-span-2">
          <div className="aspect-square bg-black/40 backdrop-blur-md rounded-3xl border border-white/10 overflow-hidden relative group shadow-2xl">
            <AnimatePresence mode="wait">
              {generatedImage ? (
                <motion.div
                  key="image"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full"
                >
                  <img
                    src={generatedImage}
                    alt="Generated"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <button
                      onClick={downloadImage}
                      className="p-4 rounded-full bg-white text-black hover:bg-slate-200 transition-colors"
                    >
                      <Download className="w-6 h-6" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex flex-col items-center justify-center gap-4 text-slate-600"
                >
                  {isGenerating ? (
                    <div className="flex flex-col items-center gap-6">
                      <div className="relative">
                        <div className="w-24 h-24 rounded-full border-4 border-white/10 border-t-white/40 animate-spin" />
                        <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-white/40 animate-pulse" />
                      </div>
                      <p className="text-slate-400 font-medium animate-pulse">Creating your masterpiece...</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center">
                        <Image className="w-10 h-10" />
                      </div>
                      <p className="font-medium">Your generated image will appear here</p>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
