import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Delete existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // Users
  const user1 = await prisma.user.create({
    data: {
      name: "Ali Khan",
      email: "ali@example.com",
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: "Sara Ahmed",
      email: "sara@example.com",
    },
  });

  // Products
  await prisma.product.createMany({
    data: [
      {
        name: "Laptop",
        price: 1200,
        stock: 15,
      },
      {
        name: "Keyboard",
        price: 40,
        stock: 50,
      },
      {
        name: "Mouse",
        price: 25,
        stock: 75,
      },
      {
        name: "Monitor",
        price: 250,
        stock: 20,
      },
      {
        name: "Headphones",
        price: 80,
        stock: 35,
      },
    ],
  });

  console.log("✅ Database seeded successfully!");
  console.log("Users:");
  console.log(user1);
  console.log(user2);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });