const skillNameTranslations: Record<string, string> = {
  Acting: "Actuación",
  "Animal Handling": "Trato con animales",
  Anthropology: "Antropología",
  Appraise: "Tasación",
  Archaeology: "Arqueología",
  Artillery: "Artillería",
  Astronomy: "Astronomía",
  Axe: "Hacha",
  Barber: "Barbería",
  Biology: "Biología",
  Botany: "Botánica",
  Bow: "Arco",
  Brawl: "Pelea",
  Carpenter: "Carpintería",
  Chainsaw: "Motosierra",
  Charm: "Encanto",
  Chemistry: "Química",
  Climb: "Trepar",
  Cobbler: "Zapatería",
  "Computer Use": "Informática",
  Cook: "Cocina",
  "Credit Rating": "Crédito",
  Cryptography: "Criptografía",
  "Cthulhu Mythos": "Mitos de Cthulhu",
  Dancer: "Bailarín",
  Dancing: "Baile",
  Demolitions: "Demoliciones",
  Disguise: "Disfraz",
  Diving: "Buceo",
  Dodge: "Esquivar",
  "Dream Lore": "Conocimiento de los sueños",
  "Drive Auto": "Conducir automóvil",
  "Electrical Repair": "Reparación eléctrica",
  Electronics: "Electrónica",
  Engineering: "Ingeniería",
  Farming: "Agricultura",
  "Fast Talk": "Labia",
  "Fine Art": "Bellas artes",
  "First Aid": "Primeros auxilios",
  Flail: "Mangual",
  Flamethrower: "Lanzallamas",
  Forensics: "Ciencias forenses",
  Forgery: "Falsificación",
  Garrote: "Garrote",
  Geology: "Geología",
  Handgun: "Armas cortas",
  "Heavy Weapons": "Armas pesadas",
  History: "Historia",
  Hypnosis: "Hipnosis",
  Instrument: "Instrumento musical",
  Intimidate: "Intimidar",
  Jump: "Saltar",
  "Language (Latin)": "Idioma (latín)",
  "Language (Other)": "Idioma (otro)",
  "Language (Own)": "Idioma (propio)",
  Law: "Derecho",
  "Library Use": "Uso de bibliotecas",
  Listen: "Escuchar",
  Literature: "Literatura",
  Locksmith: "Cerrajería",
  "Machine Gun": "Ametralladora",
  Mathematics: "Matemáticas",
  "Mechanical Repair": "Reparación mecánica",
  Medicine: "Medicina",
  Meteorology: "Meteorología",
  "Morris Dancer": "Baile Morris",
  "Natural World": "Mundo natural",
  Navigate: "Navegación",
  "Necronomican (Histor of) Lore": "Historia del Necronomicón",
  Occult: "Ocultismo",
  "Opera Singer": "Cantante de ópera",
  "Operate Heavy Machinery": "Manejo de maquinaria pesada",
  "Painter & Decorator": "Pintura y decoración",
  Persuade: "Persuasión",
  Pharmacy: "Farmacia",
  Photographer: "Fotógrafo",
  Photography: "Fotografía",
  Physics: "Física",
  "Pilot (Aircraft)": "Pilotar (aeronave)",
  "Pilot (Boat)": "Pilotar (barco)",
  Potter: "Alfarería",
  Psychoanalysis: "Psicoanálisis",
  Psychology: "Psicología",
  "Read Lips": "Leer los labios",
  Ride: "Montar",
  "Rifle/Shotgun": "Rifle/escopeta",
  Science: "Ciencia",
  Sculptor: "Escultura",
  "Sleight of Hand": "Juego de manos",
  Spear: "Lanza",
  "Spot Hidden": "Descubrir",
  Stealth: "Sigilo",
  "Submachine Gun": "Subfusil",
  "Survival (Alpine)": "Supervivencia (alpina)",
  "Survival (Arctic)": "Supervivencia (ártica)",
  "Survival (Desert)": "Supervivencia (desierto)",
  "Survival (Jungle)": "Supervivencia (selva)",
  "Survival (Sea)": "Supervivencia (mar)",
  Swim: "Nadar",
  Sword: "Espada",
  "Technical Drawing": "Dibujo técnico",
  Throw: "Lanzar",
  Track: "Rastrear",
  "UFO Lore": "Conocimiento de ovnis",
  "Vampire Lore": "Conocimiento de vampiros",
  "Werewolf Lore": "Conocimiento de hombres lobo",
  Whip: "Látigo",
  Woodwork: "Trabajo de la madera",
  Writer: "Escritura",
  "Yaddithian Lore": "Conocimiento de Yaddith",
  Zoology: "Zoología",
  Accounting: "Contabilidad",
  "Art/Craft": "Arte y oficio",
  Fighting: "Lucha",
  Firearms: "Armas de fuego",
  Survival: "Supervivencia",
  Typing: "Mecanografía",
  "Short Hand": "Taquigrafía",
};

const skillAliases: Record<string, string> = {
  Art: "Arte",
  Elecronic: "Electrónica",
  "Natual World": "Mundo natural",
};

const occupationNameTranslations: Record<string, string> = {
  "Camarera, Cóctel": "Camarera de cóctel",
  "Clero, Miembro de la": "Miembro del clero",
  "Falsificador/falsificador": "Falsificador/a",
  "Gerente Medio/Senior": "Gerente de nivel medio/senior",
  "Hombre al aire libre": "Aventurero al aire libre",
  "Mayordomo/valet": "Mayordomo",
  "Obrero, no calificado": "Obrero no cualificado",
  "Penal (independiente/solo)": "Detective privado (independiente/solitario)",
  "Périto": "Perito",
  "Politico [España]": "Político [España]",
  "Programador/Técnico de Coupers [Moderno]": "Programador/técnico informático [moderno]",
  "Punk estreep": "Punk callejero",
  "Soldado/Marina": "Soldado/marinero",
  "Trabajador de Manicomio": "Trabajador de manicomio",
};

const skillNoteTranslations: Record<string, string> = {
  Uncommon: "Poco común",
  Modern: "Moderno",
  Specializations: "Especializaciones",
  "Arts and Craft Specialization": "Especialización de arte y oficio",
  "Fighting Specialization": "Especialización de lucha",
  "Firearms Specialization": "Especialización de armas de fuego",
  "Language Specialization": "Especialización de idiomas",
  "Lore Specialization": "Especialización de saberes",
  "Pilot Specialization": "Especialización de pilotaje",
  "Science Specialization": "Especialización científica",
  "Survival Specialization": "Especialización de supervivencia",
};

const creditRatingDescriptionTranslations: Record<string, string> = {
  "Lower to Middle class": "Clase baja a clase media",
  "Lower to Upper Middle Class": "Clase baja a clase media-alta",
  "Middle to Upper Middle class": "Clase media a clase media-alta",
};

const occupationOptionTranslations: Record<string, string> = {
  "Art/Craft": "Grupo: Arte y oficio",
  "arts and crafts": "Grupo de artes y oficios",
  "Elecronic or Electrical Repair": "Electrónica o Reparación eléctrica",
  Fighting: "Grupo: Lucha",
  Firearms: "Grupo: Armas de fuego",
  "History or Natual World": "Historia o Mundo natural",
  Language: "Grupo: Idiomas",
  Lore: "Grupo: Conocimiento",
  "One interpersonal skill": "Una habilidad interpersonal",
  Pilot: "Grupo: Pilotaje",
  Science: "Grupo: Ciencia",
  Survival: "Grupo: Supervivencia",
  "interpersonal skill": "Habilidad interpersonal",
  "additional as a personal or era specialty":
    "Especialidad personal o de época adicional",
  "additional as academic, era or personal specialty":
    "Especialidad académica, de época o personal adicional",
  "additional as field of study": "Campo de estudio adicional",
  "additional as personal or era specialties":
    "Especialidades personales o de época adicionales",
  "additional as personal or era specialty":
    "Especialidad personal o de época complementaria",
  "additional as personal or trade specialty":
    "Especialidad personal o profesional adicional",
  "additional as personal specialty": "Especialidad personal adicional",
  "additional as personal specialty or specialist reading topic":
    "Especialidad personal o tema de lectura especializada adicional",
  "any field of study": "Cualquier campo de estudio",
  "any other skill": "Cualquier otra habilidad",
};

function makeReverseTranslations(translations: Record<string, string>) {
  return new Map(
    Object.entries(translations).map(([source, translated]) => [
      translated.toLocaleLowerCase("es"),
      source,
    ]),
  );
}

const reverseSkillNames = makeReverseTranslations(skillNameTranslations);
const reverseOccupationNames = makeReverseTranslations(occupationNameTranslations);
const reverseSkillNotes = makeReverseTranslations(skillNoteTranslations);
const reverseCreditRatingDescriptions = makeReverseTranslations(
  creditRatingDescriptionTranslations,
);
const reverseOccupationOptions = makeReverseTranslations(occupationOptionTranslations);
const reverseSkillAliases = makeReverseTranslations(skillAliases);

export function localizeSkillName(name: string) {
  return skillNameTranslations[name] ?? skillAliases[name] ?? name;
}

export function restoreSkillName(name: string) {
  const normalized = name.trim().toLocaleLowerCase("es");
  return reverseSkillNames.get(normalized) ?? reverseSkillAliases.get(normalized) ?? name;
}

export function localizeOccupationName(name: string) {
  return occupationNameTranslations[name] ?? name;
}

export function restoreOccupationName(name: string) {
  return reverseOccupationNames.get(name.trim().toLocaleLowerCase("es")) ?? name;
}

export function localizeSkillNote(note: string) {
  return skillNoteTranslations[note] ?? note;
}

export function restoreSkillNote(note: string) {
  return reverseSkillNotes.get(note.trim().toLocaleLowerCase("es")) ?? note;
}

export function localizeCreditRatingDescription(description: string) {
  return creditRatingDescriptionTranslations[description] ?? description;
}

export function restoreCreditRatingDescription(description: string) {
  return (
    reverseCreditRatingDescriptions.get(description.trim().toLocaleLowerCase("es")) ??
    description
  );
}

export function localizeOccupationFormula(formula: string) {
  return formula.replace(/\s+or\s+/gi, " o ");
}

export function restoreOccupationFormula(formula: string) {
  return formula.replace(/\s+o\s+/gi, " or ");
}

export function localizeOccupationSkillOption(option: string) {
  const skillReference = /^skill:(.+)$/i.exec(option.trim());
  if (skillReference) return `Habilidad: ${localizeSkillName(skillReference[1])}`;

  const translated = occupationOptionTranslations[option];
  if (translated) return translated;

  return option
    .split(/\s+or\s+/i)
    .map((skill) => localizeSkillName(skill.trim()))
    .join(" o ");
}

export function restoreOccupationSkillOption(option: string) {
  const normalized = option.trim().toLocaleLowerCase("es");
  const exactMatch = reverseOccupationOptions.get(normalized);
  if (exactMatch) return exactMatch;

  const skillReference = /^habilidad:\s*(.+)$/i.exec(option.trim());
  if (skillReference) return `skill:${restoreSkillName(skillReference[1])}`;

  return option
    .split(/\s+o\s+/i)
    .map((skill) => restoreSkillName(skill.trim()))
    .join(" or ");
}
