
-- 1. Supprimer l'ancienne contrainte d'unicité
DROP INDEX "SupplyList_schoolId_className_schoolYear_key";

-- 2. Ajouter les nouvelles colonnes sans supprimer les anciennes
ALTER TABLE "SupplyList"
ADD COLUMN "classId" INTEGER;

ALTER TABLE "SupplyItem"
ADD COLUMN "subjectId" INTEGER;

-- 3. Associer chaque liste à sa classe
UPDATE "SupplyList" AS sl
SET "classId" = sc.id
FROM "SchoolClass" AS sc
WHERE sc."schoolId" = sl."schoolId"
  AND LOWER(TRIM(sc.name)) = LOWER(TRIM(sl."className"));

-- 4. Vérifier que chaque liste possède une classe correspondante
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "SupplyList"
    WHERE "classId" IS NULL
  ) THEN
    RAISE EXCEPTION
      'Migration interrompue : certaines listes ne correspondent à aucune classe.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM "SupplyList"
    GROUP BY "schoolId", "classId", "schoolYear"
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION
      'Migration interrompue : plusieurs listes existent pour la même classe et la même année.';
  END IF;
END $$;

-- 5. Associer les fournitures à leurs matières
UPDATE "SupplyItem" AS si
SET "subjectId" = s.id
FROM "Subject" AS s, "SupplyList" AS sl
WHERE sl.id = si."listId"
  AND s."classId" = sl."classId"
  AND LOWER(BTRIM(s.name)) = LOWER(BTRIM(si.subject))
  AND si.subject IS NOT NULL;

-- 6. Vérifier que les anciennes matières ont été retrouvées
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "SupplyItem"
    WHERE "subject" IS NOT NULL
      AND TRIM("subject") <> ''
      AND "subjectId" IS NULL
  ) THEN
    RAISE EXCEPTION
      'Migration interrompue : certaines matières ne correspondent à aucune matière enregistrée pour leur classe.';
  END IF;
END $$;

-- 7. Rendre classId obligatoire
ALTER TABLE "SupplyList"
ALTER COLUMN "classId" SET NOT NULL;

-- 8. Supprimer les anciennes colonnes après transfert
ALTER TABLE "SupplyItem"
DROP COLUMN "subject";

ALTER TABLE "SupplyList"
DROP COLUMN "className";

-- 9. Créer les nouveaux index
CREATE INDEX "SupplyItem_subjectId_idx"
ON "SupplyItem"("subjectId");

CREATE INDEX "SupplyList_classId_idx"
ON "SupplyList"("classId");

CREATE UNIQUE INDEX "SupplyList_schoolId_classId_schoolYear_key"
ON "SupplyList"("schoolId", "classId", "schoolYear");

-- 10. Ajouter les clés étrangères
ALTER TABLE "SupplyList"
ADD CONSTRAINT "SupplyList_classId_fkey"
FOREIGN KEY ("classId")
REFERENCES "SchoolClass"("id")
ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "SupplyItem"
ADD CONSTRAINT "SupplyItem_subjectId_fkey"
FOREIGN KEY ("subjectId")
REFERENCES "Subject"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
