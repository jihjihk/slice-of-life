import { useState } from 'react';
import EventGroup from './EventGroup';
import { groupEventsByTime } from '../utils/eventMatcher';

function EventFeed({ events, userInput, onNewSearch }) {
  const [showAll, setShowAll] = useState(false);

  if (!events || events.length === 0) {
    return (
      <div className="event-feed">
        <div className="feed-header">
          <h2>No events found</h2>
          <button className="btn btn-secondary" onClick={onNewSearch}>
            New Search
          </button>
        </div>
        <p className="no-results">
          We couldn't find any events matching your preferences in the next 2 weeks.
          Try adjusting your search or check back later for new events!
        </p>
      </div>
    );
  }

  // Limit to first 5 events unless "show all" is clicked
  const displayEvents = showAll ? events : events.slice(0, 5);
  const hasMore = events.length > 5;

  // Group events by time context
  const groupedEvents = groupEventsByTime(displayEvents);

  return (
    <div className="event-feed">
      <div className="feed-header">
        <div className="feed-header-content">
          <h2 className="feed-title">Your Personalized Events</h2>
          <p className="feed-subtitle">For the next 2 weeks</p>
          {userInput && (
            <p className="feed-user-input">
              Based on: "{userInput.length > 100 ? userInput.substring(0, 100) + '...' : userInput}"
            </p>
          )}
        </div>
        <button className="btn btn-secondary" onClick={onNewSearch}>
          New Search
        </button>
      </div>

      <div className="feed-content">
        {groupedEvents.thisWeekend.length > 0 && (
          <EventGroup timeContext="thisWeekend" events={groupedEvents.thisWeekend} />
        )}

        {groupedEvents.nextWeek.length > 0 && (
          <EventGroup timeContext="nextWeek" events={groupedEvents.nextWeek} />
        )}

        {groupedEvents.next2Weeks.length > 0 && (
          <EventGroup timeContext="next2Weeks" events={groupedEvents.next2Weeks} />
        )}

        {groupedEvents.upcoming.length > 0 &&
         !groupedEvents.thisWeekend.length &&
         !groupedEvents.nextWeek.length &&
         !groupedEvents.next2Weeks.length && (
          <EventGroup timeContext="upcoming" events={groupedEvents.upcoming} />
        )}
      </div>

      {hasMore && !showAll && (
        <div className="see-more-section">
          <button className="btn btn-secondary btn-large" onClick={() => setShowAll(true)}>
            See More Events ({events.length - 5} more)
          </button>
        </div>
      )}

      <div className="feed-footer">
        <p>Want to see different events?</p>
        <button className="btn btn-primary" onClick={onNewSearch}>
          Try Another Search
        </button>
      </div>
    </div>
  );
}

export default EventFeed;
