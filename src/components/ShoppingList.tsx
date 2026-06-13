import React, { useState, useEffect } from "react";
import { Recipe } from "../types";
import { Apple, Package, Beef, Download, ClipboardList, Check, Plus, Trash2, ShoppingCart } from "lucide-react";

interface ShoppingListProps {
  recipe: Recipe;
}

interface ShoppingItem {
  id: string;
  name: string;
  category: "proteínas" | "hortifruti" | "mercearia";
  checked: boolean;
}

export default function ShoppingList({ recipe }: ShoppingListProps) {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [newItemName, setNewItemName] = useState("");
  const [newItemCategory, setNewItemCategory] = useState<"proteínas" | "hortifruti" | "mercearia">("mercearia");
  const [copiedNotification, setCopiedNotification] = useState(false);

  // Heuristic-based ingredient classification
  const classifyIngredient = (ingText: string): "proteínas" | "hortifruti" | "mercearia" => {
    const text = ingText.toLowerCase();

    // Keywords for Proteins/Meats/Legumes/Eggs
    const proteinKeywords = [
      "frango", "peito", "coxa", "carne", "bovina", "suína", "peixe", "salmão", "tilápia", "filé", 
      "filet", "camarão", "bacon", "linguiça", "presunto", "ovo", "ovos", "tofu", "lentilha", "lentilhas", 
      "grão-de-bico", "feijão", "picanha", "alcatra", "costela", "maminha", "almondega", "porco",
      "salsicha", "soja", "atum", "peixes", "lula", "lagosta", "cordeiro", "vitela"
    ];

    // Keywords for Fresh Vegetables, Herbs, Fruits
    const hortifrutiKeywords = [
      "limão", "limões", "siciliano", "cebola", "alho", "berinjela", "cenoura", "coentro", "manjericão", 
      "sálvia", "alecrim", "hortelã", "tomate", "tomates", "alface", "rúcula", "agrião", "couve", 
      "salsa", "salsinha", "cebolinha", "batata", "batatas", "mandioca", "pimentão", "pimentões", 
      "abobrinha", "abobrinhas", "brócolis", "repolho", "banana", "bananas", "maçã", "maçãs", 
      "morango", "abacate", "erva", "ervas", "espinafre", "raminho", "raminhos", "folhas", 
      "fresca", "frescas", "gengibre", "cogumelo", "cogumelos", "salsa", "louro", "orégano", "aspargos",
      "abóbora", "alho-poró", "maço"
    ];

    if (proteinKeywords.some(keyword => text.includes(keyword))) {
      return "proteínas";
    }

    if (hortifrutiKeywords.some(keyword => text.includes(keyword))) {
      return "hortifruti";
    }

    return "mercearia";
  };

  // Build items list when the recipe changes
  useEffect(() => {
    if (recipe && recipe.ingredients) {
      const parsedItems: ShoppingItem[] = recipe.ingredients.map((ing, index) => ({
        id: `ing-${index}-${Date.now()}`,
        name: ing,
        category: classifyIngredient(ing),
        checked: false
      }));
      setItems(parsedItems);
    }
  }, [recipe]);

  const toggleItemChecked = (itemId: string) => {
    setItems(prev =>
      prev.map(item => (item.id === itemId ? { ...item, checked: !item.checked } : item))
    );
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const newItem: ShoppingItem = {
      id: `custom-${Date.now()}`,
      name: newItemName.trim(),
      category: newItemCategory,
      checked: false
    };

    setItems(prev => [...prev, newItem]);
    setNewItemName("");
  };

  const handleRemoveItem = (itemId: string) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
  };

  // Group current items for display
  const proteins = items.filter(i => i.category === "proteínas");
  const hortifruti = items.filter(i => i.category === "hortifruti");
  const mercearia = items.filter(i => i.category === "mercearia");

  // Format and download the shopping list text file
  const exportAsTextFile = () => {
    const divider = "========================================\n";
    let output = `LISTA DE COMPRAS - CHEF VISIONÁRIO\n`;
    output += `Prato: ${recipe.name}\n`;
    output += `Tempo Estimado: ${recipe.time} | Itens a Comprar: ${items.filter(i => !i.checked).length}\n`;
    output += divider;

    const printSection = (title: string, list: ShoppingItem[]) => {
      if (list.length === 0) return "";
      let sectionStr = `\n[ ${title.toUpperCase()} ]\n`;
      list.forEach(item => {
        const checkbox = item.checked ? "[X]" : "[ ]";
        sectionStr += `${checkbox} ${item.name}\n`;
      });
      return sectionStr;
    };

    output += printSection("Proteínas e Substitutos", proteins);
    output += printSection("Hortifruti (Frutas, Verduras e Temperos)", hortifruti);
    output += printSection("Mercearia, Laticínios e Outros", mercearia);

    output += `\n${divider}`;
    output += `Gerado automaticamente pelo aplicativo Chef Visionário em ${new Date().toLocaleDateString("pt-BR")}.\n`;
    output += `Bom apetite e divirta-se na cozinha! 🍳✨\n`;

    try {
      const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `lista-compras-${recipe.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Failed to export shopping list file:", e);
    }
  };

  // Quick clipboard copy format
  const copyToClipboard = () => {
    let output = `🛒 Lista de Compras para: ${recipe.name}\n\n`;
    
    const appendSection = (title: string, list: ShoppingItem[]) => {
      if (list.length === 0) return "";
      let sec = `*${title.toUpperCase()}*\n`;
      list.forEach(item => {
        sec += `${item.checked ? "✅" : "⬜"} ${item.name}\n`;
      });
      return sec + "\n";
    };

    output += appendSection("Proteínas", proteins);
    output += appendSection("Hortifruti", hortifruti);
    output += appendSection("Mercearia e Outros", mercearia);

    output += `Gerado no app Chef Visionário ✨`;

    navigator.clipboard.writeText(output);
    setCopiedNotification(true);
    setTimeout(() => {
      setCopiedNotification(false);
    }, 2000);
  };

  return (
    <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 sm:p-6 space-y-5 shadow-inner">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200/60 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500 text-stone-950 rounded-xl">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-stone-900 text-base">Ingredientes Separados para Compras</h3>
            <p className="text-xs text-stone-500">
              {items.length === 0 ? "Nenhum item adicionado" : `${items.filter(i => i.checked).length} de ${items.length} itens marcados`}
            </p>
          </div>
        </div>

        {/* Action Buttons trigger */}
        <div className="flex items-center gap-2">
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 active:bg-stone-300 text-stone-700 hover:text-stone-950 text-xs font-bold rounded-lg transition-colors cursor-pointer"
            title="Copiar lista para o WhatsApp ou Notas"
          >
            {copiedNotification ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <ClipboardList className="w-3.5 h-3.5" />}
            {copiedNotification ? "Copiado!" : "Copiar Texto"}
          </button>

          <button
            onClick={exportAsTextFile}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-stone-950 text-xs font-black rounded-lg transition-colors cursor-pointer shadow-sm shadow-amber-500/10"
            title="Exportar como arquivo de texto .txt para o seu dispositivo"
          >
            <Download className="w-3.5 h-3.5 text-stone-950" />
            Exportar TXT
          </button>
        </div>
      </div>

      {/* Main categorizations columns list */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* PROTEINS SECTION */}
        <div className="p-3.5 bg-white border border-stone-200/80 rounded-xl space-y-3 shadow-xs">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-2 text-stone-800">
            <Beef className="w-4 h-4 text-rose-500" />
            <h4 className="text-xs font-bold uppercase tracking-wider">Proteínas</h4>
            <span className="ml-auto text-[10px] font-bold font-mono px-1.5 py-0.2 bg-stone-100 text-stone-500 rounded">
              {proteins.length}
            </span>
          </div>

          {proteins.length === 0 ? (
            <p className="text-[11px] text-stone-400 italic py-2">Sem proteínas identificadas nesta receita.</p>
          ) : (
            <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
              {proteins.map(item => (
                <div key={item.id} className="flex items-start justify-between gap-1 group">
                  <label className={`flex items-start gap-2 cursor-pointer select-none text-xs flex-1 ${item.checked ? "line-through text-stone-400 font-light" : "text-stone-700 font-medium"}`}>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleItemChecked(item.id)}
                      className="mt-0.5 rounded border-stone-300 text-amber-500 focus:ring-0 focus:ring-offset-0 bg-stone-50"
                    />
                    <span>{item.name}</span>
                  </label>
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 p-0.5 text-stone-400 hover:text-rose-600 transition-opacity"
                    title="Remover item"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* HORTIFRUTI SECTION */}
        <div className="p-3.5 bg-white border border-stone-200/80 rounded-xl space-y-3 shadow-xs">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-2 text-stone-800">
            <Apple className="w-4 h-4 text-emerald-500" />
            <h4 className="text-xs font-bold uppercase tracking-wider">Hortifruti</h4>
            <span className="ml-auto text-[10px] font-bold font-mono px-1.5 py-0.2 bg-stone-100 text-stone-500 rounded">
              {hortifruti.length}
            </span>
          </div>

          {hortifruti.length === 0 ? (
            <p className="text-[11px] text-stone-400 italic py-2">Sem vegetais ou hortaliças identificadas.</p>
          ) : (
            <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
              {hortifruti.map(item => (
                <div key={item.id} className="flex items-start justify-between gap-1 group">
                  <label className={`flex items-start gap-2 cursor-pointer select-none text-xs flex-1 ${item.checked ? "line-through text-stone-400 font-light" : "text-stone-700 font-medium"}`}>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleItemChecked(item.id)}
                      className="mt-0.5 rounded border-stone-300 text-amber-500 focus:ring-0 focus:ring-offset-0 bg-stone-50"
                    />
                    <span>{item.name}</span>
                  </label>
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 p-0.5 text-stone-400 hover:text-rose-600 transition-opacity"
                    title="Remover item"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* GROCERY SECTION */}
        <div className="p-3.5 bg-white border border-stone-200/80 rounded-xl space-y-3 shadow-xs">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-2 text-stone-800">
            <Package className="w-4 h-4 text-amber-500" />
            <h4 className="text-xs font-bold uppercase tracking-wider">Mercearia e Outros</h4>
            <span className="ml-auto text-[10px] font-bold font-mono px-1.5 py-0.2 bg-stone-100 text-stone-500 rounded">
              {mercearia.length}
            </span>
          </div>

          {mercearia.length === 0 ? (
            <p className="text-[11px] text-stone-400 italic py-2">Nenhum ingrediente de mercearia.</p>
          ) : (
            <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
              {mercearia.map(item => (
                <div key={item.id} className="flex items-start justify-between gap-1 group">
                  <label className={`flex items-start gap-2 cursor-pointer select-none text-xs flex-1 ${item.checked ? "line-through text-stone-400 font-light" : "text-stone-700 font-medium"}`}>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleItemChecked(item.id)}
                      className="mt-0.5 rounded border-stone-300 text-amber-500 focus:ring-0 focus:ring-offset-0 bg-stone-50"
                    />
                    <span>{item.name}</span>
                  </label>
                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 p-0.5 text-stone-400 hover:text-rose-600 transition-opacity"
                    title="Remover item"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Add Custom item to shopping list form */}
      <form onSubmit={handleAddItem} className="bg-stone-200/30 p-3 rounded-xl flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-stone-600 block sm:inline shrink-0">Inserir item extra:</span>
        
        <input
          type="text"
          placeholder="Ex: Pão de fermentação natural, creme azedo..."
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          className="flex-1 min-w-[150px] px-3 py-1.5 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white text-stone-850"
        />

        <select
          value={newItemCategory}
          onChange={(e) => setNewItemCategory(e.target.value as any)}
          className="px-2 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none text-stone-700 shrink-0 select-none"
        >
          <option value="mercearia">Mercearia</option>
          <option value="hortifruti">Hortifruti</option>
          <option value="proteínas">Proteínas</option>
        </select>

        <button
          type="submit"
          className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-lg text-xs transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Adicionar
        </button>
      </form>
    </div>
  );
}
