import { pipeline } from '@xenova/transformers';
import { promises as fs } from 'fs';

// The 3 personas we want to generate embeddings for
const PERSONAS = [
  {
    id: 'warehouse-raver',
    description: 'Late 20s, Williamsburg/Bushwick, house/techno, warehouse parties, dive bars, budget-conscious, underground scene'
  },
  {
    id: 'culture-connoisseur',
    description: 'Early 30s, UES/Midtown, art galleries, theater, museums, willing to spend, sophisticated taste'
  },
  {
    id: 'curious-newcomer',
    description: 'Early 20s, Roosevelt Island, masters student, indie music, comedy shows, new to city, foodie, free/cheap events'
  }
];

async function generatePersonaEmbeddings() {
  console.log('Loading embedding model...');
  const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  console.log('Model loaded!\n');

  const personaEmbeddings = {};

  for (const persona of PERSONAS) {
    console.log(`Generating embedding for: ${persona.id}`);
    const output = await embedder(persona.description, { pooling: 'mean', normalize: true });
    const embedding = Array.from(output.data);
    personaEmbeddings[persona.id] = embedding;
    console.log(`✓ Generated ${embedding.length}-dimensional embedding\n`);
  }

  // Save to a JSON file
  const outputPath = './public/data/persona-embeddings.json';
  await fs.mkdir('./public/data', { recursive: true });
  await fs.writeFile(
    outputPath,
    JSON.stringify(personaEmbeddings, null, 2)
  );

  console.log(`✅ Persona embeddings saved to ${outputPath}`);
  console.log('\nYou can now use these embeddings in your personas.js file.');
}

generatePersonaEmbeddings().catch(console.error);
