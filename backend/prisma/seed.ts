import 'dotenv/config';

import { PrismaClient } from '@prisma/client';

import { seedShortcuts } from '../src/data/seedShortcuts';

const prisma = new PrismaClient();
const dryRun = process.argv.includes('--dry-run') || process.env.SEED_DRY_RUN === 'true';

async function main() {
  if (dryRun) {
    console.log(`Seed dry run OK: ${seedShortcuts.length} shortcuts ready.`);
    console.log(seedShortcuts.map((shortcut) => shortcut.name).join('\n'));
    return;
  }

  for (const shortcut of seedShortcuts) {
    await prisma.shortcut.upsert({
      where: {
        id: slugId(shortcut.name),
      },
      create: {
        id: slugId(shortcut.name),
        ...shortcut,
      },
      update: shortcut,
    });
  }

  console.log(`Seeded ${seedShortcuts.length} Kathmandu shortcuts.`);
}

function slugId(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
