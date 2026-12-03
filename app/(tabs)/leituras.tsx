import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { AppPage, COLORS, EmptyState, PageHeader, SectionTitle, StorageStatus, Surface } from "@/components/ritmo-ui";
import { GamificationCard } from "@/components/gamification-card";
import { deleteBookCover, pickAndStoreBookCover } from "@/lib/book-cover-storage";
import { useTracker, type LibraryItem, type LibraryStatus, type LibraryType } from "@/lib/tracker-store";

const TYPES: LibraryType[] = ["Livro", "Série", "Filme", "Podcast"];
const STATUSES: LibraryStatus[] = ["Na lista", "Em andamento", "Pausado", "Concluído"];
const TYPE_META: Record<LibraryType, { icon: string; creator: string }> = {
  Livro: { icon: "book-open-page-variant", creator: "Autor (opcional)" },
  Série: { icon: "television", creator: "Criador / canal (opcional)" },
  Filme: { icon: "movie-open", creator: "Direção / criador (opcional)" },
  Podcast: { icon: "podcast", creator: "Apresentador / criador (opcional)" },
};
const today = () => { const date = new Date(); return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`; };
function toIso(value: string) {
  const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  const date = new Date(+match[3], +match[2] - 1, +match[1]);
  return date.getFullYear() === +match[3] && date.getMonth() === +match[2] - 1 && date.getDate() === +match[1] ? `${match[3]}-${match[2]}-${match[1]}` : null;
}
function fromIso(value: string) { return value ? `${value.slice(8, 10)}/${value.slice(5, 7)}/${value.slice(0, 4)}` : ""; }

export default function BibliotecaScreen() {
  const { storageReady, loadError, books, gameStats, addBook, updateBook, removeBook } = useTracker();
  const [typeFilter, setTypeFilter] = useState<LibraryType | "Todos">("Todos");
  const [open, setOpen] = useState(false);
  const [id, setId] = useState("");
  const [type, setType] = useState<LibraryType>("Livro");
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [start, setStart] = useState(today());
  const [end, setEnd] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<LibraryStatus>("Em andamento");
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [coverUri, setCoverUri] = useState("");
  const [originalCoverUri, setOriginalCoverUri] = useState("");

  const clearForm = (preserveCover = false) => {
    if (!preserveCover && coverUri && coverUri !== originalCoverUri) void deleteBookCover(coverUri);
    setId(""); setType("Livro"); setTitle(""); setAuthor(""); setStart(today()); setEnd(""); setNotes("");
    setStatus("Em andamento"); setError(""); setConfirmDelete(false); setCoverUri(""); setOriginalCoverUri(""); setOpen(false);
  };
  const newItem = () => { clearForm(); setOpen(true); };
  const editItem = (item: LibraryItem) => {
    setId(item.id); setType(item.type ?? "Livro"); setTitle(item.title); setAuthor(item.author); setStart(fromIso(item.startedAt));
    setEnd(fromIso(item.finishedAt)); setNotes(item.notes); setStatus(item.status); setError(""); setConfirmDelete(false);
    setCoverUri(item.coverUri ?? ""); setOriginalCoverUri(item.coverUri ?? ""); setOpen(true);
  };
  const chooseCover = async () => {
    try {
      const uri = await pickAndStoreBookCover();
      if (uri) {
        if (coverUri && coverUri !== originalCoverUri) void deleteBookCover(coverUri);
        setCoverUri(uri);
      }
    } catch {
      setError("Não foi possível carregar esta imagem. Tente outra ou continue sem capa.");
    }
  };
  const save = () => {
    const startIso = toIso(start);
    const endIso = end.trim() ? toIso(end) : "";
    if (!title.trim()) { setError("Informe um título para este conteúdo."); return; }
    if (!startIso) { setError("Use uma data de início válida no formato DD/MM/AAAA."); return; }
    if (end.trim() && !endIso) { setError("A data de conclusão precisa ser válida."); return; }
    if (endIso && endIso < startIso) { setError("A data de conclusão não pode ser anterior à inicial."); return; }
    const value = { type, title: title.trim(), author: author.trim(), startedAt: startIso, finishedAt: endIso ?? "", status, notes, coverUri };
    if (id) updateBook(id, value);
    else addBook({ id: `library-${Date.now()}`, ...value });
    if (originalCoverUri && originalCoverUri !== coverUri) void deleteBookCover(originalCoverUri);
    clearForm(true);
  };

  if (!storageReady) return <AppPage><PageHeader eyebrow="sua coleção pessoal" title="Biblioteca" /><EmptyState icon={loadError ? "database-alert" : "database-sync-outline"} title={loadError ? "Registros indisponíveis" : "Carregando biblioteca"} message={loadError ?? "Recuperando seus registros."} /></AppPage>;

  const visible = books.filter((item) => typeFilter === "Todos" || item.type === typeFilter);
  const sections: { title: string; items: LibraryItem[] }[] = [
    { title: "Em andamento", items: visible.filter((item) => item.status === "Em andamento") },
    { title: "Na lista e pausados", items: visible.filter((item) => item.status === "Na lista" || item.status === "Pausado") },
    { title: "Concluídos", items: visible.filter((item) => item.status === "Concluído") },
  ];
  const itemCard = (item: LibraryItem) => {
    const done = item.status === "Concluído";
    const stateText = done ? `concluído ${fromIso(item.finishedAt)}` : item.status === "Na lista" ? "na lista" : item.status === "Pausado" ? `pausado · início ${fromIso(item.startedAt)}` : `início ${fromIso(item.startedAt)}`;
    return <Pressable key={item.id} onPress={() => editItem(item)}><Surface style={s.item}>
      {item.coverUri ? <Image source={{ uri: item.coverUri }} accessibilityLabel={`Capa de ${item.title}`} style={s.cover} /> : <View style={[s.itemIcon, done && s.itemIconDone]}><MaterialCommunityIcons name={TYPE_META[item.type].icon as never} size={20} color={done ? COLORS.mint : COLORS.cyan} /></View>}
      <View style={s.itemCopy}><View style={s.itemTop}><Text style={s.typeLabel}>{item.type.toUpperCase()}</Text><Text style={[s.statusTag, done && s.statusTagDone]}>{item.status}</Text></View><Text style={s.itemTitle}>{item.title}</Text><Text style={s.meta}>{item.author || "Criador não informado"} · {stateText}</Text>{item.notes ? <Text numberOfLines={2} style={s.notes}>{item.notes}</Text> : null}</View>
      <MaterialCommunityIcons name="chevron-right" size={20} color={COLORS.muted} />
    </Surface></Pressable>;
  };

  return (
    <AppPage>
      <PageHeader eyebrow="livros, telas e boas ideias" title="Biblioteca" subtitle="Acompanhe o que você lê, assiste e ouve." right={<Pressable accessibilityRole="button" onPress={newItem} style={s.add}><MaterialCommunityIcons name="plus" size={19} color={COLORS.ink} /><Text style={s.addText}>Adicionar</Text></Pressable>} />
      <StorageStatus />
      <GamificationCard stats={gameStats} />
      <View style={s.filters}>{(["Todos", ...TYPES] as const).map((value) => <Pressable key={value} onPress={() => setTypeFilter(value)} style={[s.filter, typeFilter === value && s.filterActive]}><Text style={[s.filterText, typeFilter === value && s.filterTextActive]}>{value}</Text></Pressable>)}</View>
      {sections.map((section) => section.items.length ? <View key={section.title} style={s.section}><SectionTitle title={section.title} detail={`${section.items.length} ${section.items.length === 1 ? "item" : "itens"}`} />{section.items.map(itemCard)}</View> : null)}
      {visible.length === 0 ? <EmptyState icon="bookshelf" title="Sua coleção começa aqui" message="Cadastre um livro, série, filme ou podcast para guardar o progresso, a capa e as anotações." /> : null}

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => clearForm()}>
        <View style={s.overlay}><View style={s.dialog}>
          <Text style={s.modalTitle}>{id ? "Editar conteúdo" : "Adicionar à biblioteca"}</Text>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.formFields}>
            <Text style={s.label}>TIPO DE CONTEÚDO</Text>
            <View style={s.row}>{TYPES.map((value) => <Pressable key={value} onPress={() => setType(value)} style={[s.typeChoice, type === value && s.typeChoiceActive]}><MaterialCommunityIcons name={TYPE_META[value].icon as never} size={14} color={type === value ? COLORS.ink : COLORS.muted} /><Text style={[s.statusText, type === value && s.typeChoiceTextActive]}>{value}</Text></Pressable>)}</View>
            <View style={s.coverPicker}>{coverUri ? <Image source={{ uri: coverUri }} style={s.coverPreview} /> : <View style={s.coverPlaceholder}><MaterialCommunityIcons name="image-plus" size={22} color={COLORS.cyan} /></View>}<Pressable onPress={chooseCover} style={s.coverCopy}><Text style={s.itemTitle}>{coverUri ? "Capa selecionada" : "Adicionar capa"}</Text><Text style={s.meta}>Imagem da galeria · opcional</Text></Pressable>{coverUri ? <Pressable accessibilityRole="button" accessibilityLabel="Remover capa" onPress={() => { if (coverUri !== originalCoverUri) void deleteBookCover(coverUri); setCoverUri(""); }}><MaterialCommunityIcons name="close-circle" size={20} color={COLORS.muted} /></Pressable> : null}</View>
            <Text style={s.label}>TÍTULO</Text><TextInput value={title} onChangeText={setTitle} placeholder={`Nome do ${type.toLowerCase()}`} placeholderTextColor={COLORS.muted} style={s.input} />
            <Text style={s.label}>{TYPE_META[type].creator.toUpperCase()}</Text><TextInput value={author} onChangeText={setAuthor} placeholder="Nome" placeholderTextColor={COLORS.muted} style={s.input} />
            <View style={s.row}><View style={s.flex}><Text style={s.label}>INÍCIO</Text><TextInput value={start} onChangeText={setStart} placeholder="DD/MM/AAAA" placeholderTextColor={COLORS.muted} style={s.input} /></View><View style={s.flex}><Text style={s.label}>CONCLUSÃO (OPCIONAL)</Text><TextInput value={end} onChangeText={setEnd} placeholder="DD/MM/AAAA" placeholderTextColor={COLORS.muted} style={s.input} /></View></View>
            <Text style={s.label}>STATUS</Text><View style={s.row}>{STATUSES.map((value) => <Pressable key={value} onPress={() => { setStatus(value); if (value === "Concluído" && !end) setEnd(today()); }} style={[s.status, status === value && s.statusActive]}><Text style={[s.statusText, status === value && s.statusTextActive]}>{value}</Text></Pressable>)}</View>
            <Text style={s.label}>ANOTAÇÕES</Text><TextInput multiline value={notes} onChangeText={setNotes} placeholder="Ideias, citações e aprendizados…" placeholderTextColor={COLORS.muted} style={[s.input, s.multiline]} />
            {error ? <Text style={s.error}>{error}</Text> : null}
            <View style={s.actions}>{id ? <Pressable onPress={() => setConfirmDelete(true)}><Text style={s.delete}>Excluir</Text></Pressable> : null}<View style={{ flex: 1 }} /><Pressable onPress={() => clearForm()}><Text style={s.cancel}>Cancelar</Text></Pressable><Pressable onPress={save} style={s.save}><Text style={s.saveText}>Salvar</Text></Pressable></View>
            {confirmDelete ? <View style={s.confirm}><Text style={s.error}>Excluir este conteúdo e suas anotações?</Text><Pressable onPress={() => setConfirmDelete(false)}><Text style={s.cancel}>Manter</Text></Pressable><Pressable onPress={() => { removeBook(id); if (coverUri) void deleteBookCover(coverUri); if (originalCoverUri !== coverUri) void deleteBookCover(originalCoverUri); clearForm(true); }}><Text style={s.delete}>Excluir</Text></Pressable></View> : null}
          </ScrollView>
        </View></View>
      </Modal>
    </AppPage>
  );
}

const s = StyleSheet.create({
  add: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: COLORS.cyan, paddingHorizontal: 11, paddingVertical: 9, borderRadius: 13 }, addText: { color: COLORS.ink, fontSize: 10, fontWeight: "900" },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 6 }, filter: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 11, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.line }, filterActive: { backgroundColor: COLORS.cyan, borderColor: COLORS.cyan }, filterText: { color: COLORS.muted, fontSize: 9, fontWeight: "800" }, filterTextActive: { color: COLORS.ink },
  section: { gap: 10 }, item: { flexDirection: "row", alignItems: "center", gap: 10 }, cover: { width: 47, height: 62, borderRadius: 9, backgroundColor: COLORS.paper }, itemIcon: { width: 44, height: 50, borderRadius: 14, backgroundColor: "#43C7F122", alignItems: "center", justifyContent: "center" }, itemIconDone: { backgroundColor: "#74E0A022" }, itemCopy: { flex: 1, gap: 3 }, itemTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 5 }, typeLabel: { color: COLORS.cyan, fontSize: 7, fontWeight: "900", letterSpacing: 0.8 }, statusTag: { color: COLORS.muted, fontSize: 8, fontWeight: "800" }, statusTagDone: { color: COLORS.mint }, itemTitle: { color: COLORS.text, fontSize: 13, fontWeight: "800" }, meta: { color: COLORS.muted, fontSize: 9, lineHeight: 13 }, notes: { color: COLORS.text, fontSize: 10, lineHeight: 14 },
  overlay: { flex: 1, backgroundColor: "#070A16CC", justifyContent: "center", padding: 13 }, dialog: { maxHeight: "92%", backgroundColor: COLORS.card, borderRadius: 22, padding: 17, borderWidth: 1, borderColor: COLORS.line, gap: 7 }, modalTitle: { fontSize: 19, fontWeight: "900", color: COLORS.text, marginBottom: 2 }, formFields: { gap: 8, paddingBottom: 4 }, coverPicker: { flexDirection: "row", alignItems: "center", gap: 9, padding: 8, borderRadius: 13, backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line }, coverCopy: { flex: 1, gap: 2 }, coverPreview: { width: 42, height: 55, borderRadius: 7 }, coverPlaceholder: { width: 42, height: 55, borderRadius: 8, backgroundColor: "#43C7F122", alignItems: "center", justifyContent: "center" }, label: { fontSize: 8, fontWeight: "900", letterSpacing: 0.8, color: COLORS.muted, marginTop: 3 }, input: { borderRadius: 11, borderWidth: 1, borderColor: COLORS.line, backgroundColor: COLORS.paper, padding: 10, color: COLORS.text, fontSize: 11 }, row: { flexDirection: "row", gap: 6 }, flex: { flex: 1, gap: 4 }, typeChoice: { flex: 1, minHeight: 36, paddingHorizontal: 5, borderRadius: 10, backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 3 }, typeChoiceActive: { backgroundColor: COLORS.cyan, borderColor: COLORS.cyan }, typeChoiceTextActive: { color: COLORS.ink }, status: { flex: 1, alignItems: "center", padding: 7, borderRadius: 9, backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line }, statusActive: { backgroundColor: COLORS.cyan, borderColor: COLORS.cyan }, statusText: { color: COLORS.muted, fontSize: 8, fontWeight: "800", textAlign: "center" }, statusTextActive: { color: COLORS.ink }, multiline: { minHeight: 70, textAlignVertical: "top" }, actions: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 }, delete: { color: "#FF8495", fontWeight: "800", fontSize: 10, padding: 6 }, cancel: { color: COLORS.muted, fontWeight: "800", fontSize: 10, padding: 7 }, save: { backgroundColor: COLORS.cyan, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 9 }, saveText: { color: COLORS.ink, fontWeight: "900", fontSize: 10 }, error: { color: "#FF8495", fontSize: 10 }, confirm: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 5, borderTopWidth: 1, borderTopColor: COLORS.line, paddingTop: 7 },
});
