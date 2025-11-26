// scripts/seed.ts
import 'dotenv/config';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

async function main() {
  console.log('Start seeding with sqlite3...');

  // Open the database
  const db = await open({
    filename: process.env.DATABASE_URL?.replace('file:', '') || './dev.db',
    driver: sqlite3.Database
  });

  try {
    await db.exec('BEGIN TRANSACTION;');

    // Create tables
    await db.exec(`
      CREATE TABLE IF NOT EXISTS User (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE,
        name TEXT
      );
      CREATE TABLE IF NOT EXISTS Category (
        id TEXT PRIMARY KEY,
        name TEXT,
        userId TEXT,
        FOREIGN KEY (userId) REFERENCES User(id)
      );
      CREATE TABLE IF NOT EXISTS CreditCard (
        id TEXT PRIMARY KEY,
        name TEXT,
        last4Digits TEXT,
        closingDay INTEGER,
        dueDay INTEGER,
        "limit" REAL,
        color TEXT,
        userId TEXT,
        FOREIGN KEY (userId) REFERENCES User(id)
      );
      CREATE TABLE IF NOT EXISTS "Transaction" (
        id TEXT PRIMARY KEY,
        description TEXT,
        amount REAL,
        date TEXT,
        type TEXT,
        categoryId TEXT,
        creditCardId TEXT,
        isInstallment BOOLEAN,
        installmentNumber INTEGER,
        totalInstallments INTEGER,
        installmentGroupId TEXT,
        userId TEXT,
        FOREIGN KEY (categoryId) REFERENCES Category(id),
        FOREIGN KEY (creditCardId) REFERENCES CreditCard(id),
        FOREIGN KEY (userId) REFERENCES User(id)
      );
    `);
    console.log('Tables created or already exist.');

    // Seed data
    const userId = 'user-demo-1';
    await db.run('INSERT OR IGNORE INTO User (id, email, name) VALUES (?, ?, ?)', userId, 'demo@cc-expense-pro.com', 'Demo User');

    const infraCatId = 'cat-infra-1';
    await db.run('INSERT OR IGNORE INTO Category (id, name, userId) VALUES (?, ?, ?)', infraCatId, 'Infrastructure', userId);

    const equipCatId = 'cat-equip-1';
    await db.run('INSERT OR IGNORE INTO Category (id, name, userId) VALUES (?, ?, ?)', equipCatId, 'Equipment', userId);

    const cardId = 'card-titanium-1';
    await db.run('INSERT OR IGNORE INTO CreditCard (id, name, last4Digits, closingDay, dueDay, "limit", color, userId) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      cardId, 'Titanium Card', '1234', 20, 28, 10000, '#c0c0c0', userId
    );

    // Seed transactions
    const totalInstallments = 10;
    const installmentGroupId = 'group-mbp-seed';
    for (let i = 0; i < totalInstallments; i++) {
      const installmentDate = new Date();
      installmentDate.setMonth(installmentDate.getMonth() + i);
      await db.run(
        'INSERT OR IGNORE INTO "Transaction" (id, description, amount, date, type, categoryId, creditCardId, isInstallment, installmentNumber, totalInstallments, installmentGroupId, userId) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        `txn-mbp-${i + 1}-seed`,
        `MacBook Pro M3 (${i + 1}/${totalInstallments})`,
        280.0,
        installmentDate.toISOString(),
        'EXPENSE',
        equipCatId,
        cardId,
        true,
        i + 1,
        totalInstallments,
        installmentGroupId,
        userId
      );
    }
    console.log('Seed data inserted.');

    await db.exec('COMMIT;');
    console.log('Seeding finished successfully.');

  } catch (e) {
    await db.exec('ROLLBACK;');
    console.error('Seeding failed:', e);
    process.exit(1);
  } finally {
    await db.close();
  }
}

main();
