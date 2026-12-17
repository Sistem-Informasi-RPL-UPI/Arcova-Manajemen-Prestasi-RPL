-- Record existing mahasiswa profile columns
ALTER TABLE `mahasiswa`
    ADD COLUMN `email` VARCHAR(255) NULL,
    ADD COLUMN `photo_url` VARCHAR(500) NULL;