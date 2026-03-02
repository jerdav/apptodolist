import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import styles from '../styles';

export default function SaveTemplateModal({
  visible,
  templateToRename,
  templateNameInput,
  onChangeName,
  onClose,
  onConfirm,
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
          <Text style={styles.modalTitle}>
            {templateToRename ? 'Renommer la liste type' : 'Enregistrer une liste type'}
          </Text>
          <Text style={styles.modalSubtitle}>
            {templateToRename
              ? 'Modifie le titre de la liste'
              : 'Donne un nom a cette liste (sinon nom du jour)'}
          </Text>
          <TextInput
            style={styles.modalNameInput}
            value={templateNameInput}
            onChangeText={onChangeName}
            placeholder="Ex: Liste du jour"
            autoFocus
          />
          <View style={styles.modalButtons}>
            <Pressable style={styles.modalButtonGhost} onPress={onClose}>
              <Text style={styles.modalButtonGhostText}>Annuler</Text>
            </Pressable>
            <Pressable style={styles.modalButtonPrimary} onPress={onConfirm}>
              <Text style={styles.modalButtonPrimaryText}>
                {templateToRename ? 'Renommer' : 'Enregistrer'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
