-- F106: solo contatori personali aggregati, nessuno storico o modifica dei dati esistenti.
CREATE TABLE IF NOT EXISTS `visiteRapideAzienda` (
  `id` varchar(36) NOT NULL,
  `companyId` varchar(36) NOT NULL,
  `userUuid` varchar(36) NOT NULL,
  `path` varchar(160) NOT NULL,
  `count` bigint unsigned NOT NULL DEFAULT 0,
  `last` bigint unsigned NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `createdBy` varchar(36) NULL,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `updatedBy` varchar(36) NULL,
  `deletedAt` timestamp NULL,
  `deletedBy` varchar(36) NULL,
  `version` int NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `visite_rapide_azienda_company_user_path_unique` (`companyId`, `userUuid`, `path`)
);
