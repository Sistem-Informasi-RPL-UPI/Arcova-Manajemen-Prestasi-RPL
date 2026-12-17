
import { prisma } from "../lib/prisma";
async function main() {
  const data = await prisma.mahasiswaExtend.findUnique({
    where: { nim: "2405281" },
    select: {
      nim: true,
      mahasiswa: {
        select: {
          full_name: true,
          email: true,
        },
      },
    },
  });

  console.log("HASIL TES EMAIL:");
  console.dir(data, { depth: null });
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
