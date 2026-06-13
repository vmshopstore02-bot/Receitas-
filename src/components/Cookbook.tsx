import React, { useState } from "react";
import { Recipe } from "../types";
import { BookOpen, Search, Trash2, Calendar, FileDown, Eye, CookingPot, ChefHat } from "lucide-react";

interface CookbookProps {
  savedRecipes: Recipe[];
  onSelectRecipe: (recipe: Recipe) => void;
  onDeleteRecipe: (id: string) => void;
}

export default function Cookbook({ savedRecipes, onSelectRecipe, onDeleteRecipe }: CookbookProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRecipes = savedRecipes.filter((recipe) => {
    const nameMatch = recipe.name.toLowerCase().includes(searchQuery.toLowerCase());
    const ingredientMatch = recipe.ingredients.some((ing) =>
      ing.toLowerCase().includes(searchQuery.toLowerCase())
    );
    return nameMatch || ingredientMatch;
  });

  const downloadMarkdownFile = (recipe: Recipe) => {
    try {
      const blob = new Blob([recipe.recipeMarkdown], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${recipe.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-receita.md`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Failed to generate file download:", e);
    }
  };

  return (
    <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-6 border-b border-stone-100 pb-4">
        <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-serif text-lg font-bold text-stone-900">Meu Livro de Receitas</h2>
          <p className="text-xs text-stone-500">
            {savedRecipes.length === 0
              ? "Nenhuma receita salva ainda"
              : `${savedRecipes.length} receita(s) guardadas na sua pastinha`}
          </p>
        </div>
      </div>

      {savedRecipes.length > 0 && (
        <div className="relative mb-5">
          <input
            type="text"
            placeholder="Pesquisar por prato ou ingrediente..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white placeholder-stone-400 text-stone-800 transition-shadow"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      )}

      {filteredRecipes.length === 0 ? (
        <div className="text-center py-12 px-4 border border-dashed border-stone-200 rounded-xl bg-stone-50/50">
          <ChefHat className="w-10 h-10 text-stone-300 mx-auto mb-2.5" />
          <p className="text-sm font-medium text-stone-500">Nenhuma receita encontrada</p>
          <p className="text-xs text-stone-400 mt-1 max-w-[200px] mx-auto">
            Gere ou crie receitas acima e clique em "Salvar no Livro de Receitas"!
          </p>
        </div>
      ) : (
        <div className="space-y-3.5 max-h-[580px] overflow-y-auto pr-1">
          {filteredRecipes.map((recipe) => (
            <div
              key={recipe.id}
              className="p-4 border border-stone-200/70 hover:border-amber-500/40 rounded-xl bg-white hover:shadow-md hover:shadow-stone-100/50 transition-all flex flex-col justify-between gap-3 group relative overflow-hidden"
            >
              {/* Top Row meta */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <h3 className="font-serif font-semibold text-stone-900 group-hover:text-amber-800 transition-colors line-clamp-2 leading-snug">
                    {recipe.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1.5 text-[11px] text-stone-400 font-mono">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(recipe.createdAt).toLocaleDateString("pt-BR")}
                    </span>
                    <span>•</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-stone-100 text-stone-600 uppercase font-bold tracking-tight">
                      {recipe.difficulty}
                    </span>
                    <span>•</span>
                    <span className="text-stone-500">{recipe.time}</span>
                  </div>
                </div>
              </div>

              {/* Action grid block footer */}
              <div className="flex items-center justify-between border-t border-stone-50 pt-3 mt-1.5">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onSelectRecipe(recipe)}
                    title="Ver receita completa"
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-stone-950 rounded-lg transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Abrir
                  </button>
                  <button
                    onClick={() => downloadMarkdownFile(recipe)}
                    title="Baixar em formato Markdown (.md)"
                    className="p-1.5 border border-stone-200 hover:border-stone-400 rounded-lg text-stone-500 hover:text-stone-800 bg-stone-50 hover:bg-stone-100 transition-all cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => onDeleteRecipe(recipe.id)}
                  title="Excluir receita guardada"
                  className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
