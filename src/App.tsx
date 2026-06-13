import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { 
  ChefHat, 
  Upload, 
  Video, 
  FileText, 
  Sparkles, 
  Copy, 
  Check, 
  Bookmark, 
  Camera, 
  HelpCircle, 
  RotateCcw, 
  FileDown, 
  Play, 
  AlertTriangle,
  Flame,
  Clock,
  Users,
  UtensilsCrossed,
  Layers,
  Sparkle,
  ShoppingCart
} from "lucide-react";
import { PRESET_RECIPES, PRESET_IMAGES } from "./data";
import { Recipe, CookingPreferences } from "./types";
import CookingAssistant from "./components/CookingAssistant";
import Cookbook from "./components/Cookbook";
import ShoppingList from "./components/ShoppingList";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Tabs: 'upload' (image analysis) or 'video' (links/transcript)
  const [activeTab, setActiveTab] = useState<"upload" | "video">("upload");
  
  // States for user input
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [videoLink, setVideoLink] = useState("");
  const [transcription, setTranscription] = useState("");
  
  // Custom cooking modifier preferences
  const [preferences, setPreferences] = useState<CookingPreferences>({
    vegetarian: false,
    glutenFree: false,
    easyMode: false,
  });

  // UI state management
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activeRecipe, setActiveRecipe] = useState<Recipe | null>(PRESET_RECIPES[0]);
  const [activeAssistant, setActiveAssistant] = useState<boolean>(false);
  
  // Persistence state
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
  const [copied, setCopied] = useState(false);
  const [showShoppingList, setShowShoppingList] = useState(false);

  // File input & camera capture ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  const camInputRef = useRef<HTMLInputElement>(null);

  // Load saved cookbook recipes from storage
  useEffect(() => {
    try {
      const persisted = localStorage.getItem("chef_visionario_cookbook");
      if (persisted) {
        setSavedRecipes(JSON.parse(persisted));
      } else {
        // Hydrate with preset so the cookbook is not bare empty
        localStorage.setItem("chef_visionario_cookbook", JSON.stringify(PRESET_RECIPES));
        setSavedRecipes(PRESET_RECIPES);
      }
    } catch (e) {
      console.error("Local storage access failed or blocked:", e);
    }
  }, []);

  // Save current cookbook to storage
  const saveToLocalCookbook = (updated: Recipe[]) => {
    setSavedRecipes(updated);
    try {
      localStorage.setItem("chef_visionario_cookbook", JSON.stringify(updated));
    } catch (e) {
      console.error("Local storage save failed:", e);
    }
  };

  // Base64 converter utility helper
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Por favor, selecione apenas arquivos de imagem válidos (PNG, JPEG, WebP).");
      return;
    }

    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
      setError(null);
    };
    reader.onerror = () => {
      setError("Erro ao ler o arquivo de imagem selecionado.");
    };
    reader.readAsDataURL(file);
  };

  // Trigger file dialog
  const triggerFolderUpload = () => {
    fileInputRef.current?.click();
  };

  const triggerCameraInput = () => {
    camInputRef.current?.click();
  };

  // Drag and Drop implementation
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Arraste somente imagens válidas de pratos práticos.");
      return;
    }

    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(reader.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  // Preset quick trial selection
  const handleSelectPreset = (preset: typeof PRESET_IMAGES[0]) => {
    setError(null);
    if (!preset.isPromptOnly && preset.presetId) {
      const matched = PRESET_RECIPES.find(r => r.id === preset.presetId);
      if (matched) {
        setActiveRecipe(matched);
        setImageSrc(preset.url);
        setVideoLink("");
        setTranscription("");
        return;
      }
    }

    // Otherwise load prompt example
    if (preset.isPromptOnly && preset.inputPrompt) {
      setImageSrc(preset.url);
      setTranscription(preset.inputPrompt);
      setVideoLink("");
      setActiveTab("video");
    }
  };

  // Copy recipe to clipboard
  const handleCopyToClipboard = () => {
    if (!activeRecipe) return;
    navigator.clipboard.writeText(activeRecipe.recipeMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Save recipe to Cookbook
  const handleSaveToCookbook = () => {
    if (!activeRecipe) return;
    // Check if already in Cookbook to prevent duplicate records
    const isDuplicate = savedRecipes.some((r) => r.id === activeRecipe.id || r.name === activeRecipe.name);
    if (isDuplicate) return;

    const recipeToSave: Recipe = {
      ...activeRecipe,
      id: `saved-${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    const updated = [recipeToSave, ...savedRecipes];
    saveToLocalCookbook(updated);
  };

  const handleDeleteSavedRecipe = (id: string) => {
    const updated = savedRecipes.filter((r) => r.id !== id);
    saveToLocalCookbook(updated);
    if (activeRecipe && activeRecipe.id === id) {
      setActiveRecipe(null);
    }
  };

  // Call server APIs
  const generateRecipeFromPhoto = async () => {
    if (!imageSrc || !mimeType) {
      setError("Por favor, tire uma foto ou selecione uma imagem de receita culinária.");
      return;
    }

    setLoading(true);
    setError(null);
    setLoadingStep("O Chef está analisando o empratamento, texturas e cores...");

    setTimeout(() => {
      setLoadingStep("Identificando os ingredientes visíveis e condimentos...");
    }, 2500);

    setTimeout(() => {
      setLoadingStep("Calculando as etapas do preparo e tempo ideal...");
    }, 5000);

    try {
      // Strips mime type prefix from base64 string
      const base64Data = imageSrc.split(",")[1];

      const res = await fetch("/api/analyze-dish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: base64Data,
          mimeType: mimeType,
          preferences: preferences
        }),
      });

      if (!res.ok) {
        const errPayload = await res.json();
        throw new Error(errPayload.error || "Ocorreu uma falha na análise.");
      }

      const parsed: Recipe = await res.json();
      // Tag it
      parsed.id = `gen-${Date.now()}`;
      parsed.createdAt = new Date().toISOString();
      parsed.sourceType = "image";
      parsed.preferencesApplied = { ...preferences };

      setActiveRecipe(parsed);
    } catch (e: any) {
      console.error(e);
      setError(`Erro do Chef: ${e.message || "Não foi possível conectar ao servidor culinário."}`);
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  const generateRecipeFromVideo = async () => {
    if (!videoLink && !transcription) {
      setError("Por favor, coloque a URL do vídeo de culinária (TikTok, YouTube, Reels) ou digite a transcrição.");
      return;
    }

    setLoading(true);
    setError(null);
    setLoadingStep("O Chef está decodificando as instruções e tempos descritos...");

    try {
      const res = await fetch("/api/analyze-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          videoLink: videoLink,
          transcription: transcription,
          preferences: preferences
        }),
      });

      if (!res.ok) {
        const errPayload = await res.json();
        throw new Error(errPayload.error || "Erro durante o processamento do vídeo.");
      }

      const parsed: Recipe = await res.json();
      parsed.id = `gen-${Date.now()}`;
      parsed.createdAt = new Date().toISOString();
      parsed.sourceType = "video";
      parsed.preferencesApplied = { ...preferences };

      setActiveRecipe(parsed);
    } catch (e: any) {
      console.error(e);
      setError(`Erro do Chef: ${e.message || "Não foi possível processar as instruções do vídeo."}`);
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  // Reset current workspace input
  const handleClearWorkspace = () => {
    setImageSrc(null);
    setMimeType(null);
    setVideoLink("");
    setTranscription("");
    setError(null);
  };

  // Toggle active modifier preference
  const togglePreference = (key: keyof CookingPreferences) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-800 font-sans flex flex-col justify-between">
      {/* Visual Header Banner */}
      <header className="bg-white border-b border-stone-200/80 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 md:py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 sm:p-2.5 bg-amber-500 rounded-xl text-stone-950 flex items-center justify-center shadow-md shadow-amber-500/10">
              <ChefHat className="w-5 h-5 sm:w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base sm:text-lg font-serif font-bold text-stone-900 tracking-tight leading-none">
                  Chef Visionário
                </h1>
                <span className="hidden xs:inline-flex px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] uppercase font-bold tracking-wider">
                  Especialista
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-stone-500 mt-0.5">
                Extração inteligente de receitas por fotos e vídeos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-stone-400 bg-stone-100 px-2 py-1 rounded">
              Status: Ativo
            </span>
          </div>
        </div>
      </header>

      {/* Main Interactive Hub Layout */}
      <main className="max-w-7xl w-full mx-auto px-4 py-6 sm:px-6 md:py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Interactive workspace: Inputs and Custom Modifiers (takes 7 cols) */}
        <section className="lg:col-span-7 space-y-6">
          
          {/* Preset quick slider showcase */}
          <div className="bg-white border border-stone-200/60 rounded-2xl p-4 sm:p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Sparkle className="w-4 h-4 text-amber-500" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Toque para experimentar pratos de teste rápidos
              </h3>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {PRESET_IMAGES.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectPreset(preset)}
                  className="group outline-none text-left rounded-xl border border-stone-100 hover:border-amber-500/50 overflow-hidden bg-stone-50/50 hover:bg-amber-50/20 active:scale-95 transition-all shadow-sm flex flex-col justify-between"
                >
                  <div className="h-20 w-full overflow-hidden relative">
                    <img
                      src={preset.url}
                      alt={preset.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-550"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/40 via-transparent to-transparent" />
                  </div>
                  <div className="p-2 flex-grow flex flex-col justify-between">
                    <h4 className="text-[11px] font-bold text-stone-800 leading-snug line-clamp-1 group-hover:text-amber-900 transition-colors">
                      {preset.name}
                    </h4>
                    <p className="text-[9px] text-stone-400 font-light truncate mt-0.5">
                      {preset.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Config modifiers & parameters box */}
          <div className="bg-stone-900 text-stone-100 rounded-2xl p-5 shadow-xl border border-stone-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl -z-10" />
            <div className="flex items-center justify-between border-b border-stone-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-500 animate-pulse" />
                <h3 className="font-serif font-bold text-base text-stone-100">Como você quer sua Receita?</h3>
              </div>
              <span className="text-[10px] font-mono text-stone-400 tracking-wider uppercase">Filtros Inteligentes</span>
            </div>

            <p className="text-xs text-stone-400 mb-4 leading-relaxed">
              O Chef adaptará automaticamente o modo de preparo e substituirá ingredientes com base nas suas preferências ativas abaixo:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => togglePreference("vegetarian")}
                className={`py-3 px-4 rounded-xl border text-sm font-semibold tracking-wide flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  preferences.vegetarian
                    ? "bg-emerald-950/50 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/5"
                    : "bg-stone-950/40 border-stone-800 text-stone-400 hover:border-stone-700 hover:text-stone-300"
                }`}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>Vegetariana</span>
                <span className="text-[9px] font-normal leading-none opacity-85">Sem carne na receita</span>
              </button>

              <button
                onClick={() => togglePreference("glutenFree")}
                className={`py-3 px-4 rounded-xl border text-sm font-semibold tracking-wide flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  preferences.glutenFree
                    ? "bg-amber-950/50 border-amber-500 text-amber-400 shadow-md shadow-amber-500/5"
                    : "bg-stone-950/40 border-stone-800 text-stone-400 hover:border-stone-700 hover:text-stone-300"
                }`}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>Sem Glúten</span>
                <span className="text-[9px] font-normal leading-none opacity-85">Intolerância / Celíaco</span>
              </button>

              <button
                onClick={() => togglePreference("easyMode")}
                className={`py-3 px-4 rounded-xl border text-sm font-semibold tracking-wide flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  preferences.easyMode
                    ? "bg-rose-950/50 border-rose-500 text-rose-400 shadow-md shadow-rose-500/5"
                    : "bg-stone-950/40 border-stone-800 text-stone-400 hover:border-stone-700 hover:text-stone-300"
                }`}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span>Modo Fácil</span>
                <span className="text-[9px] font-normal leading-none opacity-85">Rápido e simplificado</span>
              </button>
            </div>
          </div>

          {/* Dynamic Analysis workspace frame */}
          <div className="bg-white border border-stone-200/80 rounded-2xl shadow-sm overflow-hidden">
            {/* Tab switchers */}
            <div className="flex border-b border-stone-100 bg-stone-50/50">
              <button
                onClick={() => setActiveTab("upload")}
                className={`flex-1 flex items-center justify-center gap-2 py-3 md:py-3.5 text-sm font-semibold transition-all ${
                  activeTab === "upload"
                    ? "bg-white text-amber-800 border-b-2 border-amber-500 shadow-sm [margin-bottom:-1px]"
                    : "text-stone-500 hover:text-stone-900 hover:bg-stone-50"
                }`}
              >
                <Upload className="w-4 h-4 text-amber-500" />
                Analisar Foto de Prato
              </button>

              <button
                onClick={() => setActiveTab("video")}
                className={`flex-1 flex items-center justify-center gap-2 py-3 md:py-3.5 text-sm font-semibold transition-all ${
                  activeTab === "video"
                    ? "bg-white text-amber-800 border-b-2 border-amber-500 shadow-sm [margin-bottom:-1px]"
                    : "text-stone-500 hover:text-stone-900 hover:bg-stone-50"
                }`}
              >
                <Video className="w-4 h-4 text-amber-500" />
                Vídeo ou Transcrição
              </button>
            </div>

            {/* Tab contents */}
            <div className="p-5 sm:p-6">
              {activeTab === "upload" ? (
                // IMAGE ANALYSYS INPUT UI
                <div className="space-y-4">
                  <div className="text-center sm:text-left mb-2">
                    <h4 className="font-serif font-bold text-stone-900 text-base">Arraste a foto do seu prato pronto</h4>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Também serve para fotos de pratos de restaurantes ou ingredientes dispostos na bancada de trabalho.
                    </p>
                  </div>

                  {/* Drag drop zone area */}
                  <div
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className="border-2 border-dashed border-stone-200/90 rounded-2xl p-6 bg-stone-50/50 hover:bg-stone-50 hover:border-amber-500/50 transition-all flex flex-col items-center justify-center text-center group min-h-[190px] relative overflow-hidden"
                  >
                    {imageSrc ? (
                      // Preview panel
                      <div className="relative w-full max-h-[260px] overflow-hidden rounded-xl bg-stone-100 flex items-center justify-center border border-stone-200">
                        <img
                          src={imageSrc}
                          alt="Uploaded Plate"
                          referrerPolicy="no-referrer"
                          className="max-h-[250px] object-contain rounded-lg"
                        />
                        <button
                          onClick={() => {
                            setImageSrc(null);
                            setMimeType(null);
                          }}
                          className="absolute top-2.5 right-2.5 p-1.5 bg-stone-900/80 hover:bg-stone-900 text-white rounded-full transition-colors flex items-center justify-center"
                          title="Remover imagem"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      // Empty state prompt
                      <div className="space-y-4 py-3">
                        <div className="p-3.5 bg-amber-100/60 text-amber-800 rounded-full w-12 h-12 mx-auto flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                          <Camera className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-stone-800">Arraste a foto ou selecione na pasta</p>
                          <p className="text-xs text-stone-400 mt-1">Formato PNG, JPG ou WebP de até 15MB</p>
                        </div>
                        <div className="flex items-center justify-center gap-2 flex-wrap">
                          <button
                            onClick={triggerFolderUpload}
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-lg text-xs leading-none transition-all cursor-pointer shadow-sm"
                          >
                            Escolher Arquivo
                          </button>
                          <button
                            onClick={triggerCameraInput}
                            className="px-4 py-2 border border-stone-300 hover:border-stone-400 hover:bg-stone-100 text-stone-700 font-semibold rounded-lg text-xs leading-none transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            Tirar Foto
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Hidden Native system inputs */}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <input
                      type="file"
                      ref={camInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    {imageSrc && (
                      <button
                        onClick={generateRecipeFromPhoto}
                        disabled={loading}
                        className="w-full sm:w-auto px-6 py-3 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 disabled:opacity-55 text-stone-950 font-bold rounded-xl transition-all shadow-md shadow-amber-500/10 hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-stone-950 select-none animate-pulse" />
                        Montar Receita com IA
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                // VIDEO SOURCE / TRANSCRIPT INPUT UI
                <div className="space-y-4">
                  <div className="mb-2">
                    <h4 className="font-serif font-bold text-stone-900 text-base">Cole conteúdo de Vídeos ou Receitas Escritas</h4>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Você pode colar o link do Instagram, TikTok ou YouTube, ou a transcrição de um vídeo culinário.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                        Link do Vídeo (Opcional)
                      </label>
                      <input
                        type="url"
                        placeholder="Ex: https://www.tiktok.com/@chef/video/12345"
                        value={videoLink}
                        onChange={(e) => setVideoLink(e.target.value)}
                        className="w-full px-4 py-2.5 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500 rounded-xl text-sm placeholder-stone-400 bg-stone-50/50 text-stone-800"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5">
                        Transcrição, Descrição ou Esboço de ingredientes
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Ex: No vídeo, ele começa dourando 3 dentes de alho com bastante azeite, joga tomates cereja inteiros e deixa murchar. Depois joga manjericão e massa cozida..."
                        value={transcription}
                        onChange={(e) => setTranscription(e.target.value)}
                        className="w-full px-4 py-3 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500 rounded-xl text-sm placeholder-stone-400 bg-stone-50/50 text-stone-800 resize-none font-sans"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <button
                      onClick={handleClearWorkspace}
                      className="px-4 py-2 border border-stone-200 hover:bg-stone-50 text-stone-500 hover:text-stone-800 rounded-xl text-xs font-bold transition-all"
                    >
                      Limpar Filtros
                    </button>
                    <button
                      onClick={generateRecipeFromVideo}
                      disabled={loading || (!videoLink && !transcription)}
                      className="px-6 py-3 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 disabled:opacity-55 text-stone-950 font-bold rounded-xl transition-all shadow-md shadow-amber-500/10 hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-stone-950 animate-pulse" />
                      Extrair Receita com IA
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Loading modal & Reassuring Messages panel */}
          {loading && (
            <div className="bg-white border-2 border-amber-500/40 rounded-2xl p-6 text-center space-y-4 shadow-xl">
              <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <div>
                <h4 className="font-serif font-black text-stone-900 text-lg">O Chef está preparando sua receita...</h4>
                <p className="text-xs text-stone-500 font-mono mt-1.5 animate-pulse text-amber-800">
                  {loadingStep}
                </p>
              </div>
              <p className="text-[11px] text-stone-400 italic max-w-sm mx-auto">
                "Cozinhar requer paciência, mas prometemos que o resultado visual e gastronômico será espetacular!"
              </p>
            </div>
          )}

          {/* Fatal user warning alert */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-sm">Ops! Algo deu errado</h5>
                <p className="text-xs mt-0.5 text-rose-600 leading-relaxed font-medium">{error}</p>
              </div>
            </div>
          )}

          {/* Persistent cookbook section below */}
          <Cookbook
            savedRecipes={savedRecipes}
            onSelectRecipe={(r) => {
              setActiveRecipe(r);
              // Focus scroll on viewport
              window.scrollTo({ top: 300, behavior: "smooth" });
            }}
            onDeleteRecipe={handleDeleteSavedRecipe}
          />
        </section>

        {/* Right workspace: Selected Recipe Complete visual layout (takes 5 cols) */}
        <section className="lg:col-span-5 sticky top-[80px]">
          {activeRecipe ? (
            <div className="bg-white border border-stone-200/90 rounded-2xl shadow-xl overflow-hidden relative">
              {/* Saffron background header */}
              <div className="bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-5 text-stone-950 relative">
                <div className="absolute right-4 top-4 opacity-15">
                  <ChefHat className="w-20 h-20 rotate-12" />
                </div>
                
                <span className="bg-stone-950/20 text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full text-stone-950 font-mono inline-block">
                  {activeRecipe.sourceType === "image" ? "Identificado por Imagem" : "Extraído por Conteúdo"}
                </span>
                
                <h2 className="text-xl md:text-2xl font-serif font-black tracking-tight mt-2.5 leading-tight text-stone-950">
                  {activeRecipe.name}
                </h2>

                {/* Sub details badge list metadata info */}
                <div className="flex flex-wrap items-center gap-3 mt-4 text-xs font-semibold">
                  <div className="px-3 py-1.5 bg-stone-950/10 backdrop-blur-sm rounded-lg flex items-center gap-1.5 text-stone-950">
                    <Clock className="w-4 h-4 text-stone-950" />
                    <span>{activeRecipe.time}</span>
                  </div>
                  <div className="px-3 py-1.5 bg-stone-950/10 backdrop-blur-sm rounded-lg flex items-center gap-1.5 text-stone-950">
                    <Users className="w-4 h-4 text-stone-950" />
                    <span>{activeRecipe.portions}</span>
                  </div>
                  <div className="px-3 py-1.5 bg-stone-950/10 backdrop-blur-sm rounded-lg flex items-center gap-1.5 text-stone-950">
                    <UtensilsCrossed className="w-4 h-4 text-stone-950" />
                    <span>{activeRecipe.difficulty}</span>
                  </div>
                </div>
              </div>

              {/* Action Toolbar buttons panel */}
              <div className="flex items-center justify-between border-b border-stone-150 px-6 py-3 bg-stone-50">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={handleCopyToClipboard}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-stone-600 hover:text-stone-900 hover:bg-stone-150 rounded-lg transition-colors cursor-pointer"
                    title="Copiar markdown da receita em formato completo"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600 animate-scale" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Copiado!" : "Copiar"}
                  </button>

                  <button
                    onClick={handleSaveToCookbook}
                    disabled={savedRecipes.some((rec) => rec.name === activeRecipe.name)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold disabled:opacity-40 text-stone-600 hover:text-stone-900 hover:bg-stone-150 rounded-lg transition-all cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4" />
                    {savedRecipes.some((rec) => rec.name === activeRecipe.name) ? "Guardada na Pastinha" : "Salvar na Pastinha"}
                  </button>

                  <button
                    onClick={() => setShowShoppingList(!showShoppingList)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      showShoppingList
                        ? "bg-amber-100 text-amber-900 border border-amber-300"
                        : "text-stone-600 hover:text-stone-900 hover:bg-stone-150"
                    }`}
                    title="Montar lista de compras organizada por seções de supermercado"
                  >
                    <ShoppingCart className="w-4 h-4 text-amber-600" />
                    {showShoppingList ? "Ocultar Compras" : "Montar Lista de Compras"}
                  </button>
                </div>

                <div className="text-[10px] font-mono font-bold text-stone-400">
                  Visualizando receita
                </div>
              </div>

              {/* Dynamic Tabs structure inside Recipe Details */}
              <div className="p-6 space-y-6 max-h-[500px] overflow-y-auto custom-scrollbar">
                
                {/* Immersive Kitchen Digital Trigger Section */}
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-center text-stone-800 space-y-3">
                  <div className="flex items-center justify-center gap-2 text-amber-900 font-serif font-extrabold text-base">
                    <Flame className="w-5 h-5 text-amber-600 animate-bounce" />
                    <span>Iniciar Preparo Assistido!</span>
                  </div>
                  <p className="text-xs text-stone-600 max-w-sm mx-auto leading-relaxed">
                    Entre no **Modo Cozinha Digital** para acompanhar o passo a passo com fotos gigantes, cronômetro automático sonoro e interface sem distrações!
                  </p>
                  <button
                    onClick={() => setActiveAssistant(true)}
                    className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-sm transition-all shadow-md shadow-amber-500/10 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-stone-950" />
                    Abrir Modo Assistente
                  </button>
                </div>

                {/* Sub Allergens Warning Warning Panel */}
                <div className="p-4 bg-amber-50/50 border border-amber-200/60 rounded-xl flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-black text-amber-900 uppercase tracking-wider">Alergênicos Presentes</h4>
                    <span className="text-xs text-stone-600 font-medium">
                      {activeRecipe.allergens.length > 0 ? activeRecipe.allergens.join(", ") : "Nenhum identificado"}
                    </span>
                  </div>
                </div>

                {/* Intelligent Separated Shopping List display */}
                <AnimatePresence>
                  {showShoppingList && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <ShoppingList recipe={activeRecipe} />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Markdown view content strictly rendered */}
                <div className="prose prose-stone prose-sm max-w-none text-stone-700 space-y-4">
                  <h3 className="font-serif font-bold text-stone-950 text-base border-b border-stone-100 pb-2">Layout de Receita Oficial</h3>
                  
                  {/* Clean styled display matching format requirement */}
                  <div className="markdown-body text-sm leading-relaxed text-stone-700 bg-stone-50/50 border border-stone-150 p-4 rounded-xl">
                    <ReactMarkdown>{activeRecipe.recipeMarkdown}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // EMPTY PLACEHOLDER DEFAULT STATE
            <div className="border border-stone-200 rounded-3xl p-8 text-center bg-stone-50/60 flex flex-col items-center justify-center min-h-[400px]">
              <ChefHat className="w-16 h-16 text-stone-300 stroke-1 mb-4" />
              <h3 className="font-serif font-bold text-stone-800 text-lg">Nenhuma Receita Selecionada</h3>
              <p className="text-xs text-stone-500 max-w-xs mt-2 leading-relaxed">
                Insira ou selecione um prato de exemplo ao lado para gerar sua receita visual instantânea utilizando Inteligência Artificial.
              </p>
            </div>
          )}
        </section>
      </main>

      {/* Persistent Immersive Interactive Cooking Assistant Overlay */}
      {activeAssistant && activeRecipe && (
        <CookingAssistant
          recipe={activeRecipe}
          onClose={() => setActiveAssistant(false)}
        />
      )}

      {/* Micro-Branding footer */}
      <footer className="bg-white border-t border-stone-200/75 py-5 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
          <p className="text-xs text-stone-400 font-mono">
            © 2026 Chef Visionário. Todos os direitos reservados.
          </p>
          <p className="text-[10px] text-stone-400">
            Inteligência Gastronômica desenvolvida com o modelo robusto <span className="font-bold">gemini-3.5-flash</span>.
          </p>
        </div>
      </footer>
    </div>
  );
}
