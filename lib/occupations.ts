export interface OccupationDefinition {
  id: string;
  name: string;
  skillPointsFormula: string;
  creditRating: string;
  skillOptions: readonly string[];
}

type OccupationRow = Omit<OccupationDefinition, "id">;

const occupationRows = [
  {
    "name": "Abogado",
    "skillPointsFormula": "EDU4",
    "creditRating": "30-80",
    "skillOptions": [
      "Accounting",
      "Law",
      "Library Use",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "any other skill",
      "any other skill"
    ]
  },
  {
    "name": "Acróbata",
    "skillPointsFormula": "EDU2 + DEX2",
    "creditRating": "9-20",
    "skillOptions": [
      "Climb",
      "Dodge",
      "Jump",
      "Throw",
      "Spot Hidden",
      "Swim",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Activista sindical",
    "skillPointsFormula": "EDU4",
    "creditRating": "5-30",
    "skillOptions": [
      "Accounting",
      "interpersonal skill",
      "interpersonal skill",
      "Brawl",
      "Law",
      "Listen",
      "Operate Heavy Machinery",
      "Psychology"
    ]
  },
  {
    "name": "Actor de teatro",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "9-40",
    "skillOptions": [
      "Acting",
      "Disguise",
      "Fighting",
      "History",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Agente federal",
    "skillPointsFormula": "EDU4",
    "creditRating": "20-40",
    "skillOptions": [
      "Drive Auto",
      "Brawl",
      "Firearms",
      "Law",
      "Persuade",
      "Stealth",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Agricultor",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-30",
    "skillOptions": [
      "Farming",
      "Drive Auto",
      "interpersonal skill",
      "Mechanical Repair",
      "Natural World",
      "Operate Heavy Machinery",
      "Track",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Alienista [Clásico]",
    "skillPointsFormula": "EDU4",
    "creditRating": "10-60",
    "skillOptions": [
      "Law",
      "Listen",
      "Medicine",
      "Language (Other)",
      "Psychoanalysis",
      "Psychology",
      "Biology",
      "Chemistry"
    ]
  },
  {
    "name": "Anarquista [España]",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Electrical Repair or Mechanical Repair",
      "Law",
      "Spot Hidden",
      "Disguise",
      "Persuade",
      "Stealth",
      "additional as personal specialty",
      "Fighting or Firearms"
    ]
  },
  {
    "name": "Anticuario [Lovecraftiano]",
    "skillPointsFormula": "EDU4",
    "creditRating": "30-70",
    "skillOptions": [
      "Appraise",
      "Art/Craft",
      "History",
      "Library Use",
      "Language (Other)",
      "interpersonal skill",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Arqueólogo [Lovecraftiano]",
    "skillPointsFormula": "EDU4",
    "creditRating": "10-40",
    "skillOptions": [
      "Appraise",
      "Archaeology",
      "History",
      "Language (Other)",
      "Library Use",
      "Spot Hidden",
      "Mechanical Repair",
      "Navigate or Science"
    ]
  },
  {
    "name": "Arquitecto",
    "skillPointsFormula": "EDU4",
    "creditRating": "30-70",
    "skillOptions": [
      "Accounting",
      "Technical Drawing",
      "Law",
      "Language (Own)",
      "Computer Use or Library Use",
      "Persuade",
      "Psychology",
      "Mathematics"
    ]
  },
  {
    "name": "Artesano",
    "skillPointsFormula": "EDU2 + DEX2",
    "creditRating": "10-40",
    "skillOptions": [
      "Accounting",
      "Art/Craft",
      "Art/Craft",
      "Mechanical Repair",
      "Natural World",
      "Spot Hidden",
      "additional as personal specialty",
      "additional as personal specialty"
    ]
  },
  {
    "name": "Artista",
    "skillPointsFormula": "EDU2 + (DEX2 or POW2)",
    "creditRating": "9-50",
    "skillOptions": [
      "Art/Craft",
      "History or Natual World",
      "interpersonal skill",
      "Language (Other)",
      "Psychology",
      "Spot Hidden",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Artista",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "9-70",
    "skillOptions": [
      "Art/Craft",
      "Disguise",
      "interpersonal skill",
      "interpersonal skill",
      "Listen",
      "Psychology",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Asesino",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "30-60",
    "skillOptions": [
      "Disguise",
      "Electrical Repair",
      "Fighting",
      "Firearms",
      "Locksmith",
      "Mechanical Repair",
      "Stealth",
      "Psychology"
    ]
  },
  {
    "name": "Asistente de laboratorio",
    "skillPointsFormula": "EDU4",
    "creditRating": "10-30",
    "skillOptions": [
      "Computer Use or Library Use",
      "Electrical Repair",
      "Language (Other)",
      "Chemistry",
      "Science",
      "Science",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Asistente del hospital",
    "skillPointsFormula": "EDU2 + STR2",
    "creditRating": "6-15",
    "skillOptions": [
      "Electrical Repair",
      "interpersonal skill",
      "Brawl",
      "First Aid",
      "Listen",
      "Mechanical Repair",
      "Psychology",
      "Stealth"
    ]
  },
  {
    "name": "Atleta",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-70",
    "skillOptions": [
      "Climb",
      "Jump",
      "Brawl",
      "Ride",
      "interpersonal skill",
      "Swim",
      "Throw",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Autor [Lovecraftiano]",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-30",
    "skillOptions": [
      "Literature",
      "History",
      "Library Use",
      "Natural World or Occult",
      "Language (Other)",
      "Language (Own)",
      "Psychology",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Aviador [Clásico]",
    "skillPointsFormula": "EDU4",
    "creditRating": "30-60",
    "skillOptions": [
      "Accounting",
      "Electrical Repair",
      "Listen",
      "Mechanical Repair",
      "Navigate",
      "Pilot (Aircraft)",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Barman",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "8-25",
    "skillOptions": [
      "Accounting",
      "interpersonal skill",
      "interpersonal skill",
      "Brawl",
      "Listen",
      "Psychology",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Bibliotecario [Lovecraftiano]",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-35",
    "skillOptions": [
      "Accounting",
      "Library Use",
      "Language (Other)",
      "Language (Own)",
      "additional as personal specialty or specialist reading topic",
      "additional as personal specialty or specialist reading topic",
      "additional as personal specialty or specialist reading topic",
      "additional as personal specialty or specialist reading topic"
    ]
  },
  {
    "name": "Bohemio [España]",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "50-99",
    "skillOptions": [
      "Art/Craft",
      "Spot Hidden",
      "Disguise",
      "Acting",
      "Psychology",
      "additional as personal or era specialties",
      "additional as personal or era specialties",
      "Listen"
    ]
  },
  {
    "name": "Bombero",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Climb",
      "Dodge",
      "Drive Auto",
      "First Aid",
      "Jump",
      "Mechanical Repair",
      "Operate Heavy Machinery",
      "Throw"
    ]
  },
  {
    "name": "Boxeador/luchador",
    "skillPointsFormula": "EDU2 + STR2",
    "creditRating": "9-60",
    "skillOptions": [
      "Dodge",
      "Brawl",
      "Intimidate",
      "Jump",
      "Psychology",
      "Spot Hidden",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Buzo",
    "skillPointsFormula": "EDU2 + DEX2",
    "creditRating": "9-30",
    "skillOptions": [
      "Diving",
      "First Aid",
      "Mechanical Repair",
      "Pilot (Boat)",
      "Biology",
      "Spot Hidden",
      "Swim",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Caballero (Hidalgo)",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "40-90",
    "skillOptions": [
      "Art/Craft",
      "interpersonal skill",
      "interpersonal skill",
      "Rifle/Shotgun",
      "History",
      "Language (Other)",
      "Navigate",
      "Ride"
    ]
  },
  {
    "name": "Camarera, Cóctel",
    "skillPointsFormula": "EDU2 + (APP2 or DEX2)",
    "creditRating": "9-20",
    "skillOptions": [
      "Accounting",
      "Art/Craft",
      "Dodge",
      "Listen",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Campesino o Jornalero [España]",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Firearms",
      "Art/Craft",
      "Natural World",
      "Mechanical Repair",
      "First Aid",
      "Track",
      "Stealth",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Cazador",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "20-50",
    "skillOptions": [
      "Firearms",
      "Listen or Spot Hidden",
      "Natural World",
      "Navigate",
      "Language (Other) or Survival",
      "Biology or Botany",
      "Stealth",
      "Track"
    ]
  },
  {
    "name": "Cazarrecompensas",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Drive Auto",
      "Elecronic or Electrical Repair",
      "Fighting or Firearms",
      "interpersonal skill",
      "Law",
      "Psychology",
      "Track",
      "Stealth"
    ]
  },
  {
    "name": "Chofer",
    "skillPointsFormula": "EDU2 + DEX2",
    "creditRating": "10-40",
    "skillOptions": [
      "Drive Auto",
      "interpersonal skill",
      "interpersonal skill",
      "Listen",
      "Mechanical Repair",
      "Navigate",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Científico",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-50",
    "skillOptions": [
      "Science",
      "Science",
      "Science",
      "Computer Use or Library Use",
      "Language (Other)",
      "Language (Own)",
      "interpersonal skill",
      "Spot Hidden"
    ]
  },
  {
    "name": "Cirujano Forense",
    "skillPointsFormula": "EDU4",
    "creditRating": "40-60",
    "skillOptions": [
      "Language (Latin)",
      "Library Use",
      "Medicine",
      "Persuade",
      "Biology",
      "Forensics",
      "Pharmacy",
      "Spot Hidden"
    ]
  },
  {
    "name": "Clero, Miembro de la",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-60",
    "skillOptions": [
      "Accounting",
      "History",
      "Library Use",
      "Listen",
      "Language (Other)",
      "interpersonal skill",
      "Psychology",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Comerciante de antigüedades",
    "skillPointsFormula": "EDU4",
    "creditRating": "30-50",
    "skillOptions": [
      "Accounting",
      "Appraise",
      "Drive Auto",
      "interpersonal skill",
      "interpersonal skill",
      "History",
      "Library Use",
      "Navigate"
    ]
  },
  {
    "name": "Conductor",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-20",
    "skillOptions": [
      "Accounting",
      "Drive Auto",
      "Listen",
      "interpersonal skill",
      "Mechanical Repair",
      "Navigate",
      "Psychology",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Conductor de taxi",
    "skillPointsFormula": "EDU2 + DEX2",
    "creditRating": "9-30",
    "skillOptions": [
      "Accounting",
      "Drive Auto",
      "Electrical Repair",
      "Fast Talk",
      "Mechanical Repair",
      "Navigate",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Conservador del Museo",
    "skillPointsFormula": "EDU4",
    "creditRating": "10-30",
    "skillOptions": [
      "Accounting",
      "Appraise",
      "Archaeology",
      "History",
      "Library Use",
      "Occult",
      "Language (Other)",
      "Spot Hidden"
    ]
  },
  {
    "name": "Contabilidad",
    "skillPointsFormula": "EDU4",
    "creditRating": "30-70",
    "skillOptions": [
      "Accounting",
      "Law",
      "Library Use",
      "Listen",
      "Persuade",
      "Spot Hidden",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Contrabandista",
    "skillPointsFormula": "EDU2 + (APP2 or DEX2)",
    "creditRating": "Lower to Upper Middle Class",
    "skillOptions": [
      "Firearms",
      "Listen",
      "Navigate",
      "interpersonal skill",
      "Drive Auto or Pilot",
      "Psychology",
      "Sleight of Hand",
      "Spot Hidden"
    ]
  },
  {
    "name": "Contrabandista de licores",
    "skillPointsFormula": "EDU2 + STR2",
    "creditRating": "5-30",
    "skillOptions": [
      "Drive Auto",
      "Fighting",
      "Firearms",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "Stealth",
      "Spot Hidden"
    ]
  },
  {
    "name": "Corresponsal en el extranjero",
    "skillPointsFormula": "EDU4",
    "creditRating": "10-40",
    "skillOptions": [
      "History",
      "Language (Other)",
      "Language (Own)",
      "Listen",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Cuidador del zoológico",
    "skillPointsFormula": "EDU4",
    "creditRating": "Lower to Middle class",
    "skillOptions": [
      "Animal Handling",
      "Accounting",
      "Dodge",
      "First Aid",
      "Natural World",
      "Medicine",
      "Pharmacy",
      "Zoology"
    ]
  },
  {
    "name": "Desprogramador [moderno]",
    "skillPointsFormula": "EDU4",
    "creditRating": "20-50",
    "skillOptions": [
      "interpersonal skill",
      "interpersonal skill",
      "Drive Auto",
      "Brawl or Firearms",
      "History",
      "Occult",
      "Psychology",
      "Stealth"
    ]
  },
  {
    "name": "Detective de la agencia",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "20-45",
    "skillOptions": [
      "One interpersonal skill",
      "Brawl",
      "Firearms",
      "Law",
      "Library Use",
      "Psychology",
      "Stealth",
      "Track"
    ]
  },
  {
    "name": "Detective de policía [Lovecraftiano]",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "20-50",
    "skillOptions": [
      "Acting or Disguise",
      "Firearms",
      "Law",
      "Listen",
      "interpersonal skill",
      "Psychology",
      "Spot Hidden",
      "any other skill"
    ]
  },
  {
    "name": "Diletante [Lovecraftiano]",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "50-99",
    "skillOptions": [
      "Art/Craft",
      "Firearms",
      "Language (Other)",
      "Ride",
      "interpersonal skill",
      "additional as personal or era specialty",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Diseñador",
    "skillPointsFormula": "EDU4",
    "creditRating": "20-60",
    "skillOptions": [
      "Accounting",
      "Photography",
      "Art/Craft",
      "Computer Use or Library Use",
      "Mechanical Repair",
      "Psychology",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Distribuidor de libros",
    "skillPointsFormula": "EDU4",
    "creditRating": "20-40",
    "skillOptions": [
      "Accounting",
      "Appraise",
      "Drive Auto",
      "History",
      "Library Use",
      "Language (Own)",
      "Language (Other)",
      "interpersonal skill"
    ]
  },
  {
    "name": "Doctor en Medicina [Lovecraftiano]",
    "skillPointsFormula": "EDU4",
    "creditRating": "30-80",
    "skillOptions": [
      "First Aid",
      "Medicine",
      "Language (Latin)",
      "Psychology",
      "Biology",
      "Pharmacy",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Editor",
    "skillPointsFormula": "EDU4",
    "creditRating": "10-30",
    "skillOptions": [
      "Accounting",
      "History",
      "Language (Own)",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Enfermero",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-30",
    "skillOptions": [
      "First Aid",
      "Listen",
      "Medicine",
      "interpersonal skill",
      "Psychology",
      "Biology",
      "Chemistry",
      "Spot Hidden"
    ]
  },
  {
    "name": "Enterrador",
    "skillPointsFormula": "EDU4",
    "creditRating": "20-40",
    "skillOptions": [
      "Accounting",
      "Drive Auto",
      "interpersonal skill",
      "History",
      "Occult",
      "Psychology",
      "Biology",
      "Chemistry"
    ]
  },
  {
    "name": "Entrenador de animales",
    "skillPointsFormula": "EDU2 + (APP2 or POW2)",
    "creditRating": "10-40",
    "skillOptions": [
      "Jump",
      "Listen",
      "Natural World",
      "Psychology",
      "Zoology",
      "Stealth",
      "Track",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Escritor [España]",
    "skillPointsFormula": "EDU4",
    "creditRating": "45199.0",
    "skillOptions": [
      "Library Use",
      "Language (Own)",
      "Natural World or Occult",
      "Language (Other)",
      "Persuade",
      "Psychology",
      "Anthropology or Archaeology or Law or History",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Especialista",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "10-50",
    "skillOptions": [
      "Climb",
      "Dodge",
      "Electrical Repair or Mechanical Repair",
      "First Aid",
      "Jump",
      "Swim",
      "Diving or Drive Auto or Pilot or Ride"
    ]
  },
  {
    "name": "Espia",
    "skillPointsFormula": "EDU2 + (APP2 or DEX2)",
    "creditRating": "20-60",
    "skillOptions": [
      "Acting or Disguise",
      "Firearms",
      "Listen",
      "Language (Other)",
      "interpersonal skill",
      "Psychology",
      "Sleight of Hand",
      "Stealth"
    ]
  },
  {
    "name": "Estafador",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "10-65",
    "skillOptions": [
      "Appraise",
      "Acting",
      "Law or Language (Other)",
      "Listen",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "Sleight of Hand"
    ]
  },
  {
    "name": "Estrella de cine",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "20-90",
    "skillOptions": [
      "Acting",
      "Disguise",
      "Drive Auto",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Estudiante interno",
    "skillPointsFormula": "EDU4",
    "creditRating": "5-10",
    "skillOptions": [
      "Language (Own) or Language (Other)",
      "Library Use",
      "Listen",
      "additional as field of study",
      "additional as field of study",
      "additional as field of study",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Explorador [Clásico]",
    "skillPointsFormula": "EDU2 + (APP2 or DEX2 or STR2)",
    "creditRating": "55-80",
    "skillOptions": [
      "Climb or Swim",
      "Firearms",
      "History",
      "Jump",
      "Natural World",
      "Navigate",
      "Language (Other)",
      "Survival"
    ]
  },
  {
    "name": "Falsificador/falsificador",
    "skillPointsFormula": "EDU4",
    "creditRating": "20-60",
    "skillOptions": [
      "Accounting",
      "Appraise",
      "Forgery",
      "History",
      "Library Use",
      "Spot Hidden",
      "Sleight of Hand",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Fanático",
    "skillPointsFormula": "EDU2 + (APP2 or POW2)",
    "creditRating": "0-30",
    "skillOptions": [
      "History",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "Stealth",
      "additional as personal or era specialty",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Farmacéutico",
    "skillPointsFormula": "EDU4",
    "creditRating": "Middle to Upper Middle class",
    "skillOptions": [
      "Accounting",
      "First Aid",
      "Language (Latin)",
      "Library Use",
      "interpersonal skill",
      "Psychology",
      "Pharmacy",
      "Chemistry"
    ]
  },
  {
    "name": "Fotógrafo",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-30",
    "skillOptions": [
      "Photography",
      "interpersonal skill",
      "Psychology",
      "Chemistry",
      "Stealth",
      "Spot Hidden",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Fotoperiodista",
    "skillPointsFormula": "EDU4",
    "creditRating": "10-30",
    "skillOptions": [
      "Photography",
      "Climb",
      "interpersonal skill",
      "Language (Other)",
      "Psychology",
      "Chemistry",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Funcionario electo",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "50-90",
    "skillOptions": [
      "Charm",
      "History",
      "Intimidate",
      "Fast Talk",
      "Listen",
      "Language (Own)",
      "Persuade",
      "Psychology"
    ]
  },
  {
    "name": "Gerente Medio/Senior",
    "skillPointsFormula": "EDU4",
    "creditRating": "20-80",
    "skillOptions": [
      "Accounting",
      "Language (Other)",
      "Law",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Guardia Civil [España]",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9 -30",
    "skillOptions": [
      "Firearms",
      "Fighting",
      "Law",
      "Spot Hidden",
      "Listen",
      "Intimidate",
      "Persuade",
      "Drive Auto or Ride"
    ]
  },
  {
    "name": "Hacker [moderno]",
    "skillPointsFormula": "EDU4",
    "creditRating": "10-70",
    "skillOptions": [
      "Computer Use",
      "Electrical Repair",
      "Electronics",
      "Library Use",
      "Spot Hidden",
      "interpersonal skill",
      "any other skill",
      "any other skill"
    ]
  },
  {
    "name": "Hombre al aire libre",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "5-20",
    "skillOptions": [
      "Firearms",
      "First Aid",
      "Natural World",
      "Navigate",
      "Spot Hidden",
      "Survival",
      "Track"
    ]
  },
  {
    "name": "Ingeniero",
    "skillPointsFormula": "EDU4",
    "creditRating": "30-60",
    "skillOptions": [
      "Technical Drawing",
      "Electrical Repair",
      "Library Use",
      "Mechanical Repair",
      "Operate Heavy Machinery",
      "Engineering",
      "Physics",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Investigador",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-30",
    "skillOptions": [
      "History",
      "Library Use",
      "interpersonal skill",
      "Language (Other)",
      "Spot Hidden",
      "any field of study",
      "any field of study",
      "any field of study"
    ]
  },
  {
    "name": "Investigador privado",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Photography",
      "Disguise",
      "Law",
      "Library Use",
      "interpersonal skill",
      "Psychology",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Jefe gángster",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "60-95",
    "skillOptions": [
      "Fighting",
      "Firearms",
      "Law",
      "Listen",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "Spot Hidden"
    ]
  },
  {
    "name": "Juez",
    "skillPointsFormula": "EDU4",
    "creditRating": "50-80",
    "skillOptions": [
      "History",
      "Intimidate",
      "Law",
      "Library Use",
      "Listen",
      "Language (Own)",
      "Persuade",
      "Psychology"
    ]
  },
  {
    "name": "Jugador",
    "skillPointsFormula": "EDU2 + (APP2 or DEX2)",
    "creditRating": "8-50",
    "skillOptions": [
      "Accounting",
      "Acting",
      "interpersonal skill",
      "interpersonal skill",
      "Listen",
      "Psychology",
      "Sleight of Hand",
      "Spot Hidden"
    ]
  },
  {
    "name": "Ladrón",
    "skillPointsFormula": "EDU2 + DEX2",
    "creditRating": "5-40",
    "skillOptions": [
      "Appraise",
      "Climb",
      "Electrical or Mechanical Repair",
      "Listen",
      "Locksmith",
      "Sleight of Hand",
      "Stealth",
      "Spot Hidden"
    ]
  },
  {
    "name": "Ladrón de bancos",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "5-75",
    "skillOptions": [
      "Drive Auto",
      "Electrical or Mechanical Repair",
      "Fighting",
      "Firearms",
      "Intimidate",
      "Locksmith",
      "Operate Heavy Machinery",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Leñador",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Climb",
      "Dodge",
      "Chainsaw",
      "First Aid",
      "Jump",
      "Mechanical Repair",
      "Natural World or Biology or Botany",
      "Throw"
    ]
  },
  {
    "name": "Líder de culto",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "30-60",
    "skillOptions": [
      "Accounting",
      "interpersonal skill",
      "interpersonal skill",
      "Occult",
      "Psychology",
      "Spot Hidden",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Marinero",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Electrical Repair or Mechanical Repair",
      "Fighting",
      "Firearms",
      "First Aid",
      "Navigate",
      "Pilot (Boat)",
      "Survival (Sea)",
      "Swim"
    ]
  },
  {
    "name": "Matón",
    "skillPointsFormula": "EDU2 + STR2",
    "creditRating": "5-30",
    "skillOptions": [
      "Drive Auto",
      "Fighting",
      "Firearms",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "Stealth",
      "Spot Hidden"
    ]
  },
  {
    "name": "Mayordomo/valet",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-40",
    "skillOptions": [
      "Accounting or Appraise",
      "Art/Craft",
      "First Aid",
      "Listen",
      "Language (Other)",
      "Psychology",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Mecánico",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-40",
    "skillOptions": [
      "Art/Craft",
      "Climb",
      "Drive Auto",
      "Electrical Repair",
      "Mechanical Repair",
      "Operate Heavy Machinery",
      "additional as personal or trade specialty",
      "additional as personal or trade specialty"
    ]
  },
  {
    "name": "Miembro de la tribu",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "0-15",
    "skillOptions": [
      "Climb",
      "Fighting or Throw",
      "Listen",
      "Natural World",
      "Occult",
      "Spot Hidden",
      "Swim",
      "Survival"
    ]
  },
  {
    "name": "Minero",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Climb",
      "Geology",
      "Jump",
      "Mechanical Repair",
      "Operate Heavy Machinery",
      "Stealth",
      "Spot Hidden",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Misionero",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "0-30",
    "skillOptions": [
      "Art/Craft",
      "First Aid",
      "Mechanical Repair",
      "Medicine",
      "Natural World",
      "interpersonal skill",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Montañista/escalador",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "30-60",
    "skillOptions": [
      "Climb",
      "First Aid",
      "Jump",
      "Listen",
      "Navigate",
      "Language (Other)",
      "Survival (Alpine)",
      "Track"
    ]
  },
  {
    "name": "Músico",
    "skillPointsFormula": "EDU2 + (APP2 or DEX2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Instrument",
      "interpersonal skill",
      "Listen",
      "Psychology",
      "any other skill",
      "any other skill",
      "any other skill",
      "any other skill"
    ]
  },
  {
    "name": "Obrero, no calificado",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Drive Auto",
      "Electrical Repair",
      "Fighting",
      "First Aid",
      "Mechanical Repair",
      "Operate Heavy Machinery",
      "Throw",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Ocultista [Lovecraftiano]",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-65",
    "skillOptions": [
      "Anthropology",
      "History",
      "Library Use",
      "interpersonal skill",
      "Occult",
      "Language (Other)",
      "Astronomy",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Oficial de policía uniformado [Lovecraftiano]",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Brawl",
      "Firearms",
      "First Aid",
      "interpersonal skill",
      "Law",
      "Psychology",
      "Spot Hidden",
      "Drive Auto or Ride"
    ]
  },
  {
    "name": "Oficial militar",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "20-70",
    "skillOptions": [
      "Accounting",
      "Firearms",
      "Navigate",
      "First Aid",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Parapsicólogo",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-30",
    "skillOptions": [
      "Anthropology",
      "Photography",
      "History",
      "Library Use",
      "Occult",
      "Language (Other)",
      "Psychology",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Penal (independiente/solo)",
    "skillPointsFormula": "EDU2 + (APP2 or DEX2)",
    "creditRating": "5-65",
    "skillOptions": [
      "Acting or Disguise",
      "Appraise",
      "interpersonal skill",
      "Fighting or Firearms",
      "Locksmith or Mechanical Repair",
      "Stealth",
      "Psychology",
      "Spot Hidden"
    ]
  },
  {
    "name": "Periodista de investigación [lovecraftiano]",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-30",
    "skillOptions": [
      "Art or Photography",
      "interpersonal skill",
      "History",
      "Library Use",
      "Language (Own)",
      "Psychology",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Périto",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "20-40",
    "skillOptions": [
      "Accounting",
      "Appraise",
      "Forgery",
      "History",
      "interpersonal skill",
      "Library Use",
      "Spot Hidden",
      "any other skill"
    ]
  },
  {
    "name": "Piloto",
    "skillPointsFormula": "EDU2 + DEX2",
    "creditRating": "20-70",
    "skillOptions": [
      "Electrical Repair",
      "Mechanical Repair",
      "Navigate",
      "Operate Heavy Machinery",
      "Pilot (Aircraft)",
      "Astronomy",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Politico [España]",
    "skillPointsFormula": "EDU4",
    "creditRating": "50-90",
    "skillOptions": [
      "Library Use",
      "Language (Own)",
      "History",
      "Persuade",
      "Psychology",
      "Listen",
      "Law",
      "Accounting"
    ]
  },
  {
    "name": "Profesor [Lovecraftiano]",
    "skillPointsFormula": "EDU4",
    "creditRating": "20-70",
    "skillOptions": [
      "Library Use",
      "Language (Other)",
      "Language (Own)",
      "Psychology",
      "additional as academic, era or personal specialty",
      "additional as academic, era or personal specialty",
      "additional as academic, era or personal specialty",
      "additional as academic, era or personal specialty"
    ]
  },
  {
    "name": "Programador/Técnico de Coupers [Moderno]",
    "skillPointsFormula": "EDU4",
    "creditRating": "10-70",
    "skillOptions": [
      "Computer Use",
      "Electrical Repair",
      "Electronics",
      "Library Use",
      "Mathematics",
      "Spot Hidden",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Prospector",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "0-10",
    "skillOptions": [
      "Climb",
      "First Aid",
      "History",
      "Mechanical Repair",
      "Navigate",
      "Geology",
      "Spot Hidden",
      "additional as a personal or era specialty"
    ]
  },
  {
    "name": "Prostituta",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "5-50",
    "skillOptions": [
      "Art/Craft",
      "interpersonal skill",
      "interpersonal skill",
      "Dodge",
      "Psychology",
      "Sleight of Hand",
      "Stealth",
      "additional as a personal or era specialty"
    ]
  },
  {
    "name": "Prostituta del gángster [Clásico]",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "10-80",
    "skillOptions": [
      "Art/Craft",
      "interpersonal skill",
      "interpersonal skill",
      "Brawl or Firearms",
      "Drive Auto",
      "Listen",
      "Stealth",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Psicólogo/Psicoanalista",
    "skillPointsFormula": "EDU4",
    "creditRating": "10-40",
    "skillOptions": [
      "Accounting",
      "Library Use",
      "Listen",
      "Persuade",
      "Psychoanalysis",
      "Psychology",
      "additional as academic, era or personal specialty",
      "additional as academic, era or personal specialty"
    ]
  },
  {
    "name": "Psiquiatra",
    "skillPointsFormula": "EDU4",
    "creditRating": "30-80",
    "skillOptions": [
      "Language (Other)",
      "Listen",
      "Medicine",
      "Persuade",
      "Psychoanalysis",
      "Psychology",
      "Biology",
      "Chemistry"
    ]
  },
  {
    "name": "Punk estreep",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "3-10",
    "skillOptions": [
      "Climb",
      "interpersonal skill",
      "Fighting",
      "Firearms",
      "Jump",
      "Sleight of Hand",
      "Stealth",
      "Throw"
    ]
  },
  {
    "name": "Reportero [Lovecraftiano]",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-30",
    "skillOptions": [
      "Acting",
      "History",
      "Listen",
      "Language (Own)",
      "interpersonal skill",
      "Psychology",
      "Stealth",
      "Spot Hidden"
    ]
  },
  {
    "name": "Sacerdote [España]",
    "skillPointsFormula": "EDU4",
    "creditRating": "6-60",
    "skillOptions": [
      "Language (Latin)",
      "Library Use",
      "Occult",
      "Accounting",
      "History",
      "Listen",
      "Psychology",
      "Persuade"
    ]
  },
  {
    "name": "Secretario",
    "skillPointsFormula": "EDU2 + (APP2 or DEX2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Accounting",
      "Typing or Short Hand",
      "interpersonal skill",
      "interpersonal skill",
      "Language (Own)",
      "Library Use or Computer Use",
      "Psychology",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Secretario/Ejecutivo",
    "skillPointsFormula": "EDU4",
    "creditRating": "9-20",
    "skillOptions": [
      "Accounting",
      "Language (Own)",
      "Law",
      "Library Use or Computer Use",
      "Listen",
      "interpersonal skill",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Señorito [España]",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "50-99",
    "skillOptions": [
      "Drive Auto",
      "Ride",
      "interpersonal skill",
      "additional as personal or era specialty",
      "additional as personal or era specialty",
      "additional as personal or era specialty",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Soldado/Marina",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-30",
    "skillOptions": [
      "Climb or Swim",
      "Dodge",
      "Fighting",
      "Firearms",
      "Stealth",
      "Survival",
      "First Aid or Mechanical Repair or Language (Other)",
      "First Aid or Mechanical Repair or Language (Other)"
    ]
  },
  {
    "name": "Subordinado gángster",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-20",
    "skillOptions": [
      "Drive Auto",
      "Fighting",
      "Firearms",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Tendero",
    "skillPointsFormula": "EDU2 + (APP2 or DEX2)",
    "creditRating": "20-40",
    "skillOptions": [
      "Accounting",
      "interpersonal skill",
      "interpersonal skill",
      "Electrical Repair",
      "Listen",
      "Mechanical Repair",
      "Psychology",
      "Spot Hidden"
    ]
  },
  {
    "name": "Torero [España]",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "30-60",
    "skillOptions": [
      "Spot Hidden",
      "Fighting",
      "Dodge",
      "Jump",
      "Throw",
      "Persuade",
      "additional as personal or era specialties",
      "additional as personal or era specialties"
    ]
  },
  {
    "name": "Trabajador de Manicomio",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "8-20",
    "skillOptions": [
      "Dodge",
      "Brawl",
      "First Aid",
      "interpersonal skill",
      "interpersonal skill",
      "Listen",
      "Psychology",
      "Stealth"
    ]
  },
  {
    "name": "Trampero [Clásico]",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "10-30",
    "skillOptions": [
      "Dancing",
      "Drive Auto",
      "interpersonal skill",
      "interpersonal skill",
      "Psychology",
      "additional as personal or era specialty",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Vagabundo",
    "skillPointsFormula": "EDU2 + (APP2 or DEX2 or STR2)",
    "creditRating": "0-5",
    "skillOptions": [
      "Climb",
      "Jump",
      "Listen",
      "Navigate",
      "interpersonal skill",
      "Stealth",
      "additional as personal or era specialties",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Vagabundo",
    "skillPointsFormula": "EDU2 + (APP2 or DEX2)",
    "creditRating": "0-5",
    "skillOptions": [
      "Art/Craft",
      "Climb",
      "Jump",
      "Listen",
      "Locksmith or Sleight of Hand",
      "Navigate",
      "Stealth",
      "additional as personal or era specialty"
    ]
  },
  {
    "name": "Vaquero",
    "skillPointsFormula": "EDU2 + (DEX2 or STR2)",
    "creditRating": "9-20",
    "skillOptions": [
      "Dodge",
      "Fighting or Firearms",
      "First Aid or Natural World",
      "Jump",
      "Ride",
      "Survival",
      "Throw",
      "Track"
    ]
  },
  {
    "name": "Vendedor",
    "skillPointsFormula": "EDU2 + APP2",
    "creditRating": "9-40",
    "skillOptions": [
      "Accounting",
      "interpersonal skill",
      "interpersonal skill",
      "Drive Auto",
      "Listen",
      "Psychology",
      "Stealth or Sleight of Hand",
      "any other skill"
    ]
  }
] as const satisfies readonly OccupationRow[];

export const occupations: readonly OccupationDefinition[] = occupationRows.map(
  (occupation, index) => ({ ...occupation, id: `occupation-${index}` }),
);
