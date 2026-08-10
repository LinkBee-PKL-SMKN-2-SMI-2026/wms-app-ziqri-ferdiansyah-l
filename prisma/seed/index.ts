import 'dotenv/config';
import { PrismaClient } from '../../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';
import { create } from 'node:domain';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Mulai melakukan seeding data...');

  const hashpass = await bcrypt.hash('admin123', 10);

  const adminUser = await prisma.users.upsert({
    where: { email: 'admin@wms.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@wms.com',
      password: hashpass,
      role: 'ADMIN',
    },
  });

  const elektronik = await prisma.categories.upsert({
    where: { name: 'Elektronik' },
    update: {},
    create: {
      name: 'Elektronik',
      description: 'barang yang mangalirkan listrik',
    },
  });

  const furniture = await prisma.categories.upsert({
    where: { name: 'Furniture' },
    update: {},
    create: {
      name: 'Furniture',
      description: 'peralatan rumah',
    },
  });

  const atk = await prisma.categories.upsert({
    where: { name: 'ATK' },
    update: {},
    create: {
      name: 'ATK',
      description: 'alat tulis kantor',
    },
  });

  const rak_a1 = await prisma.locations.upsert({
    where: { code: 'a1b32' },
    update: {},
    create: {
      name: 'Rak A1',
      code: 'a1b32',
    },
  });

  const rak_a2 = await prisma.locations.upsert({
    where: { code: 'a2b23' },
    update: {},
    create: {
      name: 'Rak A2',
      code: 'a2b23',
    },
  });

  const gudang_b1 = await prisma.locations.upsert({
    where: { code: 'b1a32' },
    update: {},
    create: {
      name: 'Gudang B1',
      code: 'b1a32',
    },
  });

  await prisma.products.upsert({
    where: { sku: 'nb1a2' },
    update: {},
    create: {
      name: 'TV',
      sku: 'nb1a2',
      description: 'Television',
      stock: 30,
      minimumStock: 2,
      categoryId: elektronik.id,
      locationId: rak_a1.id,
      
    },
  });

    await prisma.products.upsert({
      where: { sku: 'nb123' },
      update: {},
      create: {
        name: 'Sofa',
        sku: 'nb123',
        description: 'Kursi Sofa',
        stock: 25,
        minimumStock: 5,
        categoryId: furniture.id,
        locationId: gudang_b1.id,
      },
    });

    await prisma.products.upsert({
      where: { sku: 'na321' },
      update: {},
      create: {
        name: 'Pensil',
        sku: 'na321',
        description: 'Alat Tulis',
        stock: 100,
        minimumStock: 50,
        categoryId: atk.id,
        locationId: rak_a2.id,
      },
    });

    await prisma.products.upsert({
      where: { sku: 'nl2a1' },
      update: {},
      create: {
        name: 'Laptop',
        sku: 'nl2a1',
        description: 'Laptop Gaming',
        stock: 50,
        minimumStock: 30,
        categoryId: elektronik.id,
        locationId: rak_a1.id,
      },
    });

    await prisma.products.upsert({
      where: { sku: 'np1b2' },
      update: {},
      create: {
        name: 'Pulpen',
        sku: 'np1b2',
        description: 'Pulpen Kantor',
        stock: 130,
        minimumStock: 100,
        categoryId: atk.id,
        locationId: rak_a2.id,
      }
    })

  //  Seed Example 3
  // const example3 = await prisma.example.upsert({
  //   where: { name: 'Monitor Samsung 24 inch' },
  //   update: {},
  //   create: {
  //     name: 'Monitor Samsung 24 inch',
  //     description: 'Monitor LED full HD',
  //     isActive: false,
  //     items: {
  //       create: [
  //         { productName: 'Samsung Odyssey G3 24"', quantity: 7, price: 2800000 },
  //       ],
  //     },
  //   },
  //   include: { items: true },
  // });

  console.log('✅ Seeding selesai! Data yang dibuat:');
  console.log({  });
}

main()
  .catch((e) => {
    console.error('❌ Error saat seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
