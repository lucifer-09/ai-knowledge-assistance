import React from 'react';
import ReactMarkdown from 'react-markdown';

function ResultPanel({ result, error, memories }) {
  const [showMemories, setShowMemories] = React.useState(true);

  const renderContent = () => {
    if (error) {
      return (
        <div className="result-content">
          <div className="error-message">
            <strong>❌ Error:</strong> {error}
          </div>
        </div>
      );
    }

    if (!result) {
      return (
        <div className="result-content empty">
          <p>👈 Enter code and click an analysis button to get started</p>
        </div>
      );
    }

    return (
      <div className="result-content">
        <ReactMarkdown>{result}</ReactMarkdown>
      </div>
    );
  };

  return (
    <div className="panel result-panel">
      <div className="panel-header">
        <h2>✨ Analysis Results</h2>
        <p className="panel-description">
          AI-powered code analysis with context from previous interactions
        </p>
      </div>
      
      {memories && memories.length > 0 && (
        <div className="memories-compact">
          <button 
            className="memories-toggle"
            onClick={() => setShowMemories(!showMemories)}
          >
            🧠 Similar Previous Contexts ({memories.length})
            <span className={`toggle-icon ${showMemories ? 'open' : ''}`}>▼</span>
          </button>
          {showMemories && (
            <div className="memories-list">
              {memories.map((memory, idx) => (
                <div key={idx} className="memory-item-compact">
                  <span className="memory-badge">{memory.task}</span>
                  <span className="memory-lang">{memory.language}</span>
                  <span className="memory-sim">{memory.similarity}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      {renderContent()}
    </div>
  );
}

export default ResultPanel;

