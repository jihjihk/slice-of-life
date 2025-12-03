import { pipeline } from '@xenova/transformers';
import { promises as fs } from 'fs';
import { parse as parseDate, isAfter, isBefore, addWeeks, startOfWeek, endOfWeek, getDay } from 'date-fns';
import csv from 'csv-parser';
import { createReadStream } from 'fs';
import { getBorough } from './neighborhood-mapping.js';

// Initialize embedding model
let embedder = null;

async function getEmbedder() {
  if (!embedder) {
    console.log('Loading embedding model (this may take a minute on first run)...');
    embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    console.log('Model loaded successfully!');
  }
  return embedder;
}

// Parse various date formats from the CSV
function parseEventDate(dateString) {
  if (!dateString) {
    return { start: null, end: null, display: 'TBA' };
  }

  const now = new Date();
  const currentYear = now.getFullYear();

  try {
    // Handle "Thru [Month Day]" format
    if (dateString.includes('Thru') || dateString.includes('thru')) {
      const match = dateString.match(/thru\s+([A-Za-z]+\s+\d+)/i);
      if (match) {
        const endDateStr = match[1] + `, ${currentYear}`;
        const end = parseDate(endDateStr, 'MMM d, yyyy', now);
        return { start: now, end, display: dateString };
      }
    }

    // Handle "Extended thru [Month Day]" format
    if (dateString.includes('Extended')) {
      const match = dateString.match(/thru\s+([A-Za-z]+\s+\d+,\s+\d+)/i);
      if (match) {
        const end = parseDate(match[1], 'MMM d, yyyy', now);
        return { start: now, end, display: dateString };
      }
    }

    // Handle date ranges like "Dec 1 - Dec 28" or "Nov 21 - Dec 21"
    if (dateString.includes(' - ')) {
      const [startStr, endStr] = dateString.split(' - ').map(s => s.trim());

      // Try parsing with year first
      let start, end;
      try {
        start = parseDate(startStr, 'MMM d, yyyy', now);
      } catch {
        start = parseDate(startStr + `, ${currentYear}`, 'MMM d, yyyy', now);
      }

      try {
        end = parseDate(endStr, 'MMM d, yyyy', now);
      } catch {
        end = parseDate(endStr + `, ${currentYear}`, 'MMM d, yyyy', now);
      }

      return { start, end, display: dateString };
    }

    // Handle "Month Day, Year" format (e.g., "Dec 31, 2024 - Jan 2, 2025")
    if (dateString.includes(',')) {
      const dates = dateString.split(' - ');
      if (dates.length === 2) {
        const start = parseDate(dates[0].trim(), 'MMM d, yyyy', now);
        const end = parseDate(dates[1].trim(), 'MMM d, yyyy', now);
        return { start, end, display: dateString };
      } else {
        const date = parseDate(dateString, 'MMM d, yyyy', now);
        return { start: date, end: date, display: dateString };
      }
    }

    // Handle "M/D" format (e.g., "12/14")
    if (dateString.match(/^\d{1,2}\/\d{1,2}$/)) {
      const [month, day] = dateString.split('/').map(Number);
      const date = new Date(currentYear, month - 1, day);
      // If date is in the past, assume next year
      if (isBefore(date, now)) {
        date.setFullYear(currentYear + 1);
      }
      return { start: date, end: date, display: dateString };
    }

    // Handle recurring formats
    if (dateString.includes('Nightly') || dateString.includes('nightly')) {
      return { start: now, end: addWeeks(now, 52), display: dateString };
    }

    if (dateString.includes('Weekly') || dateString.includes('weekly')) {
      return { start: now, end: addWeeks(now, 52), display: dateString };
    }

    if (dateString.includes('Monthly') || dateString.includes('monthly')) {
      return { start: now, end: addWeeks(now, 52), display: dateString };
    }

    // Handle day-specific recurring (e.g., "Thursdays 9:30pm", "Mondays 8pm")
    const dayMatch = dateString.match(/(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)s?/i);
    if (dayMatch) {
      return { start: now, end: addWeeks(now, 52), display: dateString };
    }

    // Handle "Thru the season"
    if (dateString.includes('season')) {
      return { start: now, end: addWeeks(now, 12), display: dateString };
    }

    // Handle "Check schedule"
    if (dateString.includes('schedule')) {
      return { start: now, end: addWeeks(now, 4), display: dateString };
    }

  } catch (error) {
    console.warn(`Could not parse date: "${dateString}". Using default.`);
  }

  // Default: assume it's an upcoming event
  return { start: now, end: addWeeks(now, 4), display: dateString };
}

// Determine time context relative to today
function getTimeContext(startDate, endDate) {
  if (!startDate) return 'upcoming';

  const now = new Date();
  const nextWeekStart = startOfWeek(addWeeks(now, 1), { weekStartsOn: 1 });
  const nextWeekEnd = endOfWeek(addWeeks(now, 1), { weekStartsOn: 1 });
  const twoWeeksEnd = endOfWeek(addWeeks(now, 2), { weekStartsOn: 1 });

  // Check if event is this weekend (Friday-Sunday)
  const today = getDay(now);
  const thisWeekend = today >= 5; // Friday or later
  if (thisWeekend && startDate <= endOfWeek(now, { weekStartsOn: 1 })) {
    return 'thisWeekend';
  }

  // Check if event is next week
  if (startDate >= nextWeekStart && startDate <= nextWeekEnd) {
    return 'nextWeek';
  }

  // Check if event is within 2 weeks
  if (startDate <= twoWeeksEnd) {
    return 'next2Weeks';
  }

  return 'upcoming';
}

// Categorize price into tiers
function categorizePrice(priceString) {
  if (!priceString) {
    return { raw: priceString, tier: 'unknown', min: null, max: null };
  }

  const lower = priceString.toLowerCase();

  // Free events
  if (lower.includes('free') || lower === 'free admission' || lower.includes('$0')) {
    return { raw: priceString, tier: 'free', min: 0, max: 0 };
  }

  // Extract numbers
  const numbers = priceString.match(/\$?(\d+\.?\d*)/g);
  if (!numbers || numbers.length === 0) {
    return { raw: priceString, tier: 'unknown', min: null, max: null };
  }

  // Clean numbers
  const prices = numbers.map(n => parseFloat(n.replace('$', '')));
  const min = Math.min(...prices);
  const max = Math.max(...prices);

  // Determine tier
  let tier = 'unknown';
  if (max === 0) tier = 'free';
  else if (max <= 30) tier = 'budget';
  else if (max <= 100) tier = 'moderate';
  else tier = 'premium';

  return { raw: priceString, tier, min, max };
}

// Generate embedding for text
async function generateEmbedding(text) {
  const model = await getEmbedder();
  const output = await model(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data);
}

// Read CSV and parse events
async function readCSV(filePath) {
  return new Promise((resolve, reject) => {
    const events = [];
    createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => events.push(row))
      .on('end', () => resolve(events))
      .on('error', reject);
  });
}

// Main processing function
async function processEvents() {
  console.log('Starting event preprocessing...\n');

  // Read CSV
  console.log('Reading CSV file...');
  const csvPath = './data/events.csv';
  const rawEvents = await readCSV(csvPath);
  console.log(`Found ${rawEvents.length} events\n`);

  // Process each event
  const processedEvents = [];

  for (let i = 0; i < rawEvents.length; i++) {
    const raw = rawEvents[i];
    console.log(`Processing event ${i + 1}/${rawEvents.length}: ${raw.Name}`);

    // Parse date
    const dateInfo = parseEventDate(raw.Date);

    // Parse price
    const priceInfo = categorizePrice(raw.Price);

    // Get borough
    const borough = getBorough(raw.Neighbourhood);

    // Parse categories
    const categories = raw.Category
      ? raw.Category.split(',').map(c => c.trim().toLowerCase())
      : [];

    // Generate embedding text (combine name, description, and categories)
    const embeddingText = `${raw.Name}. ${raw.Description} ${categories.join(' ')}`;
    const embedding = await generateEmbedding(embeddingText);

    // Get time context
    const timeContext = getTimeContext(dateInfo.start, dateInfo.end);

    // Create processed event
    const processedEvent = {
      id: `evt_${String(i + 1).padStart(3, '0')}`,
      name: raw.Name,
      description: raw.Description,
      dateRange: {
        start: dateInfo.start && !isNaN(dateInfo.start.getTime()) ? dateInfo.start.toISOString() : null,
        end: dateInfo.end && !isNaN(dateInfo.end.getTime()) ? dateInfo.end.toISOString() : null,
        display: dateInfo.display
      },
      isRecurring: raw.Recurring && (raw.Recurring.toLowerCase() !== 'false' && raw.Recurring.toLowerCase() !== 'no'),
      price: priceInfo,
      location: {
        neighborhood: raw.Neighbourhood || 'Unknown',
        borough: borough,
        address: raw.Location || ''
      },
      categories: categories,
      source: raw.Source || 'Unknown',
      website: raw.Website || '',
      embedding: embedding,
      timeContext: timeContext
    };

    processedEvents.push(processedEvent);
  }

  // Create output object
  const output = {
    events: processedEvents,
    metadata: {
      lastUpdated: new Date().toISOString(),
      totalEvents: processedEvents.length,
      dateRange: {
        earliest: processedEvents
          .map(e => e.dateRange.start)
          .filter(Boolean)
          .sort()[0] || null,
        latest: processedEvents
          .map(e => e.dateRange.end)
          .filter(Boolean)
          .sort()
          .reverse()[0] || null
      }
    }
  };

  // Write to file
  console.log('\nWriting to public/data/events.json...');
  await fs.mkdir('./public/data', { recursive: true });
  await fs.writeFile(
    './public/data/events.json',
    JSON.stringify(output, null, 2)
  );

  console.log(`\n✅ Successfully processed ${processedEvents.length} events!`);

  // Calculate file size
  const stats = await fs.stat('./public/data/events.json');
  const fileSizeKB = (stats.size / 1024).toFixed(2);
  console.log(`📦 Output file size: ${fileSizeKB} KB`);

  // Show statistics
  const tierCounts = processedEvents.reduce((acc, e) => {
    acc[e.price.tier] = (acc[e.price.tier] || 0) + 1;
    return acc;
  }, {});

  const boroughCounts = processedEvents.reduce((acc, e) => {
    acc[e.location.borough] = (acc[e.location.borough] || 0) + 1;
    return acc;
  }, {});

  console.log('\n📊 Statistics:');
  console.log('Price tiers:', tierCounts);
  console.log('Boroughs:', boroughCounts);
}

// Run the script
processEvents().catch(console.error);
