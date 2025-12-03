import { useState } from 'react';
import PersonaSelector from './PersonaSelector';

function PreferenceInput({ onSubmit }) {
  const [userInput, setUserInput] = useState('');
  const [showForm, setShowForm] = useState(false);

  const handlePersonaSelect = (persona) => {
    setUserInput(persona.description);
    // Auto-submit after a short delay to let user see what was filled
    setTimeout(() => {
      onSubmit(persona.description, persona);
    }, 300);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (userInput.trim()) {
      onSubmit(userInput, null);
    }
  };

  const placeholderExamples = [
    "Late 20s, live in East Village, love indie concerts and comedy shows",
    "30s professional in UWS, into art galleries and wine bars",
    "College student in Brooklyn, looking for free events and live music"
  ].join('\n\nOr:\n\n');

  return (
    <div className="preference-input-container">
      <div className="hero-section">
        <h1 className="hero-title">Slice of Life</h1>
        <p className="hero-subtitle">Your personalized NYC events, curated by AI</p>
      </div>

      <PersonaSelector onPersonaSelect={handlePersonaSelect} />

      <div className="divider">
        <span>or</span>
      </div>

      <form onSubmit={handleSubmit} className="input-form">
        <label htmlFor="user-input" className="input-label">
          Tell us about yourself:
        </label>
        <textarea
          id="user-input"
          className="user-input-textarea"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder={placeholderExamples}
          rows="5"
        />
        <button
          type="submit"
          className="btn btn-large btn-primary"
          disabled={!userInput.trim()}
        >
          Get My Recommendations
        </button>
      </form>
    </div>
  );
}

export default PreferenceInput;
