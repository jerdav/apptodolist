const STORAGE_KEY = 'shopping-list-items-v1';
const STORAGE_PRODUCTS_KEY = 'shopping-list-custom-products-v1';
const STORAGE_EMOJI_OVERRIDES_KEY = 'shopping-list-emoji-overrides-v1';
const STORAGE_TEMPLATE_KEY = 'shopping-list-template-v1';
const STORAGE_TEMPLATES_KEY = 'shopping-list-templates-v2';
const STORAGE_CATEGORIES_KEY = 'shopping-list-categories-v1';

const BASE_PRODUCTS = [
  { name: 'Pommes', emoji: '🍎', category: 'Fruits' },
  { name: 'Bananes', emoji: '🍌', category: 'Fruits' },
  { name: 'Raisins', emoji: '🍇', category: 'Fruits' },
  { name: 'Mangues', emoji: '🥭', category: 'Fruits' },
  { name: 'Tomates', emoji: '🍅', category: 'Legumes' },
  { name: 'Carottes', emoji: '🥕', category: 'Legumes' },
  { name: 'Salade', emoji: '🥬', category: 'Legumes' },
  { name: 'Concombre', emoji: '🥒', category: 'Legumes' },
  { name: 'Pain', emoji: '🍞', category: 'Boulangerie' },
  { name: 'Croissant', emoji: '🥐', category: 'Boulangerie' },
  { name: 'Lait', emoji: '🥛', category: 'Frais' },
  { name: 'Oeufs', emoji: '🥚', category: 'Frais' },
  { name: 'Fromage', emoji: '🧀', category: 'Frais' },
  { name: 'Poulet', emoji: '🍗', category: 'Viandes' },
  { name: 'Poisson', emoji: '🐟', category: 'Viandes' },
  { name: 'Riz', emoji: '🍚', category: 'Epicerie' },
  { name: 'Pates', emoji: '🍝', category: 'Epicerie' },
  { name: 'Cafe', emoji: '☕', category: 'Epicerie' },
];

const EMOJI_HINTS = [
  { emoji: '🍎', keywords: ['pomme', 'pommes'] },
  { emoji: '🍌', keywords: ['banane', 'bananes'] },
  { emoji: '🍇', keywords: ['raisin', 'raisins'] },
  { emoji: '🥭', keywords: ['mangue', 'mangues'] },
  { emoji: '🍓', keywords: ['fraise', 'fraises'] },
  { emoji: '🍊', keywords: ['orange', 'oranges'] },
  { emoji: '🍋', keywords: ['citron', 'citrons'] },
  { emoji: '🍍', keywords: ['ananas'] },
  { emoji: '🥝', keywords: ['kiwi', 'kiwis'] },
  { emoji: '🍉', keywords: ['pasteque', 'melon'] },
  { emoji: '🍅', keywords: ['tomate', 'tomates'] },
  { emoji: '🥕', keywords: ['carotte', 'carottes'] },
  { emoji: '🥬', keywords: ['salade', 'laitue'] },
  { emoji: '🥒', keywords: ['concombre', 'concombres'] },
  { emoji: '🥦', keywords: ['brocoli'] },
  { emoji: '🧅', keywords: ['oignon', 'oignons'] },
  { emoji: '🧄', keywords: ['ail'] },
  { emoji: '🥔', keywords: ['pomme de terre', 'pommes de terre', 'patate'] },
  { emoji: '🍞', keywords: ['pain', 'baguette'] },
  { emoji: '🥐', keywords: ['croissant'] },
  { emoji: '🥛', keywords: ['lait'] },
  { emoji: '🥚', keywords: ['oeuf', 'oeufs'] },
  { emoji: '🧀', keywords: ['fromage'] },
  { emoji: '🥩', keywords: ['boeuf', 'steak', 'viande'] },
  { emoji: '🍗', keywords: ['poulet'] },
  { emoji: '🐟', keywords: ['poisson', 'saumon', 'thon'] },
  { emoji: '🍚', keywords: ['riz'] },
  { emoji: '🍝', keywords: ['pates', 'pate', 'spaghetti'] },
  { emoji: '☕', keywords: ['cafe'] },
  { emoji: '🍪', keywords: ['biscuit', 'biscuits'] },
  { emoji: '🍰', keywords: ['gateau', 'gateaux', 'gateaux', 'dessert'] },
  { emoji: '🍫', keywords: ['chocolat'] },
  { emoji: '🧂', keywords: ['sel'] },
  { emoji: '🧴', keywords: ['huile', 'savon', 'shampoing'] },
  { emoji: '🧻', keywords: ['papier', 'essuie', 'mouchoir'] },
];


export {
  STORAGE_KEY,
  STORAGE_PRODUCTS_KEY,
  STORAGE_EMOJI_OVERRIDES_KEY,
  STORAGE_TEMPLATE_KEY,
  STORAGE_TEMPLATES_KEY,
  STORAGE_CATEGORIES_KEY,
  BASE_PRODUCTS,
  EMOJI_HINTS,
};
