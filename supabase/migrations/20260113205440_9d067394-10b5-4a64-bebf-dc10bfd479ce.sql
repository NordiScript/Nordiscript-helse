-- Migration: Move language package from legacy system to addon_packages system

-- Migrate existing organizations with has_language_package = true to customer_subscriptions
-- Note: created_by is set to NULL since the original purchaser profile_id is not compatible with auth.users
INSERT INTO customer_subscriptions (
  organization_id,
  addon_package_id,
  status,
  activated_at,
  created_by,
  billing_status,
  locked_price,
  notes
)
SELECT 
  o.id,
  '288ed6fe-68f9-47b6-b34f-514ee5accfa1'::uuid, -- Språkpakke addon_package_id
  'active',
  COALESCE(o.language_package_purchased_at, o.created_at),
  NULL, -- Set to NULL to avoid FK constraint issues
  'synced', -- Mark as synced since these are existing customers
  CASE 
    WHEN o.language_package_use_custom_price AND o.language_package_custom_price IS NOT NULL 
    THEN o.language_package_custom_price
    ELSE (SELECT default_price FROM language_package_settings LIMIT 1)
  END,
  'Migrert fra legacy språkpakke-system'
FROM organizations o
WHERE o.has_language_package = true
AND NOT EXISTS (
  SELECT 1 FROM customer_subscriptions cs 
  WHERE cs.organization_id = o.id 
  AND cs.addon_package_id = '288ed6fe-68f9-47b6-b34f-514ee5accfa1'
);

-- Migrate custom prices to customer_price_overrides
INSERT INTO customer_price_overrides (
  organization_id,
  addon_package_id,
  custom_price,
  notes
)
SELECT 
  o.id,
  '288ed6fe-68f9-47b6-b34f-514ee5accfa1'::uuid, -- Språkpakke addon_package_id
  o.language_package_custom_price,
  'Migrert fra legacy språkpakke kundespesifikk pris'
FROM organizations o
WHERE o.has_language_package = true
AND o.language_package_use_custom_price = true
AND o.language_package_custom_price IS NOT NULL
AND NOT EXISTS (
  SELECT 1 FROM customer_price_overrides cpo 
  WHERE cpo.organization_id = o.id 
  AND cpo.addon_package_id = '288ed6fe-68f9-47b6-b34f-514ee5accfa1'
);