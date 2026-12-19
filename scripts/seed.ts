import 'dotenv/config';
import { createSeedData } from '../src/data/seedData';

async function runSeed() {
  const dataset = createSeedData();
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseKey) {
    const res = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/timetable_state`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify({
        id: 'default',
        payload: dataset,
        updated_at: new Date().toISOString(),
      }),
    });

    if (!res.ok) {
      throw new Error(`Supabase seed failed with status ${res.status}`);
    }
    console.log('Seeded Supabase timetable_state successfully.');
  } else {
    console.log(
      `Generated local seed dataset: ${dataset.teachers.length} teachers, ${dataset.classes.length} classes, ${dataset.rooms.length} rooms, ${dataset.lessons.length} lessons.`,
    );
  }
}

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
