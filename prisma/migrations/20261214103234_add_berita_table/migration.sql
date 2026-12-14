-- AlterTable
ALTER TABLE `category` ADD COLUMN `is_displayed` BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE `berita` (
    `id` CHAR(36) NOT NULL,
    `title` VARCHAR(300) NOT NULL,
    `excerpt` TEXT NOT NULL,
    `image` VARCHAR(500) NULL,
    `url` VARCHAR(500) NOT NULL,
    `order` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `berita_order_created_at_idx`(`order`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
