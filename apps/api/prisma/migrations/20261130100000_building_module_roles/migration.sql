-- Katalog role resmi untuk SPARTA Building (24 jabatan).
-- Urutan 1 memakai role non-admin paling aman sebagai default UI portal.
-- Dua role admin modul ditempatkan di urutan terakhir dengan isModuleAdmin = true.
INSERT INTO "ModuleRole" ("id", "moduleId", "code", "label", "sortOrder", "isModuleAdmin", "updatedAt")
SELECT v.id, v.module::"SpartaModuleId", v.code, v.label, v.sort, v.is_admin, CURRENT_TIMESTAMP
FROM (VALUES
  ('mr_building_branch_building_support', 'BUILDING', 'BRANCH BUILDING SUPPORT', 'Branch Building Support', 1, false),
  ('mr_building_branch_building_support_dokumentasi', 'BUILDING', 'BRANCH BUILDING SUPPORT DOKUMENTASI', 'Branch Building Support Dokumentasi', 2, false),
  ('mr_building_branch_building_coordinator', 'BUILDING', 'BRANCH BUILDING COORDINATOR', 'Branch Building Coordinator', 3, false),
  ('mr_building_branch_building_maintenance_manager', 'BUILDING', 'BRANCH BUILDING & MAINTENANCE MANAGER', 'Branch Building & Maintenance Manager', 4, false),
  ('mr_building_branch_manager', 'BUILDING', 'BRANCH MANAGER', 'Branch Manager', 5, false),
  ('mr_building_regional_manager', 'BUILDING', 'BUILDING & MAINTENANCE REGIONAL MANAGER', 'Building & Maintenance Regional Manager', 6, false),
  ('mr_building_energy_system_manager', 'BUILDING', 'BUILDING MAINTENANCE & ENERGY SYSTEM MANAGER', 'Building Maintenance & Energy System Manager', 7, false),
  ('mr_building_general_manager', 'BUILDING', 'BUILDING & MAINTENANCE GENERAL MANAGER', 'Building & Maintenance General Manager', 8, false),
  ('mr_building_pp_specialist', 'BUILDING', 'PROJECT PLANNING & DEVELOPMENT SPECIALIST', 'Project Planning & Development Specialist', 9, false),
  ('mr_building_pp_manager', 'BUILDING', 'PROJECT PLANNING & DEVELOPMENT MANAGER', 'Project Planning & Development Manager', 10, false),
  ('mr_building_dc_specialist', 'BUILDING', 'DC BUILDING & DEVELOPMENT SPECIALIST', 'DC Building & Development Specialist', 11, false),
  ('mr_building_dc_manager', 'BUILDING', 'DC BUILDING & DEVELOPMENT MANAGER', 'DC Building & Development Manager', 12, false),
  ('mr_building_dc_document_admin', 'BUILDING', 'DC DOCUMENT ADMIN', 'DC Document Admin', 13, false),
  ('mr_building_dev_gm', 'BUILDING', 'BUILDING & DEVELOPMENT GENERAL MANAGER', 'Building & Development General Manager', 14, false),
  ('mr_building_loc_dev_gm', 'BUILDING', 'LOCATION & DEVELOPMENT GENERAL MANAGER', 'Location & Development General Manager', 15, false),
  ('mr_building_property_director', 'BUILDING', 'PROPERTY DEVELOPMENT DIRECTOR', 'Property Development Director', 16, false),
  ('mr_building_kontraktor', 'BUILDING', 'KONTRAKTOR', 'Kontraktor', 17, false),
  ('mr_building_direktur_kontraktor', 'BUILDING', 'DIREKTUR KONTRAKTOR', 'Direktur Kontraktor', 18, false),
  ('mr_building_kontraktor_dc', 'BUILDING', 'KONTRAKTOR DC', 'Kontraktor DC', 19, false),
  ('mr_building_konsultan_soil', 'BUILDING', 'KONSULTAN SOIL INVESTIGATION', 'Konsultan Soil Investigation', 20, false),
  ('mr_building_konsultan_perencana', 'BUILDING', 'KONSULTAN PERENCANA', 'Konsultan Perencana', 21, false),
  ('mr_building_konsultan_pengawas_dc', 'BUILDING', 'KONSULTAN PENGAWAS DC', 'Konsultan Pengawas DC', 22, false),
  ('mr_building_store_controlling', 'BUILDING', 'STORE & BRANCH CONTROLLING SPECIALIST', 'Store & Branch Controlling Specialist', 23, true),
  ('mr_building_super_human', 'BUILDING', 'BUILDING & MAINTENANCE SUPER HUMAN', 'Building & Maintenance Super Human', 24, true)
) AS v(id, module, code, label, sort, is_admin)
WHERE EXISTS (SELECT 1 FROM "AppModule" m WHERE m."id" = v.module::"SpartaModuleId")
ON CONFLICT ("moduleId", "code") DO NOTHING;
