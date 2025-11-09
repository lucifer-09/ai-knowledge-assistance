import React, { useState } from 'react';
import Header from './components/Header';
import EditorPanel from './components/EditorPanel';
import ResultPanel from './components/ResultPanel';
import { analyzeCode } from './services/api';

function App() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async (payload) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setMemories([]);

    try {
      const response = await analyzeCode(payload);
      setResult(response.data.response);
      setMemories(response.data.memories || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <EditorPanel onAnalyze={handleAnalyze} loading={loading} />
        <ResultPanel result={result} error={error} memories={memories} />
      </main>
    </div>
  );
}

export default App;

