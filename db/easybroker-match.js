"use strict";
module.exports = `CREATE OR REPLACE FUNCTION pcc_eb_matches(summary jsonb, overrides jsonb, mls text, title text, zone text, neighborhood text)
RETURNS boolean AS $$
 SELECT (pcc_eb_fold(mls) <> '' AND replace(pcc_eb_fold(mls),' ','') IN
    (replace(pcc_eb_fold(summary->>'id'),' ',''),replace(pcc_eb_fold(summary->>'internalId'),' ','')))
 OR (length(pcc_eb_fold(title)) >= 8 AND pcc_eb_fold(title) IN
    (CASE WHEN overrides->'_distinctTitle'->>'original'=summary->>'title'
       AND overrides->'_distinctTitle'->>'location'=summary->>'location'
       AND overrides->'_distinctTitle'->>'title'=overrides->>'title'
     THEN pcc_eb_fold(overrides->>'title') ELSE pcc_eb_fold(summary->>'title') END,
     pcc_eb_fold(overrides->>'title'))
 AND EXISTS (SELECT 1 FROM unnest(ARRAY[zone,neighborhood]) AS l(place)
 CROSS JOIN unnest(ARRAY[summary->>'location',overrides->>'location']) AS s(area)
 WHERE length(pcc_eb_fold(place))>3 AND (pcc_eb_fold(area)=pcc_eb_fold(place)
 OR pcc_eb_fold(area) LIKE pcc_eb_fold(place)||' %' OR pcc_eb_fold(area) LIKE '% '||pcc_eb_fold(place))))
$$ LANGUAGE sql IMMUTABLE;`;
