import { PrismaClient } from "@prisma/client";
import seed from "../data/businesses.json";
import type { Business as BusinessSeed } from "../lib/types";

const prisma = new PrismaClient();

/**
 * Seed script: import businesses + products from data/businesses.json.
 * Each product gets a default stock of 999 (effectively unlimited for MVP).
 * Run via: npx prisma db seed
 */

async function main() {
  console.log("Seeding database from data/businesses.json...");

  const businesses = seed as BusinessSeed[];

  for (const biz of businesses) {
    console.log(`  ✓ ${biz.name} (${biz.products.length} products)`);

    // Upsert the business
    await prisma.business.upsert({
      where: { id: biz.id },
      update: {
        name: biz.name,
        category: biz.category,
        description: biz.description,
        whatsapp: biz.whatsapp,
        emoji: biz.emoji,
        imageUrl: biz.imageUrl ?? null,
        hasOwnDelivery: biz.hasOwnDelivery ?? false,
        merchantType: biz.merchantType ?? "shop",
        hours: biz.hours as any, // Prisma Json field
      },
      create: {
        id: biz.id,
        name: biz.name,
        category: biz.category,
        description: biz.description,
        whatsapp: biz.whatsapp,
        emoji: biz.emoji,
        imageUrl: biz.imageUrl ?? null,
        hasOwnDelivery: biz.hasOwnDelivery ?? false,
        merchantType: biz.merchantType ?? "shop",
        hours: biz.hours as any,
      },
    });

    // Upsert each product
    for (const prod of biz.products) {
      await prisma.product.upsert({
        where: { id: prod.id },
        update: {
          name: prod.name,
          price: prod.price,
          unit: prod.unit ?? null,
          imageUrl: prod.imageUrl ?? null,
          stock: 999, // Default stock (effectively unlimited for MVP)
        },
        create: {
          id: prod.id,
          businessId: biz.id,
          name: prod.name,
          price: prod.price,
          unit: prod.unit ?? null,
          imageUrl: prod.imageUrl ?? null,
          stock: 999,
        },
      });
    }
  }

  console.log(`\n✅ Seeded ${businesses.length} businesses with products.`);
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
