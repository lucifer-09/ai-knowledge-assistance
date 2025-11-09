import React, { useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { oneDark } from '@codemirror/theme-one-dark';

const LANGUAGE_OPTIONS = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'csharp', label: 'C#' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'php', label: 'PHP' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'other', label: 'Other' },
];

function EditorPanel({ onAnalyze, loading }) {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [constraints, setConstraints] = useState('');

  const getLanguageExtension = () => {
    switch (language) {
      case 'javascript':
      case 'typescript':
        return [javascript({ jsx: true, typescript: language === 'typescript' })];
      case 'python':
        return [python()];
      case 'java':
        return [java()];
      case 'cpp':
      case 'c':
        return [cpp()];
      default:
        return [];
    }
  };

  const handleAnalyze = (task) => {
    if (!code.trim()) {
      alert('Please enter some code to analyze');
      return;
    }
    onAnalyze({ code, language, task, constraints });
  };

  return (
    <div className="panel editor-panel">
      <div className="panel-header">
        <h2>📝 Code Input</h2>
        <p className="panel-description">
          Paste or type your code below and select the analysis type
        </p>
      </div>

      <div className="editor-controls">
        <div className="form-group">
          <label htmlFor="language">Programming Language</label>
          <select
            id="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={loading}
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="constraints">Constraints (Optional)</label>
          <input
            type="text"
            id="constraints"
            placeholder="e.g., Must run in O(n) time, No external libraries..."
            value={constraints}
            onChange={(e) => setConstraints(e.target.value)}
            disabled={loading}
          />
        </div>
      </div>

      <div className="code-editor-wrapper">
        <CodeMirror
          value={code}
          height="100%"
          theme={oneDark}
          extensions={getLanguageExtension()}
          onChange={(value) => setCode(value)}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            highlightSpecialChars: true,
            foldGutter: true,
            drawSelection: true,
            dropCursor: true,
            allowMultipleSelections: true,
            indentOnInput: true,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: true,
            rectangularSelection: true,
            crosshairCursor: true,
            highlightActiveLine: true,
            highlightSelectionMatches: true,
            closeBracketsKeymap: true,
            searchKeymap: true,
            foldKeymap: true,
            completionKeymap: true,
            lintKeymap: true,
          }}
          readOnly={loading}
        />
      </div>

      <div className="button-group">
        <button
          className="btn btn-primary"
          onClick={() => handleAnalyze('explain')}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner" />
              Processing...
            </>
          ) : (
            <>
              💡 Explain
            </>
          )}
        </button>
        <button
          className="btn btn-danger"
          onClick={() => handleAnalyze('find_bugs')}
          disabled={loading}
        >
          🐛 Find Bugs
        </button>
        <button
          className="btn btn-success"
          onClick={() => handleAnalyze('optimize')}
          disabled={loading}
        >
          ⚡ Optimize
        </button>
      </div>
    </div>
  );
}

export default EditorPanel;

