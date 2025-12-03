import { formatDateRange } from '../utils/dateHelpers';

// Get emoji icon based on event categories
function getCategoryIcon(categories) {
  if (!categories || categories.length === 0) return '📅';

  const category = categories[0].toLowerCase();

  // Music
  if (category.includes('techno') || category.includes('house') || category.includes('electronic') ||
      category.includes('edm') || category.includes('rave')) return '🎵';
  if (category.includes('concert') || category.includes('music') || category.includes('indie')) return '🎸';
  if (category.includes('jazz') || category.includes('classical')) return '🎺';

  // Arts
  if (category.includes('art') || category.includes('gallery') || category.includes('exhibition')) return '🎨';
  if (category.includes('theater') || category.includes('performance')) return '🎭';
  if (category.includes('film') || category.includes('cinema') || category.includes('movie')) return '🎬';

  // Food
  if (category.includes('food') || category.includes('market') || category.includes('foodie')) return '🍽️';

  // Activities
  if (category.includes('comedy') || category.includes('stand-up')) return '😂';
  if (category.includes('ice skating') || category.includes('sports')) return '⛸️';
  if (category.includes('holiday') || category.includes('christmas')) return '🎄';
  if (category.includes('pop up') || category.includes('shopping')) return '🛍️';

  return '📅';
}

function EventCard({ event }) {
  const icon = getCategoryIcon(event.categories);
  const priceDisplay = event.price.tier === 'free'
    ? 'Free'
    : event.price.raw;

  // Truncate description to 2 lines
  const maxDescLength = 150;
  const shortDesc = event.description.length > maxDescLength
    ? event.description.substring(0, maxDescLength) + '...'
    : event.description;

  const matchScore = event.relevance
    ? Math.round(event.relevance.score * 100)
    : null;

  const reasoning = event.relevance?.reasoning;

  return (
    <div className="event-card">
      <div className="event-card-header">
        <span className="event-icon">{icon}</span>
        <h3 className="event-name">{event.name}</h3>
      </div>

      {reasoning && (
        <div className="event-reasoning">
          ✨ {reasoning}
        </div>
      )}

      <div className="event-meta">
        <span className="event-date">
          {formatDateRange(event.dateRange.start, event.dateRange.end, event.dateRange.display)}
        </span>
        <span className="meta-separator">•</span>
        <span className="event-price">{priceDisplay}</span>
        <span className="meta-separator">•</span>
        <span className="event-neighborhood">{event.location.neighborhood}</span>
      </div>

      <p className="event-description">{shortDesc}</p>

      <div className="event-location">
        📍 {event.location.address}
      </div>

      {matchScore && matchScore > 70 && (
        <div className="match-indicator">
          <span className="match-score">{matchScore}% match</span>
        </div>
      )}

      <div className="event-actions">
        <a
          href={event.website}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
        >
          View Details
        </a>
      </div>
    </div>
  );
}

export default EventCard;
