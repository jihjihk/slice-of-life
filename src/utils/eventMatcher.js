import { isEventInNextTwoWeeks } from './dateHelpers.js';
import { findClosestPersona, extractKeywordsFromInput } from './personas.js';

// Calculate cosine similarity between two vectors
export function calculateCosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) {
    return 0;
  }

  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));

  if (magnitudeA === 0 || magnitudeB === 0) return 0;

  return dotProduct / (magnitudeA * magnitudeB);
}

// Calculate relevance score for an event
export function calculateRelevanceScore(event, userPreferences) {
  const scores = {
    semanticSimilarity: 0,  // 50% weight
    neighborhoodMatch: 0,    // 20% weight
    priceMatch: 0,           // 15% weight
    timeRelevance: 0,        // 10% weight
    categoryMatch: 0         // 5% weight
  };

  // 1. Semantic similarity (using embeddings)
  if (event.embedding && userPreferences.embedding) {
    const similarity = calculateCosineSimilarity(event.embedding, userPreferences.embedding);
    scores.semanticSimilarity = similarity * 0.5;
  }

  // 2. Neighborhood/Borough matching
  if (userPreferences.boroughs && userPreferences.boroughs.length > 0) {
    if (userPreferences.boroughs.includes(event.location.borough)) {
      scores.neighborhoodMatch = 0.2;

      // Bonus if exact neighborhood match
      if (userPreferences.neighborhoods &&
          userPreferences.neighborhoods.some(hood =>
            hood.toLowerCase() === event.location.neighborhood.toLowerCase()
          )) {
        scores.neighborhoodMatch += 0.1;
      }
    }
  } else {
    // If no borough preference, give neutral score
    scores.neighborhoodMatch = 0.1;
  }

  // 3. Price matching
  const pricePreference = userPreferences.pricePreference || 'any';
  if (pricePreference === 'free' && event.price.tier === 'free') {
    scores.priceMatch = 0.15;
  } else if (pricePreference === 'budget' && ['free', 'budget'].includes(event.price.tier)) {
    scores.priceMatch = 0.15;
  } else if (pricePreference === 'any') {
    scores.priceMatch = 0.1;
  } else if (event.price.tier === 'free') {
    // Free events always get some bonus
    scores.priceMatch = 0.08;
  }

  // 4. Time relevance (prioritize sooner events)
  if (event.timeContext === 'thisWeekend') scores.timeRelevance = 0.1;
  else if (event.timeContext === 'nextWeek') scores.timeRelevance = 0.08;
  else if (event.timeContext === 'next2Weeks') scores.timeRelevance = 0.05;
  else scores.timeRelevance = 0.02;

  // 5. Category overlap
  if (userPreferences.interests && userPreferences.interests.length > 0) {
    const categoryOverlap = event.categories.filter(cat =>
      userPreferences.interests.some(interest =>
        cat.includes(interest.toLowerCase()) ||
        interest.toLowerCase().includes(cat)
      )
    ).length;
    scores.categoryMatch = Math.min(categoryOverlap * 0.02, 0.05);
  }

  // Calculate total score
  const totalScore = Object.values(scores).reduce((sum, score) => sum + score, 0);

  // Generate reasoning based on top scoring factors
  const reasons = [];

  if (scores.semanticSimilarity > 0.3) {
    reasons.push('matches your interests perfectly');
  } else if (scores.semanticSimilarity > 0.2) {
    reasons.push('aligns with your vibe');
  }

  if (scores.categoryMatch > 0.03) {
    const matchedCategories = event.categories.filter(cat =>
      userPreferences.interests?.some(interest =>
        cat.includes(interest.toLowerCase()) || interest.toLowerCase().includes(cat)
      )
    );
    if (matchedCategories.length > 0) {
      reasons.push(`${matchedCategories[0]} enthusiast`);
    }
  }

  if (scores.neighborhoodMatch > 0.2) {
    reasons.push(`in your neighborhood (${event.location.borough})`);
  } else if (scores.neighborhoodMatch > 0.1) {
    reasons.push('nearby location');
  }

  if (scores.priceMatch > 0.1 && event.price.tier === 'free') {
    reasons.push('free admission');
  } else if (scores.priceMatch > 0.1 && event.price.tier === 'budget') {
    reasons.push('budget-friendly');
  }

  if (scores.timeRelevance === 0.1) {
    reasons.push('happening this weekend');
  } else if (scores.timeRelevance > 0.05) {
    reasons.push('coming up soon');
  }

  // Default if no specific reasons
  const reasoning = reasons.length > 0
    ? reasons.slice(0, 2).join(', ')
    : 'curated for you';

  return {
    score: totalScore,
    breakdown: scores,
    reasoning: reasoning.charAt(0).toUpperCase() + reasoning.slice(1)
  };
}

// Rank and filter events
export function rankEvents(allEvents, userPreferences) {
  if (!allEvents || allEvents.length === 0) {
    return [];
  }

  // Filter to next 2 weeks only
  const upcomingEvents = allEvents.filter(event =>
    isEventInNextTwoWeeks(event.dateRange.start, event.dateRange.end)
  );

  // Score all events
  const scoredEvents = upcomingEvents.map(event => ({
    ...event,
    relevance: calculateRelevanceScore(event, userPreferences)
  }));

  // Sort by score (descending)
  scoredEvents.sort((a, b) => b.relevance.score - a.relevance.score);

  // Separate events by time context
  const thisWeekendEvents = scoredEvents.filter(e => e.timeContext === 'thisWeekend');
  const nextWeekEvents = scoredEvents.filter(e => e.timeContext === 'nextWeek');
  const otherEvents = scoredEvents.filter(e => e.timeContext !== 'thisWeekend' && e.timeContext !== 'nextWeek');

  // Ensure we have at least 1 event from this weekend or next week
  const priorityEvents = [];
  if (thisWeekendEvents.length > 0) {
    priorityEvents.push(thisWeekendEvents[0]);
  } else if (nextWeekEvents.length > 0) {
    priorityEvents.push(nextWeekEvents[0]);
  }

  // Combine remaining events
  const remainingEvents = scoredEvents.filter(e => !priorityEvents.includes(e));

  // Ensure diversity: max 2 events from same primary category
  const diverseEvents = [...priorityEvents];
  const categoryCounts = {};

  // Count categories already in priority events
  priorityEvents.forEach(event => {
    const primaryCategory = event.categories[0] || 'other';
    categoryCounts[primaryCategory] = (categoryCounts[primaryCategory] || 0) + 1;
  });

  for (const event of remainingEvents) {
    const primaryCategory = event.categories[0] || 'other';

    if (!categoryCounts[primaryCategory]) {
      categoryCounts[primaryCategory] = 0;
    }

    // Allow up to 2 events from same category, unless we need more to reach initial count
    if (categoryCounts[primaryCategory] < 2 || diverseEvents.length < 10) {
      diverseEvents.push(event);
      categoryCounts[primaryCategory]++;
    }

    // Stop once we have 15 events (for "see more" functionality)
    if (diverseEvents.length >= 15) break;
  }

  return diverseEvents;
}

// Group events by time context
export function groupEventsByTime(events) {
  const groups = {
    thisWeekend: [],
    nextWeek: [],
    next2Weeks: [],
    upcoming: []
  };

  events.forEach(event => {
    const context = event.timeContext || 'upcoming';
    if (groups[context]) {
      groups[context].push(event);
    } else {
      groups.upcoming.push(event);
    }
  });

  return groups;
}

// Parse user input and create preferences object
export function parseUserInput(inputText, selectedPersona = null) {
  // If a persona is selected, use its preferences
  if (selectedPersona) {
    return {
      input: selectedPersona.description,
      ...selectedPersona.structured,
      embedding: selectedPersona.embedding
    };
  }

  // Otherwise, find closest persona and use hybrid approach
  const closestPersona = findClosestPersona(inputText);
  const keywords = extractKeywordsFromInput(inputText);

  // Extract neighborhoods from input
  const neighborhoods = [];
  const boroughs = [];

  if (inputText.toLowerCase().includes('williamsburg') || inputText.toLowerCase().includes('bushwick')) {
    neighborhoods.push('Williamsburg', 'Bushwick');
    boroughs.push('brooklyn');
  }
  if (inputText.toLowerCase().includes('east village') || inputText.toLowerCase().includes('les')) {
    neighborhoods.push('East Village', 'LES');
    boroughs.push('manhattan');
  }
  if (inputText.toLowerCase().includes('ues') || inputText.toLowerCase().includes('upper east')) {
    neighborhoods.push('UES');
    boroughs.push('manhattan');
  }
  if (inputText.toLowerCase().includes('brooklyn') && boroughs.length === 0) {
    boroughs.push('brooklyn');
  }
  if (inputText.toLowerCase().includes('manhattan') && boroughs.length === 0) {
    boroughs.push('manhattan');
  }
  if (inputText.toLowerCase().includes('queens') && boroughs.length === 0) {
    boroughs.push('queens');
  }

  // Determine price preference
  let pricePreference = 'any';
  if (inputText.toLowerCase().includes('free') || inputText.toLowerCase().includes('cheap')) {
    pricePreference = 'free';
  } else if (inputText.toLowerCase().includes('budget')) {
    pricePreference = 'budget';
  }

  return {
    input: inputText,
    age: closestPersona.structured.age,
    neighborhoods: neighborhoods.length > 0 ? neighborhoods : closestPersona.structured.neighborhoods,
    boroughs: boroughs.length > 0 ? boroughs : closestPersona.structured.boroughs,
    interests: keywords.length > 0 ? keywords : closestPersona.structured.interests,
    pricePreference,
    embedding: closestPersona.embedding // Use closest persona's embedding as proxy
  };
}
