import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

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
function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getProductKey(name) {
  return name.trim().toLowerCase();
}

function normalizeForSearch(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const INITIAL_ITEMS = [
  { id: createId(), name: 'Pommes', emoji: '🍎', done: false },
  { id: createId(), name: 'Pain', emoji: '🍞', done: true },
];

export default function App() {
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [customProducts, setCustomProducts] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [emojiOverrides, setEmojiOverrides] = useState({});
  const [templateItems, setTemplateItems] = useState([]);
  const [namedTemplates, setNamedTemplates] = useState([]);
  const [isSaveTemplateModalOpen, setIsSaveTemplateModalOpen] = useState(false);
  const [isLoadTemplateModalOpen, setIsLoadTemplateModalOpen] = useState(false);
  const [templateNameInput, setTemplateNameInput] = useState('');
  const [templateToRename, setTemplateToRename] = useState(null);
  const [isStorageLoaded, setIsStorageLoaded] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [activeTopTab, setActiveTopTab] = useState('picker');
  const [newProductName, setNewProductName] = useState('');
  const [newProductEmoji, setNewProductEmoji] = useState('🛒');
  const [isEmojiManuallyEdited, setIsEmojiManuallyEdited] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingEmoji, setEditingEmoji] = useState('');
  const insets = useSafeAreaInsets();
  const bottomListSpace = Math.max(insets.bottom, 0) + 96;

  const getDefaultTemplateName = () => {
    const now = new Date();
    const day = now.toLocaleDateString('fr-FR', { weekday: 'long' });
    const date = now.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
    return `Liste du ${day} ${date}`;
  };

  const allProducts = useMemo(
    () => [...BASE_PRODUCTS, ...customProducts],
    [customProducts]
  );

  const categories = useMemo(() => {
    const merged = [
      ...allProducts.map((product) => product.category),
      ...customCategories,
    ];

    return [...new Set(merged.filter((category) => category && category.trim()))];
  }, [allProducts, customCategories]);

  useEffect(() => {
    if (!categories.length) {
      setSelectedCategory('');
      return;
    }

    if (!selectedCategory || !categories.includes(selectedCategory)) {
      setSelectedCategory(categories[0]);
    }
  }, [categories, selectedCategory]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [savedItems, savedProducts, savedCategories, savedEmojiOverrides, savedTemplate, savedNamedTemplates] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(STORAGE_PRODUCTS_KEY),
          AsyncStorage.getItem(STORAGE_CATEGORIES_KEY),
          AsyncStorage.getItem(STORAGE_EMOJI_OVERRIDES_KEY),
          AsyncStorage.getItem(STORAGE_TEMPLATE_KEY),
          AsyncStorage.getItem(STORAGE_TEMPLATES_KEY),
        ]);

        if (savedItems) {
          const parsedItems = JSON.parse(savedItems);
          if (Array.isArray(parsedItems)) {
            setItems(parsedItems);
          }
        }

        if (savedProducts) {
          const parsedProducts = JSON.parse(savedProducts);
          if (Array.isArray(parsedProducts)) {
            setCustomProducts(parsedProducts);
          }
        }

        if (savedCategories) {
          const parsedCategories = JSON.parse(savedCategories);
          if (Array.isArray(parsedCategories)) {
            setCustomCategories(parsedCategories);
          }
        }

        if (savedEmojiOverrides) {
          const parsedEmojiOverrides = JSON.parse(savedEmojiOverrides);
          if (parsedEmojiOverrides && typeof parsedEmojiOverrides === 'object') {
            setEmojiOverrides(parsedEmojiOverrides);
          }
        }

        if (savedTemplate) {
          const parsedTemplate = JSON.parse(savedTemplate);
          if (Array.isArray(parsedTemplate)) {
            setTemplateItems(parsedTemplate);
          }
        }

        if (savedNamedTemplates) {
          const parsedNamedTemplates = JSON.parse(savedNamedTemplates);
          if (Array.isArray(parsedNamedTemplates)) {
            setNamedTemplates(parsedNamedTemplates);
          }
        }
      } catch (error) {
        console.log('Storage load error:', error);
      } finally {
        setIsStorageLoaded(true);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (!isStorageLoaded) {
      return;
    }

    const saveData = async () => {
      try {
        await Promise.all([
          AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items)),
          AsyncStorage.setItem(
            STORAGE_PRODUCTS_KEY,
            JSON.stringify(customProducts)
          ),
          AsyncStorage.setItem(
            STORAGE_CATEGORIES_KEY,
            JSON.stringify(customCategories)
          ),
          AsyncStorage.setItem(
            STORAGE_EMOJI_OVERRIDES_KEY,
            JSON.stringify(emojiOverrides)
          ),
          AsyncStorage.setItem(STORAGE_TEMPLATE_KEY, JSON.stringify(templateItems)),
          AsyncStorage.setItem(STORAGE_TEMPLATES_KEY, JSON.stringify(namedTemplates)),
        ]);
      } catch (error) {
        console.log('Storage save error:', error);
      }
    };

    saveData();
  }, [items, customProducts, customCategories, emojiOverrides, templateItems, namedTemplates, isStorageLoaded]);

  useEffect(() => {
    if (!isStorageLoaded) {
      return;
    }

    if (!namedTemplates.length && templateItems.length) {
      setNamedTemplates([{
        id: createId(),
        name: 'Liste hebdo',
        items: templateItems,
      }]);
    }
  }, [isStorageLoaded, namedTemplates.length, templateItems]);

  const filteredProducts = useMemo(() => {
    if (!selectedCategory) {
      return [];
    }

    return allProducts.filter((product) => product.category === selectedCategory);
  }, [allProducts, selectedCategory]);

  const categoryByName = useMemo(() => {
    const map = {};
    allProducts.forEach((product) => {
      map[getProductKey(product.name)] = product.category;
    });
    return map;
  }, [allProducts]);

  const orderedCategories = useMemo(() => [...categories, 'Autres'], [categories]);

  const getItemCategory = (item) =>
    item.category || categoryByName[getProductKey(item.name)] || 'Autres';
  const suggestedEmojiOptions = useMemo(() => {
    const normalizedName = normalizeForSearch(newProductName);
    if (!normalizedName) {
      return [];
    }

    const startsWithMatches = [];
    const includesMatches = [];
    const seenEmojis = new Set();

    EMOJI_HINTS.forEach(({ emoji, keywords }) => {
      if (seenEmojis.has(emoji)) {
        return;
      }

      const hasStartsWith = keywords.some((keyword) =>
        normalizedName.startsWith(normalizeForSearch(keyword))
      );
      if (hasStartsWith) {
        seenEmojis.add(emoji);
        startsWithMatches.push(emoji);
        return;
      }

      const hasIncludes = keywords.some((keyword) =>
        normalizedName.includes(normalizeForSearch(keyword))
      );
      if (hasIncludes) {
        seenEmojis.add(emoji);
        includesMatches.push(emoji);
      }
    });

    return [...startsWithMatches, ...includesMatches].slice(0, 6);
  }, [newProductName]);

  useEffect(() => {
    if (!newProductName.trim() || isEmojiManuallyEdited || !suggestedEmojiOptions.length) {
      return;
    }

    setNewProductEmoji(suggestedEmojiOptions[0]);
  }, [newProductName, suggestedEmojiOptions, isEmojiManuallyEdited]);

  const groupedListData = useMemo(() => {
    const groups = {};

    items.forEach((item) => {
      const category = getItemCategory(item);
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(item);
    });

    const extraCategories = Object.keys(groups).filter(
      (category) => !orderedCategories.includes(category)
    );

    const visibleCategories = [...orderedCategories, ...extraCategories].filter(
      (category) => groups[category] && groups[category].length
    );

    return visibleCategories.map((category) => ({
      id: `category-${category}`,
      title: category,
      items: [...groups[category]].sort((a, b) =>
        a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' })
      ),
    }));
  }, [items, orderedCategories, categoryByName]);

  const availableTemplates = useMemo(() => {
    if (namedTemplates.length) {
      return namedTemplates;
    }

    if (templateItems.length) {
      return [{ id: 'legacy-template', name: 'Liste hebdo', items: templateItems }];
    }

    return [];
  }, [namedTemplates, templateItems]);

  const addPresetItem = (product) => {
    const productKey = getProductKey(product.name);
    const effectiveEmoji = emojiOverrides[productKey] || product.emoji;
    const newItem = {
      id: createId(),
      name: product.name,
      emoji: effectiveEmoji,
      category: product.category,
      done: false,
    };

    setItems((current) => [newItem, ...current]);
  };
  const isCustomProduct = (product) =>
    customProducts.some(
      (customProduct) =>
        getProductKey(customProduct.name) === getProductKey(product.name) &&
        customProduct.category === product.category
    );

  const deleteCustomProduct = (product) => {
    Alert.alert(
      'Supprimer le produit',
      `Retirer "${product.name}" de la liste rapide ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            const productKey = getProductKey(product.name);

            setCustomProducts((current) =>
              current.filter(
                (customProduct) =>
                  !(
                    getProductKey(customProduct.name) === productKey &&
                    customProduct.category === product.category
                  )
              )
            );

            setEmojiOverrides((current) => {
              const next = { ...current };
              delete next[productKey];
              return next;
            });
          },
        },
      ]
    );
  };
  const addCustomCategory = () => {
    const trimmedName = newCategoryName.trim();
    if (!trimmedName) {
      return;
    }

    const normalized = normalizeForSearch(trimmedName);
    const alreadyExists = categories.some(
      (category) => normalizeForSearch(category) === normalized
    );

    if (alreadyExists) {
      Alert.alert('Categorie deja presente', 'Cette categorie existe deja.');
      return;
    }

    const formattedName =
      trimmedName.charAt(0).toUpperCase() + trimmedName.slice(1);

    setCustomCategories((current) => [...current, formattedName]);
    setSelectedCategory(formattedName);
    setNewCategoryName('');
    setIsCategoryMenuOpen(false);
  };

  const addCustomProduct = () => {
    const trimmedName = newProductName.trim();
    if (!trimmedName) {
      return;
    }

    const exists = allProducts.some(
      (product) => product.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (exists) {
      Alert.alert('Produit deja present', 'Ce produit existe deja dans la liste.');
      return;
    }

    const fallbackCategory = categories[0] || 'Autres';
    const category = selectedCategory || fallbackCategory;
    const product = {
      name: trimmedName,
      emoji: newProductEmoji.trim() || '🛒',
      category,
    };

    setCustomProducts((current) => [product, ...current]);
    setNewProductName('');
    setNewProductEmoji('🛒');
    setIsEmojiManuallyEdited(false);
    setActiveTopTab('picker');
  };

  const handleNewProductNameChange = (value) => {
    setNewProductName(value);
    if (!value.trim()) {
      setIsEmojiManuallyEdited(false);
    }
  };

  const handleNewProductEmojiChange = (value) => {
    setNewProductEmoji(value);
    setIsEmojiManuallyEdited(true);
  };

  const applySuggestedEmoji = (emoji) => {
    setNewProductEmoji(emoji);
    setIsEmojiManuallyEdited(true);
  };

  const buildTemplateFromCurrentList = () => {
    const unique = [];
    const seen = new Set();

    items.forEach((item) => {
      const key = getProductKey(item.name);
      if (seen.has(key)) {
        return;
      }

      seen.add(key);
      unique.push({
        name: item.name,
        emoji: item.emoji,
        category: getItemCategory(item),
      });
    });

    return unique;
  };

  const openSaveTemplateModal = () => {
    if (!items.length) {
      Alert.alert('Liste vide', 'Ajoute au moins un article avant de sauvegarder.');
      return;
    }

    setTemplateToRename(null);
    setTemplateNameInput('');
    setIsSaveTemplateModalOpen(true);
  };

  const confirmSaveNamedTemplate = () => {
    const requestedName = templateNameInput.trim();
    const finalName = requestedName || getDefaultTemplateName();

    if (templateToRename) {
      const duplicateTemplate = namedTemplates.find(
        (template) =>
          template.id !== templateToRename.id &&
          template.name.toLowerCase() === finalName.toLowerCase()
      );

      if (duplicateTemplate) {
        Alert.alert('Nom deja pris', 'Choisis un autre nom pour cette liste.');
        return;
      }

      const updatedTemplates = namedTemplates.map((template) =>
        template.id === templateToRename.id ? { ...template, name: finalName } : template
      );

      setNamedTemplates(updatedTemplates);
      setTemplateItems(
        updatedTemplates.find((template) => template.id === templateToRename.id)?.items || []
      );
      setTemplateToRename(null);
      setTemplateNameInput('');
      setIsSaveTemplateModalOpen(false);
      Alert.alert('Liste renommee', `Nouveau nom: "${finalName}".`);
      return;
    }

    const templateData = buildTemplateFromCurrentList();
    if (!templateData.length) {
      Alert.alert('Liste vide', 'Ajoute au moins un article avant de sauvegarder.');
      return;
    }

    const existingTemplate = namedTemplates.find(
      (template) => template.name.toLowerCase() === finalName.toLowerCase()
    );

    const nextTemplate = {
      id: existingTemplate ? existingTemplate.id : createId(),
      name: finalName,
      items: templateData,
    };

    const updatedTemplates = existingTemplate
      ? namedTemplates.map((template) =>
          template.id === existingTemplate.id ? nextTemplate : template
        )
      : [nextTemplate, ...namedTemplates];

    setNamedTemplates(updatedTemplates);
    setTemplateItems(templateData);
    setTemplateToRename(null);
    setTemplateNameInput('');
    setIsSaveTemplateModalOpen(false);

    const overwriteText = existingTemplate ? ' (mise a jour)' : '';
    Alert.alert(
      'Liste type enregistree',
      finalName + overwriteText + ' - ' + templateData.length + ' article(s).'
    );
  };

  const openLoadTemplateModal = () => {
    if (!availableTemplates.length) {
      Alert.alert('Aucune liste type', 'Enregistre d abord une liste type.');
      return;
    }

    setIsLoadTemplateModalOpen(true);
  };

  const openRenameTemplateModal = (template) => {
    if (!template || template.id === 'legacy-template') {
      return;
    }

    setTemplateToRename(template);
    setTemplateNameInput(template.name || '');
    setIsLoadTemplateModalOpen(false);
    setIsSaveTemplateModalOpen(true);
  };

  const loadTemplateAsCurrentList = (template) => {
    const templateSource = template?.items || templateItems;
    if (!templateSource.length) {
      Alert.alert('Aucune liste type', 'Enregistre d abord une liste type.');
      return;
    }

    setItems(
      templateSource.map((templateItem) => ({
        id: createId(),
        name: templateItem.name,
        emoji: templateItem.emoji,
        category:
          templateItem.category ||
          categoryByName[getProductKey(templateItem.name)] ||
          'Autres',
        done: false,
      }))
    );

    setTemplateItems(templateSource);
    setIsLoadTemplateModalOpen(false);
  };

  const deleteNamedTemplate = (template) => {
    Alert.alert(
      'Supprimer la liste type',
      'Supprimer "' + template.name + '" ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            if (template.id === 'legacy-template' && !namedTemplates.length) {
              setTemplateItems([]);
              setItems([]);
              setIsLoadTemplateModalOpen(false);
              return;
            }

            const nextTemplates = namedTemplates.filter((item) => item.id !== template.id);
            setNamedTemplates(nextTemplates);
            setTemplateItems(nextTemplates.length ? nextTemplates[0].items : []);

            if (!nextTemplates.length) {
              setItems([]);
              setIsLoadTemplateModalOpen(false);
            }
          },
        },
      ]
    );
  };

  const toggleDone = (id) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  };

  const removeItem = (id) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  const startEditEmoji = (product) => {
    const productKey = getProductKey(product.name);
    setEditingProduct(product);
    setEditingEmoji(emojiOverrides[productKey] || product.emoji);
  };

  const saveEditedEmoji = () => {
    if (!editingProduct) {
      return;
    }

    const trimmedEmoji = editingEmoji.trim();
    if (!trimmedEmoji) {
      return;
    }

    const productKey = getProductKey(editingProduct.name);
    setEmojiOverrides((current) => ({
      ...current,
      [productKey]: trimmedEmoji,
    }));

    setItems((current) =>
      current.map((item) =>
        item.name === editingProduct.name ? { ...item, emoji: trimmedEmoji } : item
      )
    );

    setEditingProduct(null);
    setEditingEmoji('');
  };

  const resetEditedEmoji = () => {
    if (!editingProduct) {
      return;
    }

    const productKey = getProductKey(editingProduct.name);
    const defaultEmoji = editingProduct.emoji;

    setEmojiOverrides((current) => {
      const next = { ...current };
      delete next[productKey];
      return next;
    });

    setItems((current) =>
      current.map((item) =>
        item.name === editingProduct.name ? { ...item, emoji: defaultEmoji } : item
      )
    );

    setEditingProduct(null);
    setEditingEmoji('');
  };

  const doneCount = items.filter((item) => item.done).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <Text style={styles.title}>Ma liste de courses</Text>
        <Text style={styles.subtitle}>
          {doneCount}/{items.length} articles achetes
        </Text>

        <View style={styles.templateActions}>
          <Pressable style={styles.templateButtonPrimary} onPress={openSaveTemplateModal}>
            <Text style={styles.templateButtonPrimaryText}>Enregistrer liste type</Text>
          </Pressable>
          <Pressable style={styles.templateButtonGhost} onPress={openLoadTemplateModal}>
            <Text style={styles.templateButtonGhostText}>Charger liste type</Text>
          </Pressable>
        </View>

        <View style={styles.inputCard}>
          <Pressable
            style={styles.quickAddHeader}
            onPress={() => {
              setIsQuickAddOpen((current) => !current);
              if (isCategoryMenuOpen) {
                setIsCategoryMenuOpen(false);
              }
            }}
          >
            <Text style={styles.quickAddHeaderTitle}>Ajouter en 1 clic</Text>
            <Text style={styles.quickAddHeaderArrow}>{isQuickAddOpen ? '▴' : '▾'}</Text>
          </Pressable>

          {isQuickAddOpen && (
            <>
              <View style={styles.topTabs}>
                <Pressable
                  style={[styles.topTabButton, activeTopTab === 'picker' && styles.topTabButtonActive]}
                  onPress={() => setActiveTopTab('picker')}
                >
                  <Text style={[styles.topTabText, activeTopTab === 'picker' && styles.topTabTextActive]}>
                    Produits
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.topTabButton, activeTopTab === 'create' && styles.topTabButtonActive]}
                  onPress={() => setActiveTopTab('create')}
                >
                  <Text style={[styles.topTabText, activeTopTab === 'create' && styles.topTabTextActive]}>
                    Nouveau produit
                  </Text>
                </Pressable>
              </View>

              <Pressable
                style={styles.categoryDropdown}
                onPress={() => setIsCategoryMenuOpen((current) => !current)}
              >
                <Text style={styles.categoryDropdownLabel}>{selectedCategory || 'Choisir une categorie'}</Text>
                <Text style={styles.categoryDropdownArrow}>{isCategoryMenuOpen ? '▴' : '▾'}</Text>
              </Pressable>

              {isCategoryMenuOpen && (
                <View style={styles.categoryDropdownMenu}>
                  {categories.map((category) => {
                    const active = category === selectedCategory;
                    return (
                      <Pressable
                        key={category}
                        style={[styles.categoryOption, active && styles.categoryOptionActive]}
                        onPress={() => {
                          setSelectedCategory(category);
                          setIsCategoryMenuOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.categoryOptionText,
                            active && styles.categoryOptionTextActive,
                          ]}
                        >
                          {category}
                        </Text>
                      </Pressable>
                    );
                  })}
                  <View style={styles.categoryCreateRow}>
                    <TextInput
                      style={styles.categoryCreateInput}
                      value={newCategoryName}
                      onChangeText={setNewCategoryName}
                      placeholder="Nouvelle categorie"
                    />
                    <Pressable
                      style={styles.categoryCreateButton}
                      onPress={addCustomCategory}
                    >
                      <Text style={styles.categoryCreateButtonText}>Ajouter</Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {activeTopTab === 'create' ? (
                <View style={styles.addCustomWrapper}>
                  <View style={styles.addCustomRow}>
                    <TextInput
                      style={styles.nameInput}
                      value={newProductName}
                      onChangeText={handleNewProductNameChange}
                      placeholder="Ex: Avocats"
                    />
                    <TextInput
                      style={styles.emojiInput}
                      value={newProductEmoji}
                      onChangeText={handleNewProductEmojiChange}
                      maxLength={2}
                    />
                    <Pressable style={styles.quickAddButton} onPress={addCustomProduct}>
                      <Text style={styles.quickAddButtonText}>Ajouter</Text>
                    </Pressable>
                  </View>

                  {suggestedEmojiOptions.length ? (
                    <View style={styles.suggestedEmojiRow}>
                      <Text style={styles.suggestedEmojiLabel}>Emoji suggere:</Text>
                      {suggestedEmojiOptions.map((emoji) => (
                        <Pressable
                          key={`suggestion-${emoji}`}
                          style={[
                            styles.suggestedEmojiButton,
                            emoji === newProductEmoji && styles.suggestedEmojiButtonActive,
                          ]}
                          onPress={() => applySuggestedEmoji(emoji)}
                        >
                          <Text style={styles.suggestedEmojiText}>{emoji}</Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                </View>
              ) : (
                <>
                  <Text style={styles.cardHint}>Appui court: ajouter | appui long: modifier emoji (base) ou supprimer (perso)</Text>
                  <View style={styles.presetGrid}>
                    {filteredProducts.map((product) => {
                      const productKey = getProductKey(product.name);
                      const effectiveEmoji = emojiOverrides[productKey] || product.emoji;

                      return (
                        <Pressable
                          key={`${product.category}-${product.name}`}
                          onPress={() => addPresetItem(product)}
                          onLongPress={() => {
                            if (isCustomProduct(product)) {
                              deleteCustomProduct(product);
                              return;
                            }
                            startEditEmoji(product);
                          }}
                          delayLongPress={250}
                          style={styles.presetButton}
                        >
                          <Text style={styles.presetEmoji}>{effectiveEmoji}</Text>
                          <Text style={styles.presetName}>{product.name}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}
            </>
          )}
        </View>

        <FlatList
          style={styles.shoppingList}
          data={groupedListData}
          keyExtractor={(row) => row.id}
          contentContainerStyle={[styles.listContent, { paddingBottom: bottomListSpace }]}
          ListEmptyComponent={<Text style={styles.empty}>Aucun article</Text>}
          ListFooterComponent={<View style={[styles.listFooterSpace, { height: bottomListSpace }]} />}
          renderItem={({ item: section }) => (
            <View style={styles.categorySection}>
              <Text style={styles.categoryHeader}>{section.title}</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryCarouselContent}
              >
                {section.items.map((item) => (
                  <View key={item.id} style={[styles.itemCard, item.done && styles.itemCardDone]}>
                    <Pressable
                      style={styles.itemDeleteIcon}
                      onPress={() => removeItem(item.id)}
                    >
                      <Text style={styles.itemDeleteIconText}>×</Text>
                    </Pressable>

                    <Pressable style={styles.itemCardMain} onPress={() => toggleDone(item.id)}>
                      <Text style={styles.itemCardEmoji}>{item.emoji}</Text>
                      <Text style={[styles.itemCardName, item.done && styles.itemCardNameDone]}>
                        {item.name}
                      </Text>
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}
        />
      </View>

      <Modal
        visible={isSaveTemplateModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => { setTemplateToRename(null); setTemplateNameInput(''); setIsSaveTemplateModalOpen(false); }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Pressable style={styles.modalCloseX} onPress={() => { setTemplateToRename(null); setTemplateNameInput(''); setIsSaveTemplateModalOpen(false); }}><Text style={styles.modalCloseXText}>×</Text></Pressable>
            <Text style={styles.modalTitle}>{templateToRename ? 'Renommer la liste type' : 'Enregistrer une liste type'}</Text>
            <Text style={styles.modalSubtitle}>{templateToRename ? 'Modifie le titre de la liste' : 'Donne un nom a cette liste (sinon nom du jour)'}</Text>
            <TextInput
              style={styles.modalNameInput}
              value={templateNameInput}
              onChangeText={setTemplateNameInput}
              placeholder="Ex: Liste du jour"
              autoFocus
            />
            <View style={styles.modalButtons}>
              <Pressable
                style={styles.modalButtonGhost}
                onPress={() => { setTemplateToRename(null); setTemplateNameInput(''); setIsSaveTemplateModalOpen(false); }}
              >
                <Text style={styles.modalButtonGhostText}>Annuler</Text>
              </Pressable>
              <Pressable style={styles.modalButtonPrimary} onPress={confirmSaveNamedTemplate}>
                <Text style={styles.modalButtonPrimaryText}>{templateToRename ? 'Renommer' : 'Enregistrer'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isLoadTemplateModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsLoadTemplateModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Pressable style={styles.modalCloseX} onPress={() => setIsLoadTemplateModalOpen(false)}><Text style={styles.modalCloseXText}>×</Text></Pressable>
            <Text style={styles.modalTitle}>Choisir une liste type</Text>
            <FlatList
              data={availableTemplates}
              keyExtractor={(template, index) => template.id || template.name + '-' + index}
              style={styles.templateList}
              contentContainerStyle={styles.templateListContent}
              renderItem={({ item: template }) => (
                <View style={styles.templateRow}>
                  <Pressable
                    style={styles.templateRowMain}
                    onPress={() => loadTemplateAsCurrentList(template)}
                  >
                    <Text style={styles.templateRowName}>{template.name}</Text>
                    <Text style={styles.templateRowCount}>{template.items.length} articles</Text>
                  </Pressable>
                  <Pressable
                    style={styles.templateRenameButton}
                    onPress={() => openRenameTemplateModal(template)}
                  >
                    <Text style={styles.templateRenameButtonText}>Renommer</Text>
                  </Pressable>
                  <Pressable
                    style={styles.templateDeleteButton}
                    onPress={() => deleteNamedTemplate(template)}
                  >
                    <Text style={styles.templateDeleteButtonText}>Supprimer</Text>
                  </Pressable>
                </View>
              )}
            />
            <Pressable
              style={styles.modalButtonGhost}
              onPress={() => setIsLoadTemplateModalOpen(false)}
            >
              <Text style={styles.modalButtonGhostText}>Fermer</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      <Modal
        visible={!!editingProduct}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingProduct(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Pressable style={styles.modalCloseX} onPress={() => setEditingProduct(null)}><Text style={styles.modalCloseXText}>×</Text></Pressable>
            <Text style={styles.modalTitle}>Modifier emoji</Text>
            <Text style={styles.modalSubtitle}>
              {editingProduct ? editingProduct.name : ''}
            </Text>
            <TextInput
              style={styles.modalEmojiInput}
              value={editingEmoji}
              onChangeText={setEditingEmoji}
              maxLength={2}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <Pressable style={styles.modalButtonGhost} onPress={resetEditedEmoji}>
                <Text style={styles.modalButtonGhostText}>Reinitialiser</Text>
              </Pressable>
              <Pressable
                style={styles.modalButtonGhost}
                onPress={() => setEditingProduct(null)}
              >
                <Text style={styles.modalButtonGhostText}>Annuler</Text>
              </Pressable>
              <Pressable style={styles.modalButtonPrimary} onPress={saveEditedEmoji}>
                <Text style={styles.modalButtonPrimaryText}>Enregistrer</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f7fb',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#12223a',
  },
  subtitle: {
    marginTop: 4,
    color: '#4f607a',
    marginBottom: 10,
  },
  templateActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  templateButtonPrimary: {
    flex: 1,
    backgroundColor: '#1f6feb',
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
  },
  templateButtonPrimaryText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  templateButtonGhost: {
    flex: 1,
    backgroundColor: '#eef2f7',
    borderRadius: 8,
    paddingVertical: 9,
    alignItems: 'center',
  },
  templateButtonGhostText: {
    color: '#334155',
    fontWeight: '700',
    fontSize: 12,
  },
  inputCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  quickAddHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quickAddHeaderTitle: {
    color: '#1d2a3f',
    fontSize: 15,
    fontWeight: '800',
  },
  quickAddHeaderArrow: {
    color: '#60708a',
    fontSize: 14,
  },
  topTabs: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    marginBottom: 10,
  },
  topTabButton: {
    flex: 1,
    backgroundColor: '#eef2f7',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  topTabButtonActive: {
    backgroundColor: '#1f6feb',
  },
  topTabText: {
    color: '#334155',
    fontWeight: '700',
    fontSize: 12,
  },
  topTabTextActive: {
    color: '#fff',
  },
  categoryDropdown: {
    borderWidth: 1,
    borderColor: '#d9e1ec',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryDropdownLabel: {
    color: '#1d2a3f',
    fontSize: 15,
    fontWeight: '600',
  },
  categoryDropdownArrow: {
    color: '#60708a',
    fontSize: 14,
  },
  categoryDropdownMenu: {
    borderWidth: 1,
    borderColor: '#d9e1ec',
    borderRadius: 10,
    backgroundColor: '#fff',
    marginBottom: 10,
    overflow: 'hidden',
  },
  categoryOption: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  categoryOptionActive: {
    backgroundColor: '#e9f1ff',
  },
  categoryOptionText: {
    color: '#334155',
    fontSize: 14,
  },
  categoryOptionTextActive: {
    color: '#0b4ecf',
    fontWeight: '700',
  },
  categoryCreateRow: {
    borderTopWidth: 1,
    borderTopColor: '#d9e1ec',
    padding: 8,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  categoryCreateInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d9e1ec',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#1d2a3f',
  },
  categoryCreateButton: {
    backgroundColor: '#1f6feb',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  categoryCreateButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  cardHint: {
    color: '#60708a',
    fontSize: 12,
    marginBottom: 10,
  },
  addCustomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addCustomWrapper: {
    gap: 8,
  },
  nameInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d9e1ec',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#1d2a3f',
  },
  emojiInput: {
    width: 52,
    borderWidth: 1,
    borderColor: '#d9e1ec',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 20,
    paddingVertical: 4,
  },
  quickAddButton: {
    backgroundColor: '#1f6feb',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  quickAddButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  suggestedEmojiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  suggestedEmojiLabel: {
    color: '#60708a',
    fontSize: 12,
    marginRight: 2,
  },
  suggestedEmojiButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#d9e1ec',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  suggestedEmojiButtonActive: {
    borderColor: '#1f6feb',
    backgroundColor: '#e9f1ff',
  },
  suggestedEmojiText: {
    fontSize: 18,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetButton: {
    width: '23%',
    minWidth: 72,
    borderWidth: 1,
    borderColor: '#d9e1ec',
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  presetEmoji: {
    fontSize: 20,
    marginBottom: 2,
  },
  presetName: {
    fontSize: 12,
    color: '#1d2a3f',
    textAlign: 'center',
    paddingHorizontal: 2,
  },
  shoppingList: {
    marginBottom: 20,
  },
  listContent: {
    paddingTop: 14,
    paddingBottom: 10,
    gap: 10,
  },
  listFooterSpace: {},
  categoryHeader: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 6,
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  empty: {
    color: '#60708a',
    textAlign: 'center',
    marginTop: 24,
  },
  categorySection: {
    gap: 8,
  },
  categoryCarouselContent: {
    paddingRight: 8,
    gap: 10,
  },
  itemCard: {
    width: 142,
    height: 142,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#d9e1ec',
    padding: 10,
    position: 'relative',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  itemCardDone: {
    backgroundColor: '#eef2f7',
    borderColor: '#c9d5e6',
    opacity: 0.58,
  },
  itemCardMain: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 12,
  },
  itemCardEmoji: {
    fontSize: 34,
    marginBottom: 8,
  },
  itemCardName: {
    fontSize: 14,
    color: '#1d2a3f',
    textAlign: 'center',
    fontWeight: '600',
  },
  itemCardNameDone: {
    textDecorationLine: 'line-through',
    color: '#6f7f97',
  },
  itemDeleteIcon: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffe8e8',
    zIndex: 2,
  },
  itemDeleteIconText: {
    color: '#b42318',
    fontSize: 16,
    lineHeight: 16,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(9, 20, 40, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1d2a3f',
  },
  modalSubtitle: {
    color: '#60708a',
    marginTop: 2,
    marginBottom: 10,
  },
  modalNameInput: {
    borderWidth: 1,
    borderColor: '#d9e1ec',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    color: '#1d2a3f',
  },
  templateList: {
    maxHeight: 260,
    marginBottom: 10,
  },
  templateListContent: {
    gap: 8,
  },
  templateRow: {
    borderWidth: 1,
    borderColor: '#d9e1ec',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f8fafc',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  templateRowMain: {
    flex: 1,
  },
  templateRowName: {
    color: '#1d2a3f',
    fontWeight: '700',
    fontSize: 14,
  },
  templateRowCount: {
    color: '#60708a',
    marginTop: 2,
    fontSize: 12,
  },
  templateRenameButton: {
    backgroundColor: '#e9f1ff',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  templateRenameButtonText: {
    color: '#0b4ecf',
    fontWeight: '700',
    fontSize: 12,
  },
  templateDeleteButton: {
    backgroundColor: '#ffe8e8',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  templateDeleteButtonText: {
    color: '#b42318',
    fontWeight: '700',
    fontSize: 12,
  },
  modalEmojiInput: {
    borderWidth: 1,
    borderColor: '#d9e1ec',
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 30,
    paddingVertical: 8,
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  modalCloseX: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#eef2f7',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  modalCloseXText: {
    color: '#364152',
    fontSize: 24,
    lineHeight: 24,
    fontWeight: '700',
  },
  modalButtonGhost: {
    flex: 1,
    backgroundColor: '#f2f4f8',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  modalButtonGhostText: {
    color: '#364152',
    fontWeight: '700',
    fontSize: 12,
  },
  modalButtonPrimary: {
    flex: 1,
    backgroundColor: '#1f6feb',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  modalButtonPrimaryText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
});







































