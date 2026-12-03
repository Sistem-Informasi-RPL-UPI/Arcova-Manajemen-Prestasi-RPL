-- CreateTable
CREATE TABLE `mahasiswa` (
    `id` VARCHAR(191) NOT NULL,
    `nim` VARCHAR(10) NOT NULL,
    `full_name` VARCHAR(100) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `angkatan` VARCHAR(4) NOT NULL,

    UNIQUE INDEX `mahasiswa_nim_key`(`nim`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `dosen` (
    `id` VARCHAR(191) NOT NULL,
    `nip` VARCHAR(10) NOT NULL,
    `full_name` VARCHAR(100) NOT NULL,

    UNIQUE INDEX `dosen_nip_key`(`nip`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `mahasiswa_extend` ADD CONSTRAINT `mahasiswa_extend_id_fkey` FOREIGN KEY (`id`) REFERENCES `mahasiswa`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
