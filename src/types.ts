export interface RecipeStep {
  stepNumber: number;
  title: string;
  text: string;
  approxTimeMinutes?: number;
}

export interface Recipe {
  id: string; // unique identification string
  recipeMarkdown: string; // exact requested full markdown string
  name: string; // e.g. "Frango ao molho de limão-siciliano com ervas"
  time: string; // e.g. "30 minutos"
  portions: string; // e.g. "4 porções"
  difficulty: "Fácil" | "Médio" | "Avançado" | string;
  ingredients: string[];
  steps: RecipeStep[];
  tips: string[];
  allergens: string[];
  createdAt: string; // ISO date
  preferencesApplied?: {
    vegetarian: boolean;
    glutenFree: boolean;
    easyMode: boolean;
  };
  sourceType: "image" | "video";
}

export interface CookingPreferences {
  vegetarian: boolean;
  glutenFree: boolean;
  easyMode: boolean;
}
