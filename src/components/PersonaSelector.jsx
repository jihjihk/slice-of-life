import { PERSONAS } from '../utils/personas';

function PersonaSelector({ onPersonaSelect }) {
  return (
    <div className="persona-selector">
      <p className="persona-label">Quick select a persona:</p>
      <div className="persona-grid">
        {PERSONAS.map(persona => (
          <button
            key={persona.id}
            className="persona-card"
            onClick={() => onPersonaSelect(persona)}
          >
            <h3 className="persona-name">{persona.name}</h3>
            <p className="persona-description">{persona.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export default PersonaSelector;
