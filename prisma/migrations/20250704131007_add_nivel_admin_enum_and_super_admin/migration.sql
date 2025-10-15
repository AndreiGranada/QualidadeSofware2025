/*
  Warnings:

  - You are about to drop the column `lastLogin` on the `admins` table. All the data in the column will be lost.
  - You are about to alter the column `nivel` on the `admins` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(1))` to `Enum(EnumId(1))`.

*/
-- AlterTable
ALTER TABLE `admins` DROP COLUMN `lastLogin`,
    MODIFY `nivel` ENUM('OPERADOR', 'MODERADOR', 'ADMINISTRADOR', 'SUPER_ADMIN') NOT NULL DEFAULT 'MODERADOR';
