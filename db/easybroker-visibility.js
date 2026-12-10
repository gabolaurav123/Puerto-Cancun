"use strict";
// A locally authored listing always wins. This guard also applies to changes
// made through the regular inventory editor after an EasyBroker sync.
module.exports = `
CREATE OR REPLACE FUNCTION pcc_eb_fold(value text) RETURNS text AS $$
 SELECT trim(regexp_replace(translate(lower(coalesce(value,'')), 'áéíóúüñ','aeiouun'), '[^a-z0-9]+',' ','g'))
$$ LANGUAGE sql IMMUTABLE;
CREATE OR REPLACE FUNCTION pcc_eb_matches(summary jsonb, overrides jsonb, mls text, title text, zone text, neighborhood text)
RETURNS boolean AS $$
 SELECT (pcc_eb_fold(mls) <> '' AND replace(pcc_eb_fold(mls),' ','') IN
    (replace(pcc_eb_fold(summary->>'id'),' ',''),replace(pcc_eb_fold(summary->>'internalId'),' ','')))
 OR (length(pcc_eb_fold(title)) >= 8 AND pcc_eb_fold(title) IN
    (pcc_eb_fold(summary->>'title'),pcc_eb_fold(overrides->>'title'))
 AND EXISTS (SELECT 1 FROM unnest(ARRAY[zone,neighborhood]) AS l(place)
 CROSS JOIN unnest(ARRAY[summary->>'location',overrides->>'location']) AS s(area)
 WHERE length(pcc_eb_fold(place))>3 AND (pcc_eb_fold(area)=pcc_eb_fold(place)
 OR pcc_eb_fold(area) LIKE pcc_eb_fold(place)||' %' OR pcc_eb_fold(area) LIKE '% '||pcc_eb_fold(place))))
$$ LANGUAGE sql IMMUTABLE;
CREATE OR REPLACE FUNCTION pcc_eb_guard_public() RETURNS trigger AS $$
DECLARE staged easybroker_items%ROWTYPE;
BEGIN
 IF NEW.idempotency_key LIKE 'easybroker:%' AND NEW.is_public AND NEW.status IN ('active','featured') THEN
   SELECT * INTO staged FROM easybroker_items WHERE source_id=substr(NEW.idempotency_key,12);
   IF NOT FOUND OR NOT staged.source_available OR staged.decision<>'active' OR EXISTS (
     SELECT 1 FROM properties p WHERE p.id<>NEW.id AND p.publication_section='properties' AND p.status<>'archived'
       AND (coalesce(p.idempotency_key,'') NOT LIKE 'easybroker:%' OR (p.is_public AND p.status IN ('active','featured')))
       AND (pcc_eb_matches(staged.summary,staged.overrides,p.mls,p.title_es,p.zone,p.neighborhood)
         OR pcc_eb_matches(jsonb_build_object('id',staged.source_id,'internalId',NEW.mls,'title',NEW.title_es,'location',NEW.zone),
           jsonb_build_object('location',NEW.neighborhood),p.mls,p.title_es,p.zone,p.neighborhood))
   ) THEN
     RAISE EXCEPTION 'Revisa la disponibilidad y los duplicados antes de activar esta ficha en EasyBroker.' USING ERRCODE='PCE01';
   END IF;
 END IF;
 RETURN NEW;
END $$ LANGUAGE plpgsql;
CREATE TRIGGER pcc_eb_guard BEFORE INSERT OR UPDATE OF is_public,status,mls,title_es,zone,neighborhood ON properties
FOR EACH ROW EXECUTE FUNCTION pcc_eb_guard_public();
CREATE OR REPLACE FUNCTION pcc_eb_prefer_existing() RETURNS trigger AS $$
BEGIN
 IF NEW.publication_section='properties' AND NEW.status<>'archived' AND coalesce(NEW.idempotency_key,'') NOT LIKE 'easybroker:%' THEN
   UPDATE properties p SET is_public=false,status='disabled',updated_at=now() FROM easybroker_items e
     WHERE e.property_id=p.id AND p.idempotency_key='easybroker:'||e.source_id AND p.is_public
       AND (pcc_eb_matches(e.summary,e.overrides,NEW.mls,NEW.title_es,NEW.zone,NEW.neighborhood)
         OR pcc_eb_matches(jsonb_build_object('id',e.source_id,'internalId',p.mls,'title',p.title_es,'location',p.zone),
           jsonb_build_object('location',p.neighborhood),NEW.mls,NEW.title_es,NEW.zone,NEW.neighborhood));
 END IF;
 RETURN NEW;
END $$ LANGUAGE plpgsql;
CREATE TRIGGER pcc_eb_native_priority AFTER INSERT OR UPDATE OF mls,title_es,zone,neighborhood,status ON properties
FOR EACH ROW EXECUTE FUNCTION pcc_eb_prefer_existing();
`;
