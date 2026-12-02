import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";

const COVER_FOLDER = "ritmo-book-covers/";
const coverDirectory = () => FileSystem.documentDirectory ? `${FileSystem.documentDirectory}${COVER_FOLDER}` : null;

export async function pickAndStoreBookCover(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [3, 4],
    quality: 0.72,
    selectionLimit: 1,
  });
  if (result.canceled || !result.assets[0]) return null;
  const asset = result.assets[0];
  const directory = coverDirectory();
  if (!directory) throw new Error("O armazenamento de capas está disponível no app instalado.");
  const info = await FileSystem.getInfoAsync(directory);
  if (!info.exists) await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
  const extensionFromName = asset.fileName?.split(".").pop()?.toLowerCase();
  const extension = extensionFromName && ["jpg", "jpeg", "png", "webp"].includes(extensionFromName) ? extensionFromName : "jpg";
  const target = `${directory}cover-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
  await FileSystem.copyAsync({ from: asset.uri, to: target });
  return target;
}

export async function deleteBookCover(uri: string | undefined) {
  const directory = coverDirectory();
  if (!uri || !directory || !uri.startsWith(directory)) return;
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (info.exists) await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {
    // Arquivo já removido pelo sistema: não bloqueia a edição do livro.
  }
}
