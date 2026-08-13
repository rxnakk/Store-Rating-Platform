import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from './src/prisma/prisma.service';

async function createStoreOwner() {
  const prisma = new PrismaService();

  await prisma.$connect();

  const email = 'owner@store.com';
  const password = 'Owner@123';

  const existingOwner = await prisma.users.findUnique({
    where: { email },
  });

  if (existingOwner) {
    console.log('Store owner already exists.');
    await prisma.$disconnect();
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const owner = await prisma.users.create({
    data: {
      name: 'Store Owner',
      email,
      password: hashedPassword,
      address: 'Owner Address',
      role: 'STORE_OWNER',
    },
  });

  console.log('Store owner created successfully!');
  console.log('Email:', owner.email);
  console.log('Password:', password);

  await prisma.$disconnect();
}

createStoreOwner().catch((error) => {
  console.error('Failed to create store owner:', error);
  process.exit(1);
});