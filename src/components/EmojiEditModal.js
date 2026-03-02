import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import styles from '../styles';

export default function EmojiEditModal({
  visible,
  editingProduct,
  editingEmoji,
  onChangeEmoji,
  onClose,
  onReset,
  onSave,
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
          <Text style={styles.modalTitle}>Modifier emoji</Text>
          <Text style={styles.modalSubtitle}>{editingProduct ? editingProduct.name : ''}</Text>
          <TextInput
            style={styles.modalEmojiInput}
            value={editingEmoji}
            onChangeText={onChangeEmoji}
            maxLength={2}
            autoFocus
          />
          <View style={styles.modalButtons}>
            <Pressable style={styles.modalButtonGhost} onPress={onReset}>
              <Text style={styles.modalButtonGhostText}>Reinitialiser</Text>
            </Pressable>
            <Pressable style={styles.modalButtonGhost} onPress={onClose}>
              <Text style={styles.modalButtonGhostText}>Annuler</Text>
            </Pressable>
            <Pressable style={styles.modalButtonPrimary} onPress={onSave}>
              <Text style={styles.modalButtonPrimaryText}>Enregistrer</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
