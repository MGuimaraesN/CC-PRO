// scripts/test-prisma.ts
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

async function testPrisma() {
  console.log('Attempting to create PrismaClient...');
  try {
    const prisma = new PrismaClient();
    console.log('PrismaClient created successfully.');

    console.log('Attempting to connect...');
    await prisma.$connect();
    console.log('Connection successful.');

    console.log('Attempting to disconnect...');
    await prisma.$disconnect();
    console.log('Disconnection successful.');

    console.log('Prisma test completed without errors.');
  } catch (e) {
    console.error('An error occurred during the Prisma test:');
    console.error(e);
    process.exit(1);
  }
}

testPrisma();
