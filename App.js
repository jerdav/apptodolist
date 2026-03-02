import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  ScrollView,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BASE_PRODUCTS,
  EMOJI_HINTS,
  STORAGE_CATEGORIES_KEY,
  STORAGE_EMOJI_OVERRIDES_KEY,
  STORAGE_KEY,
  STORAGE_PRODUCTS_KEY,
  STORAGE_TEMPLATE_KEY,
  STORAGE_TEMPLATES_KEY,
} from './src/constants';
import { createId, getProductKey, normalizeForSearch } from './src/utils';
import styles from './src/styles';
import SaveTemplateModal from './src/components/SaveTemplateModal';
import LoadTemplateModal from './src/components/LoadTemplateModal';
import EmojiEditModal from './src/components/EmojiEditModal';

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

      <SaveTemplateModal
        visible={isSaveTemplateModalOpen}
        templateToRename={templateToRename}
        templateNameInput={templateNameInput}
        onChangeName={setTemplateNameInput}
        onClose={() => {
          setTemplateToRename(null);
          setTemplateNameInput('');
          setIsSaveTemplateModalOpen(false);
        }}
        onConfirm={confirmSaveNamedTemplate}
      />

      <LoadTemplateModal
        visible={isLoadTemplateModalOpen}
        templates={availableTemplates}
        onClose={() => setIsLoadTemplateModalOpen(false)}
        onLoad={loadTemplateAsCurrentList}
        onRename={openRenameTemplateModal}
        onDelete={deleteNamedTemplate}
      />

      <EmojiEditModal
        visible={!!editingProduct}
        editingProduct={editingProduct}
        editingEmoji={editingEmoji}
        onChangeEmoji={setEditingEmoji}
        onClose={() => setEditingProduct(null)}
        onReset={resetEditedEmoji}
        onSave={saveEditedEmoji}
      />
    </SafeAreaView>
  );
}

