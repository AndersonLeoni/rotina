import { AppPage, EmptyState, PageHeader, StorageStatus } from "@/components/ritmo-ui";
import { CourseRoadmap } from "@/components/course-roadmap";
import { FutureMap } from "@/components/future-map";
import { LegacyCourseHistory } from "@/components/legacy-course-history";
import { useTracker } from "@/lib/tracker-store";

export default function RoadmapScreen() {
  const { storageReady, loadError } = useTracker();
  if (!storageReady) {
    return <AppPage>
      <PageHeader eyebrow="seu próximo checkpoint" title="Roadmap" />
      <EmptyState icon={loadError ? "database-alert" : "database-sync-outline"} title={loadError ? "Registros indisponíveis" : "Carregando trilhas"} message={loadError ?? "Aguarde enquanto seus check-ins são recuperados."} />
    </AppPage>;
  }

  return (
    <AppPage>
      <PageHeader eyebrow="formação em movimento" title="Roadmap" subtitle="Uma trilha para cada curso. Seus check-ins fazem o caminho avançar." />
      <StorageStatus />
      <CourseRoadmap />
      <FutureMap />
      <LegacyCourseHistory />
    </AppPage>
  );
}
