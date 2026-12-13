import { PageFrame } from "@/components/app-header";
import { SkillsEditor } from "@/components/skills-editor";

export default function SkillsPage() {
  return (
    <PageFrame
      description="Los cambios aquí se usarán en los próximos personajes."
      eyebrow="Datos del investigador"
      title="Habilidades"
    >
      <SkillsEditor />
    </PageFrame>
  );
}
