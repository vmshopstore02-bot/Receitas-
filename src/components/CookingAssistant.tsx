import React, { useState, useEffect, useRef } from "react";
import { Recipe, RecipeStep } from "../types";
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight, CheckCircle2, Clock, Volume2, Sparkles, Footprints, Flame } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CookingAssistantProps {
  recipe: Recipe;
  onClose: () => void;
}

export default function CookingAssistant({ recipe, onClose }: CookingAssistantProps) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [ingredientStatus, setIngredientStatus] = useState<Record<string, boolean>>({});

  const activeStep: RecipeStep | undefined = recipe.steps[activeStepIdx];
  const audioContextRef = useRef<AudioContext | null>(null);

  // Initialize or reset timer when active step changes
  useEffect(() => {
    if (activeStep && activeStep.approxTimeMinutes && activeStep.approxTimeMinutes > 0) {
      setTimeLeft(activeStep.approxTimeMinutes * 60);
    } else {
      setTimeLeft(null);
    }
    setTimerRunning(false);
  }, [activeStepIdx, activeStep]);

  // Timer interval countdown Logic
  useEffect(() => {
    let interval: any = null;
    if (timerRunning && timeLeft !== null && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev !== null && prev <= 1) {
            setTimerRunning(false);
            playCompletionSound();
            return 0;
          }
          return prev !== null ? prev - 1 : null;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, timeLeft]);

  // Gentle synthesizer frequency trigger when time is up using web audio
  const playCompletionSound = () => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      // Simple sweet digital notification sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = "sine";
      osc.frequency.setValueAtTime(660, ctx.currentTime); // Mi
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // Lá
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);

      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.error("Audio trigger failed or blocked by autoplay permissions:", e);
    }
  };

  // Helper formatting for seconds to MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const currentDuration = activeStep?.approxTimeMinutes ? activeStep.approxTimeMinutes * 60 : 0;
  const progressRatio = timeLeft !== null && currentDuration > 0 ? (timeLeft / currentDuration) : 1;

  const handleNext = () => {
    if (activeStepIdx < recipe.steps.length - 1) {
      setActiveStepIdx((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (activeStepIdx > 0) {
      setActiveStepIdx((prev) => prev - 1);
    }
  };

  const toggleStepCompleted = (stepNum: number) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [stepNum]: !prev[stepNum],
    }));
  };

  const toggleIngredient = (ing: string) => {
    setIngredientStatus((prev) => ({
      ...prev,
      [ing]: !prev[ing],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900 bg-opacity-95 text-stone-100 backdrop-blur-md flex flex-col justify-between">
      {/* Immersive Header */}
      <header className="px-6 py-4 border-b border-stone-800 bg-stone-950 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500 rounded-lg text-stone-950">
            <Flame className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-amber-500 font-semibold">Modo Cozinha Digital</span>
            <h1 className="text-lg md:text-xl font-serif text-stone-100 font-bold max-w-md truncate">{recipe.name}</h1>
          </div>
        </div>
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm bg-stone-800 hover:bg-stone-700 active:bg-stone-600 rounded-full text-stone-300 font-medium transition-colors"
        >
          Sair do Assistente
        </button>
      </header>

      {/* Main Multi-Column Interface */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch overflow-hidden">
        
        {/* Left Side: Cooking Step Card (takes 8 cols) */}
        <div className="lg:col-span-8 flex flex-col justify-between bg-stone-950 border border-stone-800 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
          {/* Accent decoration */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-600" />
          
          {/* Step Meta info */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-mono uppercase text-stone-400 tracking-wider">
              Etapa <span className="text-amber-500 font-bold">{activeStepIdx + 1}</span> de {recipe.steps.length}
            </h3>
            <button
              onClick={() => activeStep && toggleStepCompleted(activeStep.stepNumber)}
              className={`flex items-center gap-2 text-xs font-medium px-4 py-1.5 rounded-full border transition-all ${
                activeStep && completedSteps[activeStep.stepNumber]
                  ? "bg-emerald-950/40 border-emerald-500 text-emerald-400"
                  : "bg-transparent border-stone-700 text-stone-400 hover:border-stone-500"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {activeStep && completedSteps[activeStep.stepNumber] ? "Concluído" : "Marcar como Feito"}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeStep ? (
              <motion.div
                key={activeStepIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 flex flex-col justify-center my-6"
              >
                <h2 className="text-2xl md:text-3xl font-serif font-black text-stone-100 tracking-tight leading-snug mb-4">
                  {activeStep.title}
                </h2>
                <p className="text-lg md:text-xl text-stone-300 leading-relaxed font-light">
                  {activeStep.text}
                </p>
              </motion.div>
            ) : (
              <div className="text-center py-12 text-stone-500">Etapa não encontrada.</div>
            )}
          </AnimatePresence>

          {/* Assistant Timer widget for steps that have timer limits */}
          {timeLeft !== null && activeStep && (
            <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 mt-auto">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 flex items-center justify-center">
                  {/* SVG Countdown dynamic circular loader */}
                  <svg className="absolute inset-0 w-full h-full -rotate-90">
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      className="stroke-stone-800 fill-none"
                      strokeWidth="3.5"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      className="stroke-amber-500 fill-none transition-all duration-1000"
                      strokeWidth="3.5"
                      strokeDasharray="125.6"
                      strokeDashoffset={125.6 * (1 - progressRatio)}
                    />
                  </svg>
                  <Clock className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <span className="text-stone-400 text-xs font-mono block">CRONÔMETRO RECOMENDADO</span>
                  <span className="text-xl font-mono text-stone-100 tracking-wider">
                    {formatTime(timeLeft)}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTimerRunning(!timerRunning)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold tracking-wide transition-all ${
                    timerRunning
                      ? "bg-amber-600 hover:bg-amber-700 text-stone-950"
                      : "bg-amber-500 hover:bg-amber-400 text-stone-950"
                  }`}
                >
                  {timerRunning ? <Pause className="w-4 h-4 fill-stone-950" /> : <Play className="w-4 h-4 fill-stone-950" />}
                  {timerRunning ? "Pausar" : "Iniciar"}
                </button>
                <button
                  onClick={() => {
                    setTimerRunning(false);
                    if (activeStep.approxTimeMinutes) {
                      setTimeLeft(activeStep.approxTimeMinutes * 60);
                    }
                  }}
                  title="Reiniciar cronômetro"
                  className="p-2 border border-stone-700 hover:border-stone-500 hover:bg-stone-800 rounded-lg text-stone-400 hover:text-stone-100 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Quick status bar when no timer */}
          {timeLeft === null && (
            <div className="mt-auto py-3 px-4 bg-stone-900/50 rounded-xl border border-stone-800/40 text-xs text-stone-400 flex items-center gap-2">
              <Footprints className="w-4 h-4 text-emerald-500" />
              <span>Siga no seu próprio ritmo! Sem tempo de cozimento específico exigido.</span>
            </div>
          )}
        </div>

        {/* Right Side: Quick Ingredients checklist on focus (takes 4 cols) */}
        <div className="lg:col-span-4 bg-stone-950 border border-stone-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-stone-800 pb-3">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h4 className="font-serif text-stone-100 font-bold">Despensa Rápida</h4>
            </div>
            <p className="text-xs text-stone-400 mb-4 leading-relaxed">
              Marque os ingredientes que você já mediu ou colocou na bancada (Mise-en-place):
            </p>

            <div className="space-y-2.5 max-h-[280px] lg:max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
              {recipe.ingredients.map((ing, i) => (
                <label
                  key={i}
                  className={`flex items-start gap-2.5 p-2 rounded-lg cursor-pointer transition-all ${
                    ingredientStatus[ing]
                      ? "bg-stone-900/60 line-through text-stone-500"
                      : "bg-stone-900 hover:bg-stone-800 text-stone-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={!!ingredientStatus[ing]}
                    onChange={() => toggleIngredient(ing)}
                    className="mt-1 h-3.5 w-3.5 rounded border-stone-750 text-amber-500 focus:ring-0 focus:ring-offset-0 bg-stone-850"
                  />
                  <span className="text-sm select-none leading-snug">{ing}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-6 p-3.5 bg-stone-900 rounded-xl text-xs text-stone-400 leading-relaxed">
            <h5 className="font-semibold text-stone-300 mb-1 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-amber-500" /> Dica de Assistente
            </h5>
            Um aviso sonoro suave será emitido automaticamente pela aplicação sempre que o cronômetro completar a contagem regressiva!
          </div>
        </div>
      </main>

      {/* Immersive Navigation Footer */}
      <footer className="px-6 py-4 border-t border-stone-800 bg-stone-950 flex justify-between gap-4">
        <button
          onClick={handlePrevious}
          disabled={activeStepIdx === 0}
          className="flex items-center gap-2 px-5 py-2.5 bg-stone-900 hover:bg-stone-800 disabled:opacity-30 disabled:hover:bg-stone-900 text-stone-300 hover:text-stone-100 rounded-xl font-semibold transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
          Anterior
        </button>

        {/* Global Progress Indicators */}
        <div className="hidden sm:flex items-center gap-2">
          {recipe.steps.map((_, idx) => (
            <div
              key={idx}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === activeStepIdx
                  ? "w-8 bg-amber-500"
                  : idx < activeStepIdx
                  ? "w-3 bg-emerald-500"
                  : "w-2 bg-stone-800"
              }`}
            />
          ))}
        </div>

        {activeStepIdx < recipe.steps.length - 1 ? (
          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-xl font-bold transition-all shadow-lg shadow-amber-500/15"
          >
            Próximo Passo
            <ChevronRight className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-emerald-50 rounded-xl font-bold transition-all shadow-lg shadow-emerald-600/15"
          >
            Concluir Receita!
            <CheckCircle2 className="w-5 h-5" />
          </button>
        )}
      </footer>
    </div>
  );
}
