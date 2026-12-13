ALTER TABLE `skill_definitions` ADD `notes` text DEFAULT '' NOT NULL;--> statement-breakpoint
UPDATE "skill_definitions" SET "notes" = CASE "name"
  WHEN 'Animal Handling' THEN 'Uncommon'
  WHEN 'Artillery' THEN 'Uncommon'
  WHEN 'Computer Use' THEN 'Modern'
  WHEN 'Demolitions' THEN 'Uncommon'
  WHEN 'Dream Lore' THEN 'Uncommon'
  WHEN 'Electronics' THEN 'Modern'
  WHEN 'Hypnosis' THEN 'Uncommon'
  WHEN 'Language (Other)' THEN 'Specializations'
  WHEN 'Necronomican (Histor of) Lore' THEN 'Uncommon'
  WHEN 'Read Lips' THEN 'Uncommon'
  WHEN 'UFO Lore' THEN 'Uncommon'
  WHEN 'Vampire Lore' THEN 'Uncommon'
  WHEN 'Werewolf Lore' THEN 'Uncommon'
  WHEN 'Yaddithian Lore' THEN 'Uncommon'
  WHEN 'Science' THEN 'Specializations'
  ELSE "notes" END;
