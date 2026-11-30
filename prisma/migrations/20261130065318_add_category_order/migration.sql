-- AlterTable
ALTER TABLE `category` ADD COLUMN `order` SMALLINT UNSIGNED NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX `category_group_id_order_idx` ON `category`(`group_id`, `order`);
