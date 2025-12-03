import EventCard from './EventCard';
import { getTimeContextLabel } from '../utils/dateHelpers';

function EventGroup({ timeContext, events }) {
  if (!events || events.length === 0) return null;

  const title = getTimeContextLabel(timeContext);

  return (
    <div className="event-group">
      <h2 className="event-group-title">{title}</h2>
      <div className="event-grid">
        {events.map(event => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
}

export default EventGroup;
