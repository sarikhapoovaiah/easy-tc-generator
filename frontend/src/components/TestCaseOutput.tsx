import { useState } from 'react';
import type { GenerateResponse } from '../App';
import * as XLSX from 'xlsx';

interface Props {
  result: GenerateResponse | null;
  isGenerating: boolean;
  error: string | null;
}

export function TestCaseOutput({ result, isGenerating, error }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!result || !result.testCases) return;
    
    // Create a plain text representation of the test cases
    const textData = result.testCases.map((tc) => (
      `TC ID: ${tc.id}\n` +
      `Summary: ${tc.summary}\n` +
      `Type: ${tc.type} | Priority: ${tc.priority}\n` +
      `Preconditions: ${tc.preconditions}\n` +
      `Steps:\n${tc.steps}\n` +
      `Expected Result: ${tc.expectedResult}\n` +
      `--------------------------------------------------`
    )).join('\n\n');

    navigator.clipboard.writeText(textData).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch((err) => {
      console.error('Failed to copy text: ', err);
      alert('Failed to copy to clipboard.');
    });
  };

  const handleExportExcel = () => {
    if (!result || !result.testCases) return;

    // Convert test cases to a format suitable for Excel
    const worksheetData = result.testCases.map((tc) => ({
      'ID': tc.id,
      'Summary': tc.summary,
      'Preconditions': tc.preconditions,
      'Steps': tc.steps,
      'Expected Result': tc.expectedResult,
      'Type': tc.type,
      'Priority': tc.priority
    }));

    // Create a new workbook and add the worksheet
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Test Cases');

    // Export the file
    XLSX.writeFile(workbook, `TestCases_${result.sessionId || 'export'}.xlsx`);
  };

  if (isGenerating) {
    return (
      <div className="output-area">
        <div className="generating-indicator">
          <span className="loading-spinner"></span>
          Generating test cases... This may take a moment.
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="output-area">
        <div className="output-placeholder">
          <div className="icon">⚠️</div>
          <p style={{ color: 'var(--error)' }}>{error}</p>
          <p className="sub">Please check your provider settings and try again.</p>
        </div>
      </div>
    );
  }

  if (!result || !Array.isArray(result.testCases)) {
    return (
      <div className="output-area">
        <div className="output-placeholder">
          <div className="icon">🧪</div>
          <p>
            {result && !result.testCases
              ? 'Received an unexpected response from the backend. Make sure the backend was restarted.'
              : 'Paste your Jira requirement below and click Generate to create test cases.'}
          </p>
          <p className="sub">Supports API & Web App test cases • Functional & Non-Functional</p>
        </div>
      </div>
    );
  }

  return (
    <div className="output-area">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div className="provider-badge" style={{ marginBottom: 0 }}>
          Generated with {result.provider} • {result.testCases.length} test cases
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className="btn btn-secondary" 
            onClick={handleCopy} 
            disabled={copied}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 14px' }}
          >
            {copied ? '✅ Copied!' : '📋 Copy Text'}
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleExportExcel}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 14px' }}
          >
            📊 Export to Excel
          </button>
        </div>
      </div>

      <div className="tc-table-container">
        <table className="tc-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Summary</th>
              <th>Preconditions</th>
              <th>Steps</th>
              <th>Expected Result</th>
              <th>Type</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {result.testCases.map((tc) => (
              <tr key={tc.id}>
                <td className="tc-id">{tc.id}</td>
                <td>{tc.summary}</td>
                <td>{tc.preconditions}</td>
                <td style={{ whiteSpace: 'pre-line' }}>{tc.steps}</td>
                <td>{tc.expectedResult}</td>
                <td className="tc-type">
                  <span className={`tc-type-badge ${tc.type === 'Functional' ? 'functional' : 'non-functional'}`}>
                    {tc.type}
                  </span>
                </td>
                <td>
                  <span className={`priority-badge ${tc.priority.toLowerCase()}`}>
                    {tc.priority}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
