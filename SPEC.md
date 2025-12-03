# SliceOfLife - Personalized NYC Events Newsletter

## Overview
SliceOfLife is a personalized NYC events discovery platform that uses AI to match users with relevant events, pop-ups, concerts, and activities based on their interests, neighborhoods, and preferences.

## Product Goals
- **Primary**: Demo a working prototype showing personalized event recommendations
- **Secondary**: Validate the concept of AI-powered event curation for NYC
- **Future**: Scale to email delivery, user accounts, automated data ingestion

---

## Technical Architecture

### Tech Stack
- **Frontend**: React (Create React App or Vite)
- **Backend**: Node.js (preprocessing only, no runtime server)
- **Hosting**: Cloudflare Pages (free tier)
- **Data Storage**: Static JSON files (no database)
- **AI/ML**: Sentence transformers for embeddings + client-side similarity matching

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                     DATA PREPROCESSING                       │
│  (Run manually when CSV updates)                            │
│                                                              │
│  CSV → Parse/Clean → Generate Embeddings → JSON Output     │
└─────────────────────────────────────────────────────────────┘
                              ↓
                    events.json (deployed)
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT-SIDE APP                         │
│                                                              │
│  User Input → Embed Preferences → Cosine Similarity →       │
│  Rank Events → Display Top 4-5                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Model

### Event Schema (events.json)
```json
{
  "events": [
    {
      "id": "evt_001",
      "name": "Pop Up Collective",
      "description": "Pop-Up Collective NYC brings together local designers...",
      "dateRange": {
        "start": "2024-12-01",
        "end": "2024-12-28",
        "display": "Dec 1 - Dec 28"
      },
      "isRecurring": false,
      "price": {
        "raw": "Free",
        "tier": "free",
        "min": 0,
        "max": 0
      },
      "location": {
        "neighborhood": "Noho",
        "borough": "manhattan",
        "address": "57 Bond Street, New York",
        "coordinates": null
      },
      "categories": ["pop up", "art", "clothes", "gifts", "artwork", "jewelry", "fashion", "crafts"],
      "source": "The Skint",
      "website": "https://www.popupcollectivenyc.com/",
      "embedding": [0.123, -0.456, 0.789, ...],  // 384-dim vector from all-MiniLM-L6-v2
      "tags": {
        "interests": ["art", "fashion", "shopping", "local artisans"],
        "vibes": ["creative", "community", "indie"],
        "ageGroups": ["20s", "30s"],
        "priceRange": ["free", "budget"]
      },
      "timeContext": "thisWeek" | "nextWeek" | "next2Weeks" | "upcoming"
    }
  ],
  "metadata": {
    "lastUpdated": "2024-12-02T00:00:00Z",
    "totalEvents": 150,
    "dateRange": {
      "earliest": "2024-12-01",
      "latest": "2026-04-19"
    }
  }
}
```

### User Preference Schema
```json
{
  "input": "Late 20s, lives in Williamsburg, into house and techno...",
  "structured": {
    "age": "20s",
    "neighborhoods": ["Williamsburg", "Bushwick"],
    "boroughs": ["brooklyn"],
    "interests": ["house music", "techno", "warehouse parties"],
    "pricePreference": "budget",
    "preferences": ["dive bars", "nightlife", "underground"]
  },
  "embedding": [0.234, -0.567, ...]  // Generated from input text
}
```

---

## User Experience Flow

### 1. Landing Page
- Hero section with tagline: "Your personalized NYC events, curated by AI"
- Brief description of how it works
- CTA: "Get Started"

### 2. Preference Input Page

#### Layout
```
┌────────────────────────────────────────────────────┐
│  Tell us about yourself                            │
│                                                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│  │ Persona 1│ │ Persona 2│ │ Persona 3│         │
│  └──────────┘ └──────────┘ └──────────┘         │
│                                                    │
│  ┌──────────────────────────────────────────┐    │
│  │ Describe yourself...                      │    │
│  │ (e.g., "Late 20s, into indie music...")  │    │
│  │                                           │    │
│  └──────────────────────────────────────────┘    │
│                                                    │
│  Or use our form ↓                                │
│                                                    │
│  [Form fields appear when clicked]                │
│                                                    │
│          [Get My Recommendations]                 │
└────────────────────────────────────────────────────┘
```

#### Quick-Select Personas
1. **The Warehouse Raver**
   - Late 20s, Williamsburg/Bushwick
   - House/techno, warehouse parties, dive bars
   - Budget-conscious, loves underground scene

2. **The Culture Connoisseur**
   - Early 30s, UES/Midtown
   - Art galleries, theater, museums
   - Willing to spend, weekends, sophisticated taste

3. **The Curious Newcomer**
   - Early 20s, Roosevelt Island, masters student
   - Indie music, comedy shows, new to city
   - Foodie, free/cheap events, exploring NYC

#### Natural Language Input
- Large textarea (primary input method)
- Placeholder text with examples:
  - "Late 20s, live in East Village, love indie concerts and comedy shows"
  - "30s professional in UWS, into art galleries and wine bars"
  - "College student in Brooklyn, looking for free events and live music"

#### Optional Structured Form (collapsed by default)
When user clicks "Or use our form":
- **Age Group**: 20s / 30s / 40+ (buttons)
- **Neighborhoods**: Multi-select dropdown or chips
- **Interests**: Checkboxes with common categories
  - Music: Techno/House, Indie/Rock, Hip-hop, Jazz, Classical
  - Arts: Galleries, Theater, Film, Dance
  - Food: Markets, Pop-ups, Restaurants
  - Activities: Comedy, Sports, Outdoor, Nightlife
- **Price Preference**: Free only / Budget (<$30) / No preference
- **Vibe**: Chill/Lowkey, Lively/Social, Cultural/Artsy, Wild/Party

### 3. Newsletter/Feed Page

#### Layout (Modern Web Feed)
```
┌──────────────────────────────────────────────────────┐
│  SliceOfLife                              [New Search]│
│                                                       │
│  Your personalized events for the next 2 weeks      │
│  Based on: "Late 20s, Williamsburg, house music..." │
│                                                       │
│  ┌─────────────────────────────────────────────┐   │
│  │  THIS WEEKEND                                │   │
│  ├─────────────────────────────────────────────┤   │
│  │  🎵 Horse Meat Disco                        │   │
│  │  Dec 13 • $86.52 • Maspeth                  │   │
│  │                                              │   │
│  │  Legendary London party brings disco and    │   │
│  │  house to NYC...                            │   │
│  │                                              │   │
│  │  📍 Knockdown Center, Queens                │   │
│  │  [View Details] [Add to Calendar]           │   │
│  └─────────────────────────────────────────────┘   │
│                                                       │
│  ┌─────────────────────────────────────────────┐   │
│  │  🎨 Grand Bazaar NYC                        │   │
│  │  Dec 14 • Free • UWS                        │   │
│  │  ...                                         │   │
│  └─────────────────────────────────────────────┘   │
│                                                       │
│  ┌────────────────────────────────────────────┐    │
│  │  NEXT WEEK                                  │    │
│  ├────────────────────────────────────────────┤    │
│  │  ...                                        │    │
│  └────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────┘
```

#### Event Card Design
Each event card includes:
- **Category icon** (🎵 music, 🎨 art, 🎭 comedy, 🍽️ food, etc.)
- **Event name** (prominent heading)
- **Quick info bar**: Date • Price • Neighborhood
- **Description** (2-3 lines, truncated)
- **Location** with neighborhood/venue
- **Match score indicator** (subtle, e.g., "95% match" or 5 stars)
- **CTA buttons**: "View Details" (opens website), "Add to Calendar"

#### Grouping
Events grouped by time context:
- **This Weekend** (Fri-Sun of current week)
- **Next Week** (Mon-Sun of next week)
- **Week After** (Mon-Sun of week +2)

Show top 4-5 events total, distributed across these groups

---

## Relevance Algorithm

### Scoring Components

```javascript
function calculateRelevanceScore(event, userPreferences) {
  const scores = {
    semanticSimilarity: 0,  // 50% weight
    neighborhoodMatch: 0,    // 20% weight
    priceMatch: 0,           // 15% weight
    timeRelevance: 0,        // 10% weight
    categoryMatch: 0         // 5% weight
  };

  // 1. Semantic similarity (cosine similarity of embeddings)
  scores.semanticSimilarity = cosineSimilarity(
    event.embedding,
    userPreferences.embedding
  ) * 0.5;

  // 2. Neighborhood/Borough matching
  if (userPreferences.boroughs.includes(event.location.borough)) {
    scores.neighborhoodMatch = 0.2;

    // Bonus if exact neighborhood match
    if (userPreferences.neighborhoods.includes(event.location.neighborhood)) {
      scores.neighborhoodMatch += 0.1;
    }
  }

  // 3. Price matching
  if (userPreferences.pricePreference === 'free' && event.price.tier === 'free') {
    scores.priceMatch = 0.15;
  } else if (userPreferences.pricePreference === 'budget' &&
             ['free', 'budget'].includes(event.price.tier)) {
    scores.priceMatch = 0.15;
  } else if (userPreferences.pricePreference === 'any') {
    scores.priceMatch = 0.1;
  }

  // 4. Time relevance (prioritize sooner events)
  if (event.timeContext === 'thisWeek') scores.timeRelevance = 0.1;
  else if (event.timeContext === 'nextWeek') scores.timeRelevance = 0.08;
  else if (event.timeContext === 'next2Weeks') scores.timeRelevance = 0.05;

  // 5. Category overlap
  const categoryOverlap = event.categories.filter(cat =>
    userPreferences.interests.includes(cat)
  ).length;
  scores.categoryMatch = Math.min(categoryOverlap * 0.02, 0.05);

  return Object.values(scores).reduce((a, b) => a + b, 0);
}
```

### Ranking Strategy
1. Filter events to next 2 weeks only
2. Calculate relevance score for each event
3. Sort by score (descending)
4. Take top 4-5 events
5. Group by time context for display
6. Ensure diversity (no more than 2 events from same category in top 5)

---

## Implementation Plan

### Phase 1: Data Preprocessing Script

**File**: `scripts/preprocess-events.js`

**Steps**:
1. Read `Slice of Life Events - Sheet1.csv`
2. Parse each row into event object
3. Clean and normalize data:
   - Parse date strings into structured format
   - Categorize price into tiers (free, budget <$30, moderate $30-100, premium >$100)
   - Map neighborhoods to boroughs
   - Extract categories from Category column
   - Generate additional tags based on description
4. Generate embeddings:
   - Combine name, description, and categories into single text
   - Use `@xenova/transformers` with `all-MiniLM-L6-v2` model
   - Store 384-dimensional embedding vector
5. Add time context (relative to current date)
6. Output to `public/data/events.json`

**Dependencies**:
```json
{
  "devDependencies": {
    "@xenova/transformers": "^2.x",
    "csv-parser": "^3.x",
    "date-fns": "^3.x"
  }
}
```

**Run**: `node scripts/preprocess-events.js`

### Phase 2: Client-Side Matching Engine

**File**: `src/utils/eventMatcher.js`

**Key Functions**:
- `embedUserInput(text)`: Generate embedding for user preference text
- `calculateCosineSimilarity(vecA, vecB)`: Compute similarity between two vectors
- `calculateRelevanceScore(event, userPrefs)`: Full scoring algorithm
- `rankEvents(events, userPrefs)`: Return sorted, filtered top events
- `parseUserInput(text)`: Extract structured data from natural language (optional enhancement)

**Optimization for Light Load**:
- Load events.json lazily (only when needed)
- Use quantized embeddings (reduce from float32 to int8) to reduce file size
- Implement Web Workers for embedding generation (non-blocking UI)
- Cache embeddings in sessionStorage
- Compress JSON with gzip (Cloudflare Pages does this automatically)

**Option for Ultra-Light Version**:
If embedding generation in browser is too heavy, precompute embeddings for common user personas and use simple keyword matching + persona similarity as fallback.

### Phase 3: React Components

**Component Structure**:
```
src/
├── components/
│   ├── PreferenceInput/
│   │   ├── PersonaButtons.jsx       // Quick-select personas
│   │   ├── NaturalLanguageInput.jsx // Textarea input
│   │   ├── StructuredForm.jsx       // Optional form
│   │   └── index.jsx
│   ├── EventFeed/
│   │   ├── EventCard.jsx            // Individual event card
│   │   ├── EventGroup.jsx           // Time-grouped events
│   │   └── index.jsx
│   └── Layout/
│       ├── Header.jsx
│       └── Footer.jsx
├── pages/
│   ├── Home.jsx                     // Landing page
│   └── Newsletter.jsx               // Feed display
├── utils/
│   ├── eventMatcher.js              // Matching algorithm
│   ├── embeddingService.js          // Embedding generation
│   └── dateHelpers.js               // Date parsing/formatting
├── App.jsx
└── index.jsx
```

**State Management**:
- Use React Context or simple prop drilling (no Redux needed for MVP)
- State: `userPreferences`, `rankedEvents`, `loading`, `error`

### Phase 4: Styling

**Approach**: Tailwind CSS or styled-components

**Design System**:
- **Colors**:
  - Primary: Vibrant gradient (e.g., purple to pink for NYC energy)
  - Secondary: Neutral grays
  - Accent: Bright yellow/orange for CTAs
- **Typography**: Modern sans-serif (Inter, DM Sans)
- **Layout**: Responsive, mobile-first
- **Animations**: Subtle fade-ins, hover effects

**Key Screens**:
1. Desktop (1280px+): 2-column layout for event cards
2. Tablet (768-1280px): Single column
3. Mobile (< 768px): Stacked, full-width cards

---

## Deployment

### Cloudflare Pages Setup

1. Push repo to GitHub
2. Connect Cloudflare Pages to repo
3. Build settings:
   - Build command: `npm run build`
   - Build output directory: `build/` or `dist/`
   - Environment variables: None needed for MVP
4. Custom domain (optional): `sliceoflife.app` or similar

### Build Process

```json
{
  "scripts": {
    "preprocess": "node scripts/preprocess-events.js",
    "dev": "vite",
    "build": "npm run preprocess && vite build",
    "preview": "vite preview"
  }
}
```

**Important**: Run `preprocess` before each build to ensure events.json is up to date

---

## Future Enhancements (Post-MVP)

### Phase 2 Features
- [ ] Email delivery integration (SendGrid, Resend)
- [ ] User accounts (Firebase Auth or Supabase)
- [ ] Save preferences and receive weekly emails
- [ ] Feedback mechanism ("Was this helpful?" thumbs up/down)
- [ ] Calendar integration (export to Google Calendar, Apple Calendar)

### Phase 3 Features
- [ ] Automated data ingestion (scraping, APIs from event sources)
- [ ] Real-time event updates
- [ ] Social features (share your feed, follow friends' recommendations)
- [ ] Event RSVP tracking
- [ ] Personalized stories/anecdotes from locals (user-generated content)

### Advanced ML
- [ ] Fine-tune embedding model on NYC events data
- [ ] Collaborative filtering (users with similar tastes liked...)
- [ ] Time-based personalization (learn from user behavior over time)
- [ ] Multi-modal embeddings (include images from events)

---

## Success Metrics (for Demo)

1. **Time to relevant recommendation**: < 5 seconds from input to results
2. **User satisfaction**: At least 3/5 events feel relevant (qualitative feedback)
3. **Diversity**: Top 5 events span at least 3 different categories
4. **Performance**: Page load < 2 seconds, including embedding generation
5. **Mobile-friendly**: Works seamlessly on phone

---

## Open Questions & Decisions Needed

- [ ] Should we include event images? (would need to scrape or use placeholders)
- [ ] How to handle sold-out or past events? (need real-time data or manual curation)
- [ ] Should we show "match score" to users or keep it hidden?
- [ ] Do we want to include a map view of events?
- [ ] Should personas be editable after selection?
- [ ] Analytics: Do we want to track which events get clicked? (privacy considerations)

---

## File Structure

```
sliceoflife/
├── public/
│   ├── data/
│   │   └── events.json              // Generated by preprocessing script
│   └── assets/
│       └── placeholder-images/
├── scripts/
│   ├── preprocess-events.js         // Main preprocessing script
│   └── neighborhood-mapping.js      // Borough/neighborhood lookup
├── src/
│   ├── components/
│   ├── pages/
│   ├── utils/
│   ├── App.jsx
│   └── index.jsx
├── Slice of Life Events - Sheet1.csv // Source data
├── package.json
├── vite.config.js                   // Or CRA config
└── README.md
```

---

## Timeline Estimate (for reference, not strict)

- **Preprocessing Script**: 1-2 days
- **Client-side Matching**: 1-2 days
- **React Components**: 2-3 days
- **Styling & Polish**: 1-2 days
- **Testing & Deployment**: 1 day

**Total**: ~1-1.5 weeks for fully functional MVP

---

## Next Steps

1. Review and approve this spec
2. Set up project structure (React + Vite/CRA)
3. Build preprocessing script first (validates data pipeline)
4. Develop matching algorithm with sample data
5. Build UI components
6. Deploy to Cloudflare Pages
7. Test with real users (friends/colleagues)
8. Iterate based on feedback

---

## Notes

- Keep preprocessing script separate from React app for clarity
- Optimize for demo experience (snappy, impressive, clear value prop)
- Embeddings file size: ~150 events × 384 dimensions × 4 bytes = ~230KB (acceptable for web)
- Consider lazy-loading embeddings or using CDN for faster global access
- Make sure to handle edge cases (no events in next 2 weeks, no matching events, etc.)
