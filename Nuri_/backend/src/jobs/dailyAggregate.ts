import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { syncDailyKoreaFeeds } from '../services/magazineAggregator';

dotenv.config();
const prisma = new PrismaClient();

/**
 * Render Workflows / Cron Job:
 * 1. Aggregates ClickEvents Into DailyClickStat By Country.
 * 2. Updates ProductOffer.LastCheckedAt Timestamp.
 * 3. Syncs NURI Daily Korea RSS Magazine Feeds.
 */
async function run() {
  const today = new Date().toISOString().slice(0, 10);
  console.log(`[Render Workflow] Running daily aggregation for ${today}...`);

  const grouped = await prisma.clickEvent.groupBy({
    by: ['country'],
    _count: { id: true },
  });

  for (const row of grouped) {
    const clicks = row._count.id;
    const estEarnings = Number((clicks * 0.072).toFixed(2));
    await prisma.dailyClickStat.upsert({
      where: { date_country: { date: today, country: row.country } },
      update: { clicks, estEarnings },
      create: { date: today, country: row.country, clicks, estEarnings },
    });
  }

  await prisma.productOffer.updateMany({
    data: { lastCheckedAt: new Date() },
  });

  const geminiKeys = [
    process.env.GEMINI_API_KEY_1,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY_4,
    process.env.GEMINI_API_KEY_5,
    process.env.GEMINI_API_KEY_6,
    process.env.GEMINI_API_KEY,
  ].filter((k): k is string => Boolean(k && k.trim()));
  await syncDailyKoreaFeeds(prisma, geminiKeys);

  console.log(`[Render Workflow] Aggregated ${grouped.length} country buckets.`);
}

run()
  .catch((err) => {
    console.error('[Render Workflow] Error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
