# Findings

## Discoveries

### 1. Core Purpose
- **Easy TC Generator** = Test Case Generator
- Generates both **API test cases** and **Web Application test cases**
- Covers both **Functional** and **Non-functional** test cases

### 2. Input Mechanism
- User copy-pastes **Jira requirements** into a chat-style input field
- No file upload — text input only

### 3. Output Format
- Test cases output in **Jira format** (structured for direct use in Jira)
- Both functional and non-functional test cases

### 4. LLM Providers (Settings Screen)
- Ollama API (local)
- LM Studio API (local)
- Grok API
- OpenAI API
- Claude API
- Gemini API
- Each provider needs: API key / URL configuration, Save, and Test Connection

### 5. Tech Stack
- **Frontend**: React (TypeScript)
- **Backend**: Node.js (TypeScript)

### 6. UI Layout (from design.jpg wireframe)
- **Screen 1 — Main Generator**:
  - Left sidebar: History panel (past sessions)
  - Top-right area: Generated test cases display (labelled "Test Case generated with Ollama API / groq / open AI")
  - Bottom-right area: Chat input ("Ask here is here TC for Requirement")
- **Screen 2 — Settings**:
  - Stacked configuration sections: Ollama Setting, Groq Setting, Open AI API keys
  - "Save Button" and "Test Connection" button at the bottom

## Constraints
- Output must be Jira-formatted
- Must support 6 LLM providers
- Design wireframe shows 3 providers in settings (Ollama, Groq, OpenAI) — user requested 6 total (adding LM Studio, Claude, Gemini)
