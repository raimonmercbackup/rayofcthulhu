import { PageFrame } from "@/components/app-header";
import { OccupationsEditor } from "@/components/occupations-editor";

export default function OccupationsPage() {
  return (
    <PageFrame
      description="Las fórmulas, los rangos de crédito y las habilidades disponibles se usan al crear personajes."
      eyebrow="Datos del investigador"
      title="Profesiones"
    >
      <OccupationsEditor />
    </PageFrame>
  );
}
