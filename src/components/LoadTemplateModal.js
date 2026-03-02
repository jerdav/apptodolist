import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import styles from '../styles';

export default function LoadTemplateModal({
  visible,
  templates,
  onClose,
  onLoad,
  onRename,
  onDelete,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <Pressable style={styles.modalCloseX} onPress={onClose}>
            <Text style={styles.modalCloseXText}>×</Text>
          </Pressable>
          <Text style={styles.modalTitle}>Choisir une liste type</Text>
          <FlatList
            data={templates}
            keyExtractor={(template, index) => template.id || template.name + '-' + index}
            style={styles.templateList}
            contentContainerStyle={styles.templateListContent}
            renderItem={({ item: template }) => (
              <View style={styles.templateRow}>
                <Pressable
                  style={styles.templateRowMain}
                  onPress={() => onLoad(template)}
                >
                  <Text style={styles.templateRowName}>{template.name}</Text>
                  <Text style={styles.templateRowCount}>{template.items.length} articles</Text>
                </Pressable>
                <Pressable
                  style={styles.templateRenameButton}
                  onPress={() => onRename(template)}
                  accessibilityLabel="Renommer la liste"
                >
                  <Text style={styles.templateRenameButtonText}>✎</Text>
                </Pressable>
                <Pressable
                  style={styles.templateDeleteButton}
                  onPress={() => onDelete(template)}
                  accessibilityLabel="Supprimer la liste"
                >
                  <Text style={styles.templateDeleteButtonText}>🗑</Text>
                </Pressable>
              </View>
            )}
          />
          <Pressable style={styles.modalButtonGhost} onPress={onClose}>
            <Text style={styles.modalButtonGhostText}>Fermer</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
