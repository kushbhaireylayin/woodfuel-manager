import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('admin123', 10)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dalailamainstitute.edu' },
    update: {},
    create: {
      email: 'admin@dalailamainstitute.edu',
      name: 'Admin User',
      password: password,
      role: 'SUPER_ADMIN'
    }
  })
  
  console.log('Admin user created:', admin)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())