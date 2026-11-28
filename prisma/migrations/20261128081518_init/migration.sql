-- CreateTable
CREATE TABLE `mahasiswa_extend` (
    `id` VARCHAR(191) NOT NULL,
    `nim` VARCHAR(10) NOT NULL,
    `total_prestasi` INTEGER UNSIGNED NOT NULL DEFAULT 0,
    `poins` INTEGER UNSIGNED NOT NULL DEFAULT 0,

    UNIQUE INDEX `mahasiswa_extend_nim_key`(`nim`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `category_group` (
    `id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(100) NOT NULL,
    `order` SMALLINT UNSIGNED NOT NULL DEFAULT 0,

    INDEX `category_group_title_order_idx`(`title`, `order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `category` (
    `id` VARCHAR(191) NOT NULL,
    `group_id` VARCHAR(191) NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `format` JSON NOT NULL,
    `calculation_method` ENUM('Matrix', 'Average') NOT NULL,
    `calculation` JSON NULL,

    UNIQUE INDEX `category_group_id_title_key`(`group_id`, `title`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `achievement` (
    `id` VARCHAR(191) NOT NULL,
    `category_id` VARCHAR(191) NOT NULL,
    `mahasiswa_id` VARCHAR(191) NOT NULL,
    `poin` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    `identifier_month` VARCHAR(7) NOT NULL,
    `data` JSON NOT NULL,
    `created_at` DATETIME(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    INDEX `achievement_category_id_idx`(`category_id`),
    INDEX `achievement_mahasiswa_id_identifier_month_idx`(`mahasiswa_id`, `identifier_month`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `files` (
    `id` VARCHAR(191) NOT NULL,
    `mimetypes` VARCHAR(10) NOT NULL,
    `attachment_path` VARCHAR(500) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `contest` (
    `id` CHAR(36) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `deadline` DATETIME(0) NOT NULL,
    `link` VARCHAR(500) NOT NULL,
    `thumbnail` VARCHAR(500) NOT NULL,
    `is_displayed` BOOLEAN NOT NULL DEFAULT false,

    INDEX `contest_is_displayed_deadline_idx`(`is_displayed`, `deadline`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `category` ADD CONSTRAINT `category_group_id_fkey` FOREIGN KEY (`group_id`) REFERENCES `category_group`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `achievement` ADD CONSTRAINT `achievement_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `category`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `achievement` ADD CONSTRAINT `achievement_mahasiswa_id_fkey` FOREIGN KEY (`mahasiswa_id`) REFERENCES `mahasiswa_extend`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
