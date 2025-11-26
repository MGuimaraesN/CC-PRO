// prisma/seed.ts
import 'dotenv/config'; // Load .env file
import { PrismaClient, TransactionType } from '@prisma/client';

// The Prisma client will now correctly find the DATABASE_URL in process.env
const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding ...');

  // Create a demo user
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@cc-expense-pro.com' },
    update: {},
    create: {
      email: 'demo@cc-expense-pro.com',
      name: 'Demo User',
    },
  });
  console.log(`Created user: ${demoUser.name} (${demoUser.id})`);

  // Create categories
  const infraCategory = await prisma.category.upsert({
    where: { userId_name: { userId: demoUser.id, name: 'Infrastructure' } },
    update: {},
    create: {
      name: 'Infrastructure',
      userId: demoUser.id,
    },
  });

  const equipCategory = await prisma.category.upsert({
    where: { userId_name: { userId: demoUser.id, name: 'Equipment' } },
    update: {},
    create: {
      name: 'Equipment',
      userId: demoUser.id,
    },
  });
  console.log('Created categories: Infrastructure, Equipment');

  // Create credit cards
  const card1 = await prisma.creditCard.upsert({
    where: { id: 'card-1-seed' },
    update: {},
    create: {
      id: 'card-1-seed',
      name: 'Titanium Card',
      last4Digits: '1234',
      closingDay: 20,
      dueDay: 28,
      limit: 10000,
      color: '#c0c0c0',
      userId: demoUser.id,
    },
  });

  const card2 = await prisma.creditCard.upsert({
    where: { id: 'card-2-seed' },
    update: {},
    create: {
      id: 'card-2-seed',
      name: 'Black Card',
      last4Digits: '5678',
      closingDay: 5,
      dueDay: 15,
      limit: 25000,
      color: '#000000',
      userId: demoUser.id,
    },
  });
  console.log('Created credit cards: Titanium Card, Black Card');

  // Create mock transactions
  await prisma.transaction.upsert({
    where: { id: 'txn-1-seed' },
    update: {},
    create: {
      id: 'txn-1-seed',
      description: 'AWS Infrastructure',
      amount: 150.0,
      date: new Date(),
      type: TransactionType.EXPENSE,
      categoryId: infraCategory.id,
      tags: 'cloud,devops',
      isRecurring: true,
      userId: demoUser.id,
    },
  });

  // Create installment transactions for MacBook Pro
  const installmentGroupId = 'group-mbp-seed';
  const totalInstallments = 10;
  const totalAmount = 2800.00;
  const baseAmount = Math.floor((totalAmount / totalInstallments) * 100) / 100;
  const remainder = Number((totalAmount - baseAmount * totalInstallments).toFixed(2));

  for (let i = 0; i < totalInstallments; i++) {
    const installmentDate = new Date();
    installmentDate.setMonth(installmentDate.getMonth() + i);
    const installmentAmount = i === 0 ? baseAmount + remainder : baseAmount;

    await prisma.transaction.upsert({
      where: { id: `txn-mbp-${i + 1}-seed` },
      update: {},
      create: {
        id: `txn-mbp-${i + 1}-seed`,
        description: `MacBook Pro M3 (${i + 1}/${totalInstallments})`,
        amount: installmentAmount,
        date: installmentDate,
        type: TransactionType.EXPENSE,
        categoryId: equipCategory.id,
        creditCardId: card1.id,
        tags: 'hardware,apple',
        isInstallment: true,
        installmentNumber: i + 1,
        totalInstallments: totalInstallments,
        installmentGroupId: installmentGroupId,
        userId: demoUser.id,
      },
    });
  }
  console.log('Created mock transactions, including 10 installments for MacBook Pro.');

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
