/*
  Warnings:

  - You are about to alter the column `nivel` on the `admins` table. The data in that column could be lost. The data in that column will be cast from `SmallInt` to `Enum(EnumId(1))`.

*/
-- AlterTable
ALTER TABLE `admins` ADD COLUMN `ativo` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `lastLogin` DATETIME(3) NULL,
    MODIFY `nivel` ENUM('SUPER_ADMIN', 'ADMIN_GERAL', 'ADMIN_BASICO') NOT NULL DEFAULT 'ADMIN_BASICO';
