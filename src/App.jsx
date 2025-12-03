import { useState, useEffect } from 'react';
import PreferenceInput from './components/PreferenceInput';
import EventFeed from './components/EventFeed';
import { rankEvents, parseUserInput } from './utils/eventMatcher';
import './styles.css';

function App() {
  const [currentPage, setCurrentPage] = useState('input'); // 'input', 'processing', or 'feed'
  const [allEvents, setAllEvents] = useState([]);
  const [rankedEvents, setRankedEvents] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingMessage, setProcessingMessage] = useState('');

  // Load events on mount
  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    try {
      setLoading(true);
      const response = await fetch('/data/events.json');

      if (!response.ok) {
        throw new Error('Failed to load events data');
      }

      const data = await response.json();
      setAllEvents(data.events || []);
      setLoading(false);
    } catch (err) {
      console.error('Error loading events:', err);
      setError('Failed to load events. Please make sure to run "npm run preprocess" first.');
      setLoading(false);
    }
  }

  const handlePreferenceSubmit = async (input, selectedPersona) => {
    setUserInput(input);
    setCurrentPage('processing');

    // Pizza-themed loading message
    setProcessingMessage('Cooking a slice just for you...');

    // Add a small delay for the loading effect (simulating AI processing)
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Parse user input to get preferences
    const userPreferences = parseUserInput(input, selectedPersona);

    // Rank events based on preferences
    const ranked = rankEvents(allEvents, userPreferences);

    setRankedEvents(ranked);
    setCurrentPage('feed');
  };

  const handleNewSearch = () => {
    setCurrentPage('input');
    setUserInput('');
    setRankedEvents([]);
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading NYC events...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <div className="error-container">
          <h2>Oops!</h2>
          <p>{error}</p>
          <p className="error-help">
            Make sure you've run <code>npm run preprocess</code> to generate the events data.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Animated background pizzas */}
      <div className="background-pizzas">
        <div className="bg-pizza pizza-1">🍕</div>
        <div className="bg-pizza pizza-2">🍕</div>
        <div className="bg-pizza pizza-3">🍕</div>
        <div className="bg-pizza pizza-4">🍕</div>
        <div className="bg-pizza pizza-5">🍕</div>
        <div className="bg-pizza pizza-6">🍕</div>
      </div>

      {/* Static header across all pages */}
      <header className="app-header">
        <div className="header-container">
          <div className="header-pizza">🍕</div>
          <h1 className="header-title">Slice of Life</h1>
        </div>
      </header>

      <div className="container">
        {currentPage === 'input' && (
          <PreferenceInput onSubmit={handlePreferenceSubmit} />
        )}

        {currentPage === 'processing' && (
          <div className="processing-container">
            <div className="cooking-animation">
              <div className="pizza">🍕</div>
              <div className="sparkles">✨</div>
            </div>
            <h2 className="processing-message">{processingMessage}</h2>
            <div className="loading-bar">
              <div className="loading-bar-fill"></div>
            </div>
          </div>
        )}

        {currentPage === 'feed' && (
          <EventFeed
            events={rankedEvents}
            userInput={userInput}
            onNewSearch={handleNewSearch}
          />
        )}
      </div>
    </div>
  );
}

export default App;
