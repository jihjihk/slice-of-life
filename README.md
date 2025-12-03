# Slice of Life - Personalized NYC Events

Deployed here: [Slice of Life]([https://pages.github.com/](https://slice-of-life.jihyunkim2328.workers.dev/)

A weekly AI-powered newsletter platform that recommends NYC events, pop-ups, concerts, and activities based on your interests, neighborhoods, and preferences.

## Features

- 🤖 **AI-Powered Matching**: Uses sentence transformers (embeddings) to match events with user preferences
- 🎭 **3 Demo Personas**: Quick-select personas for instant recommendations
- 📝 **Natural Language Input**: Describe yourself in your own words
- 🗓️ **Time-Based Grouping**: Events organized by "This Weekend", "Next Week", etc.
- 📍 **Location-Aware**: Matches based on NYC boroughs and neighborhoods
- 💰 **Price-Conscious**: Filters for free, budget, or premium events
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

## Tech Stack

- **Frontend**: React + Vite
- **Styling**: Custom CSS with modern design system
- **AI/ML**: @xenova/transformers (all-MiniLM-L6-v2 model)
- **Data Processing**: Node.js preprocessing scripts
- **Hosting**: Cloudflare Pages (free tier)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

1. **Clone the repository** (or you're already here!)

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Generate event embeddings** (required before first run):
   ```bash
   npm run preprocess
   ```

   This will:
   - Read the CSV data from `data/events.csv`
   - Parse dates, prices, and categories
   - Generate AI embeddings for each event
   - Output to `public/data/events.json` (~500KB)

   **Note**: First run will download the ML model (~100MB) and may take a few minutes.

4. **Generate persona embeddings** (optional, for better matching):
   ```bash
   node scripts/generate-persona-embeddings.js
   ```

5. **Start the development server**:
   ```bash
   npm run dev
   ```

6. **Open your browser** to `http://localhost:3000`

## Usage

### For Users

1. **Quick Select**: Click one of the 3 persona cards for instant recommendations
2. **Custom Input**: Type your own description in the textarea
3. **View Results**: See top 5 personalized events for the next 2 weeks

### For Developers

#### Project Structure

```
sliceoflife/
├── data/
│   └── events.csv                 # Source event data
├── public/
│   ├── data/
│   │   ├── events.json            # Generated event data with embeddings
│   │   └── persona-embeddings.json # Generated persona embeddings
│   └── index.html
├── scripts/
│   ├── preprocess-events.js       # Main preprocessing script
│   ├── generate-persona-embeddings.js
│   └── neighborhood-mapping.js
├── src/
│   ├── components/
│   │   ├── EventCard.jsx
│   │   ├── EventFeed.jsx
│   │   ├── EventGroup.jsx
│   │   ├── PersonaSelector.jsx
│   │   └── PreferenceInput.jsx
│   ├── utils/
│   │   ├── eventMatcher.js        # Matching algorithm
│   │   ├── personas.js            # Persona definitions
│   │   └── dateHelpers.js
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── package.json
├── vite.config.js
└── README.md
```

#### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run preprocess` - Generate event embeddings from CSV

#### Adding New Events

1. Update `data/events.csv` with new events
2. Run `npm run preprocess` to regenerate embeddings
3. Commit the updated `public/data/events.json`
4. Deploy

#### Matching Algorithm

Events are scored based on:
- **Semantic Similarity** (50%): Cosine similarity of embeddings
- **Location Match** (20%): Borough/neighborhood proximity
- **Price Match** (15%): Free vs budget vs premium
- **Time Relevance** (10%): Sooner events ranked higher
- **Category Overlap** (5%): Direct interest matches

Top 5 events are selected with diversity (max 2 from same category).

## Deployment

### Cloudflare Pages

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Connect to Cloudflare Pages**:
   - Go to [Cloudflare Pages](https://pages.cloudflare.com/)
   - Click "Create a project"
   - Connect your GitHub repository
   - Configure build settings:
     - **Build command**: `npm run build`
     - **Build output directory**: `dist`
     - **Environment variables**: None needed

3. **Deploy**:
   - Cloudflare will automatically build and deploy
   - Every push to main will trigger a new deployment

### Manual Deployment

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Upload the `dist/` folder** to any static hosting service:
   - Netlify
   - Vercel
   - GitHub Pages
   - AWS S3 + CloudFront

## Data

### Event Data Format (CSV)

The CSV should have these columns:
- `Name` - Event title
- `Description` - Event description
- `Date` - Date or date range (various formats supported)
- `Price` - Price information
- `Recurring` - Boolean or frequency
- `Neighbourhood` - NYC neighborhood
- `Location` - Full address
- `Category` - Comma-separated categories
- `Source` - Data source
- `Website` - Event URL

### Supported Date Formats

- Ranges: "Dec 1 - Dec 28"
- Single dates: "12/14"
- Recurring: "Weekly", "Nightly", "Mondays 8pm"
- Through dates: "Thru Dec 21"

## Customization

### Adding New Personas

Edit `src/utils/personas.js`:

```javascript
{
  id: 'your-persona-id',
  name: 'Persona Name',
  description: 'Full description for embedding',
  structured: {
    age: '20s',
    neighborhoods: ['Brooklyn', 'Manhattan'],
    boroughs: ['brooklyn', 'manhattan'],
    interests: ['music', 'food', 'art'],
    pricePreference: 'budget',
    vibes: ['chill', 'social']
  },
  embedding: null // Generated by script
}
```

Then run `node scripts/generate-persona-embeddings.js`.

### Adjusting Matching Weights

Edit `src/utils/eventMatcher.js` and modify the weights in `calculateRelevanceScore()`.

### Styling

Edit `src/styles.css`. CSS variables are defined at the top for easy theming.

## Performance

- **Initial Load**: ~670KB (events.json + JS bundle + CSS)
- **Events JSON**: ~500KB (91 events with 384-dim embeddings)
- **JavaScript**: ~150KB (React + matching logic)
- **CSS**: ~20KB

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers

## Troubleshooting

### "Failed to load events"

Make sure you've run `npm run preprocess` to generate the events.json file.

### Embeddings not working

The first time you run preprocessing, it downloads the ML model (~100MB). This may take several minutes depending on your internet connection.

### Build fails on Cloudflare

If preprocessing fails in the Cloudflare build:
1. Run `npm run preprocess` locally
2. Commit `public/data/events.json`
3. Remove preprocessing from build command
4. Deploy

## Future Enhancements

- [ ] Email delivery integration
- [ ] User accounts and saved preferences
- [ ] Calendar export (Google Calendar, iCal)
- [ ] Social sharing
- [ ] Event images
- [ ] Map view
- [ ] Automated data ingestion
- [ ] Collaborative filtering
- [ ] Mobile app

## Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - feel free to use this project for your own purposes!

## Acknowledgments

- Event data sourced from The Skint, Time Out NY, and other NYC event sources
- Built with [Xenova/transformers.js](https://github.com/xenova/transformers.js)
- Embeddings model: [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2)

---

Made with ❤️ for NYC
