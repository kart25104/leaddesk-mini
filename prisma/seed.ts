import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin1234", 12);

  await prisma.admin.upsert({
    where: { email: "admin@leaddesk.dev" },
    update: {},
    create: {
      email: "admin@leaddesk.dev",
      passwordHash,
    },
  });

  console.log("Seeded demo admin: admin@leaddesk.dev / admin1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
