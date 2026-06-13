import { Recipe } from "./types";

export const PRESET_RECIPES: Recipe[] = [
  {
    id: "preset-frango-limao",
    name: "Frango ao Molho de Limão-Siciliano com Ervas",
    time: "35 minutos",
    portions: "4 porções",
    difficulty: "Fácil",
    createdAt: new Date().toISOString(),
    sourceType: "image",
    ingredients: [
      "700g de peito de frango grehado em filés medianos",
      "Suco e raspas de 2 limões-sicilianos frescos",
      "3 dentes de alho amassados",
      "2 colheres de sopa de azeite de oliva extravirgem",
      "1 xícara de creme de leite fresco (ou leite de coco espesso como alternativa)",
      "Ramalhete fresco de alecrim, tomilho e sálvia finamente picados",
      "Sal marinho e pimenta-do-reino moída na hora a gosto"
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Marinar o Frango",
        text: "Em um recipiente prático, misture os filés de peito de frango com as raspas de um limão, metade do suco, o alho amassado, o sal, a pimenta-do-reino e metade das ervas frescas finamente picadas. Deixe descansar marinando para fixar o aroma.",
        approxTimeMinutes: 10
      },
      {
        stepNumber: 2,
        title: "Selar os Filés na Frigideira",
        text: "Aqueça o azeite de oliva extravirgem em fogo médio/alto. Grelhe os filés de frango por aproximadamente 4 a 5 minutos de cada lado, até que fiquem levemente dourados e cozidos por completo por dentro. Retire e reserve aquecido.",
        approxTimeMinutes: 10
      },
      {
        stepNumber: 3,
        title: "Dourar o Alho e Ervas",
        text: "Na mesma frigideira, adicione o restante do alho amassado e as ervas picadas. Refogue gentilmente aproveitando a crosta que sobrou do frango.",
        approxTimeMinutes: 2
      },
      {
        stepNumber: 4,
        title: "Reduzir o Molho Cítrico Cremoso",
        text: "Adicione o creme de leite fresco (ou leite de coco) e reduza o fogo. Misture o restante do suco de limão-siciliano e mexa vagarosamente até o molho encorpar e criar uma textura sedosa.",
        approxTimeMinutes: 5
      },
      {
        stepNumber: 5,
        title: "Finalizar e Decorar",
        text: "Retorne os filés de frango selados à frigideira para que absorvam o calor e o sabor cítrico por 2 minutos. Decore com rodelas finas adicionais de limão-siciliano e alecrim e sirva imediatamente acompanhado de arroz branco soltinho de sua escolha.",
        approxTimeMinutes: 3
      }
    ],
    tips: [
      "Caso o molho cítrico talhe, adicione uma colher de água de cozimento quente e bata energicamente.",
      "Para um sabor ainda mais aveludado, adicione uma colher de sopa de manteiga gelada bem no final do preparo.",
      "Acompanha divinamente um vinho branco aromático como Sauvignon Blanc ou Chardonnay."
    ],
    allergens: ["Lactose (pode ser substituído por leite de coco)"],
    preferencesApplied: {
      vegetarian: false,
      glutenFree: true,
      easyMode: true
    },
    recipeMarkdown: `### 🍽️ Frango ao Molho de Limão-Siciliano com Ervas

**⏱️ Tempo:** 35 minutos
**👥 Porções:** 4 porções
**📊 Dificuldade:** Fácil

---

### 🛒 Ingredientes

- 700g de peito de frango limpo e cortado em filés
- Suco e raspas de 2 limões-sicilianos frescos
- 3 dentes de alho bem amassados
- 2 colheres de sopa de azeite de oliva extravirgem
- 1 xícara de creme de leite fresco (ou leite de coco)
- 1 colher de sopa de alecrim, tomilho e sálvia picados
- Sal marinho e pimenta-do-reino moída na hora a gosto

---

### 👨🍳 Modo de Preparo

**Passo 1 — Marinar o frango**
Em um recipiente prático, misture os filés de peito de frango com as raspas de um limão, metade do suco, o alho amassado, o sal, a pimenta-do-reino e metade das ervas frescas finamente picadas. Deixe descansar marinando por 10 minutos para fixar o aroma culinário.

**Passo 2 — Selar os Filés na Frigideira**
Aqueça o azeite de oliva extravirgem em fogo médio/alto. Grelhe os filés de frango por aproximadamente 4 a 5 minutos de cada lado, até que fiquem levemente dourados e cozidos por completo por dentro. Retire e reserve aquecido.

**Passo 3 — Dourar o Alho e Ervas**
Na mesma frigideira, adicione o restante do alho amassado e as ervas picadas. Refogue gentilmente aproveitando a crosta aromática que sobrou do frango grelhado por 2 minutos.

**Passo 4 — Reduzir o Molho Cítrico Cremoso**
Adicione o creme de leite fresco e reduza o fogo. Misture o restante do suco de limão-siciliano e mexa vagarosamente até o molho encorpar e criar uma textura sedosa.

**Passo 5 — Finalizar e Decorar**
Retorne os filés de frango selados à frigideira para que absorvam o calor e o sabor cítrico por 2 minutos. Decore com rodelas finas adicionais de limão-siciliano e sirva imediatamente acompanhado de arroz branco.

---

### 💡 Dicas do Chef

- Caso o molho cítrico tenda a talhar, adicione uma colher de água de cozimento quente e bata energicamente.
- Para um toque gourmet extra no prato, adicione uma colher de sopa de manteiga gelada bem no final do preparo.

---

### ⚠️ Alergênicos presentes
Lactose (pode ser substituído por leite de coco)`
  },
  {
    id: "preset-lasanha-berinjela",
    name: "Lasanha de Berinjela à Bolonhesa de Lentilhas",
    time: "45 minutos",
    portions: "6 porções",
    difficulty: "Médio",
    createdAt: new Date().toISOString(),
    sourceType: "image",
    ingredients: [
      "3 berinjelas grandes cortadas em fatias longitudinais finas",
      "1 e 1/2 xícara de lentilhas marrons cozidas al dente",
      "500g de molho de tomate caseiro encorpado",
      "1 cebola roxa grande picadinha",
      "2 dentes de alho picados",
      "350g de queijo muçarela ralado (ou muçarela vegana/plant-based)",
      "1/2 xícara de queijo parmesão ralado na hora",
      "Folhas frescas de majericão gigante",
      "Azeite de oliva, sal e orégano seco a gosto"
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Desidratar e Grelhar a Berinjela",
        text: "Polvilhe sal sobre as fatias de berinjela para suar por cerca de 10 minutos. Lave-as, seque bem com papel toalha e grelhe-as rapidamente num fio de azeite em uma frigideira bem quente até ficarem macias e douradas.",
        approxTimeMinutes: 15
      },
      {
        stepNumber: 2,
        title: "Preparar o Molho de Lentilhas",
        text: "Refogue a cebola e o alho no azeite até dourarem. Adicione as lentilhas cozidas, o molho de tomate caseiro e orégano. Tempere com sal e pimenta e deixe apurar por 8 minutos.",
        approxTimeMinutes: 8
      },
      {
        stepNumber: 3,
        title: "Montagem da Lasanha",
        text: "Em um refratário médio de vidro, coloque uma concha do molho no fundo. Intercale camadas de fatias de berinjela grelhadas, queijo muçarela, folhas de manjericão fresco e o molho de lentilhas até preencher todo o espaço.",
        approxTimeMinutes: 10
      },
      {
        stepNumber: 4,
        title: "Assar e Gratinar",
        text: "Finalize a cobertura com queijo muçarela e salpique o parmesão por cima de tudo. Leve ao forno preaquecido a 200°C por cerca de 20 minutos ou até o queijo estar completamente derretido e borbulhando, com uma crosta dourada deliciosa no topo.",
        approxTimeMinutes: 20
      }
    ],
    tips: [
      "A berinjela bem tirada a umidade é o segredo para a lasanha não acumular água excessiva no refratário.",
      "Pode substituir a lentilha por proteína texturizada de soja (PTS) ou cogumelos frescos Paris refogados picadinhos.",
      "Para um preparo vegano, use queijos alternativos base de castanha de caju."
    ],
    allergens: ["Lactose (substituível)"],
    preferencesApplied: {
      vegetarian: true,
      glutenFree: true,
      easyMode: false
    },
    recipeMarkdown: `### 🍽️ Lasanha de Berinjela à Bolonhesa de Lentilhas

**⏱️ Tempo:** 45 minutos
**👥 Porções:** 6 porções
**📊 Dificuldade:** Médio

---

### 🛒 Ingredientes

- 3 berinjelas grandes cortadas em fatias finas no sentido do comprimento
- 1.5 xícaras de lentilhas marrons previamente cozidas
- 500g de molho de tomate caseiro cozido e espesso
- 1 cebola roxa picada finamente
- 2 dentes de alho picados
- 350g de queijo muçarela ralado (ou muçarela vegana/plant-based)
- 1/2 xícara de queijo parmesão ralado
- Folhas de manjericão fresco e ramos de tomilho
- Azeite de oliva, sal e pimenta preta a gosto

---

### 👨🍳 Modo de Preparo

**Passo 1 — Desidratar e Grelhar a Berinjela**
Polvilhe sal sobre as fatias de berinjela para suar por cerca de 10 minutos. Lave-as, seque bem com papel toalha e grelhe-as rapidamente num fio de azeite em uma frigideira bem quente até ficarem macias e douradas.

**Passo 2 — Preparar o Molho de Lentilhas**
Refogue a cebola e o alho no azeite até ficarem dourados. Adicione as lentilhas cozidas, o molho de tomate espesso e orégano seco. Retifique o sal e deixe cozinhar em fogo baixo por 8 minutos.

**Passo 3 — Montagem da Lasanha**
Em um refratário médio de vidro, coloque uma concha do molho no fundo. Intercale camadas de fatias de berinjela grelhadas, queijo muçarela, folhas de manjericão fresco e o molho de lentilhas até preencher todo o espaço.

**Passo 4 — Assar e Gratinar**
Finalize a cobertura com queijo muçarela e salpique o parmesão por cima de tudo. Leve ao forno preaquecido a 200°C por cerca de 20 minutos ou até o queijo estar completamente derretido e borbulhando, com uma crosta dourada deliciosa no topo.

---

### 💡 Dicas do Chef

- Secar bem as fatias de berinjela após desidratá-las impede que a lasanha solte água no forno.
- Harmoniza muito bem acompanhado de uma salada de folhas verdes frescas e vinagre balsâmico.

---

### ⚠️ Alergênicos presentes
Lactose (pode ser substituído por opções plant-based ricas de sementes)`
  }
];

export const PRESET_IMAGES = [
  {
    name: "Frango ao Molho de Limão-Siciliano",
    url: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&q=80&w=600",
    presetId: "preset-frango-limao",
    desc: "Filet de peito dourado com sálvia e ramos cítricos de limão siciliano."
  },
  {
    name: "Lasanha de Berinjela de Lentilhas",
    url: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&q=80&w=600",
    presetId: "preset-lasanha-berinjela",
    desc: "Molho gratinado borbulhante e raminho de manjericão fresco de horta natural."
  },
  {
    name: "Tacos de Cogumelo com Coentro",
    url: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&q=80&w=600",
    inputPrompt: "Tacos mexicanos com cogumelos salteados, folhas de coentro, cebola roxa e fatias de limão",
    desc: "Deliciosos tacos artesanais montados com tortilhas de milho macio.",
    isPromptOnly: true
  },
  {
    name: "Bolo Vulcão de Cenoura",
    url: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=600",
    inputPrompt: "Bolo tradicional de cenoura com cobertura vulcão extremamente cremosa de chocolate amargo granulado.",
    desc: "Lanche clássico brasileiro de bolo dourado fofinho.",
    isPromptOnly: true
  }
];
