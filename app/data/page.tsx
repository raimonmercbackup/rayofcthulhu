import Link from "next/link";
import { BriefcaseBusiness, BookOpenText, CalendarDays, ScrollText, UsersRound } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFrame } from "@/components/app-header";

const dataSections = [
  {
    href: "/campaigns",
    title: "Campañas",
    description: "Consulta y administra tus campañas e historias.",
    icon: ScrollText,
  },
  {
    href: "/games",
    title: "Partidas",
    description: "Consulta las partidas de tus campañas.",
    icon: CalendarDays,
  },
  {
    href: "/characters",
    title: "Personajes",
    description: "Consulta los investigadores de tu archivo.",
    icon: UsersRound,
  },
  {
    href: "/skills",
    title: "Habilidades",
    description: "Añade, modifica o elimina habilidades y sus valores base.",
    icon: BookOpenText,
  },
  {
    href: "/occupations",
    title: "Profesiones",
    description: "Edita las profesiones, sus fórmulas y habilidades disponibles.",
    icon: BriefcaseBusiness,
  },
];

export default function DataPage() {
  return (
    <PageFrame
      description="Accede a las colecciones y reglas disponibles en el archivo."
      eyebrow="Archivo"
      title="Datos"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {dataSections.map(({ description, href, icon: Icon, title }) => (
          <Link href={href} key={href}>
            <Card className="h-full border-white/10 bg-white/[0.03] transition-colors hover:border-emerald-200/30 hover:bg-white/[0.05]">
              <CardHeader>
                <Icon aria-hidden="true" className="size-5 text-emerald-200" />
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </PageFrame>
  );
}
