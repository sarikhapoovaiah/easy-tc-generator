# Task Plan

## Phases
- [x] Phase 1: Discovery & Initialization
- [/] Phase 2: Blueprint Approval
- [ ] Phase 3: Implementation

## Goals
- Build "Easy TC Generator" — a web app that generates Jira-formatted test cases using LLM APIs.
- Support both functional and non-functional test cases for APIs and web applications.

## Checklist
- [x] Create initialization files
- [x] Answer discovery questions
- [/] Draft Blueprint
- [ ] Get Blueprint approved

---

## Blueprint

### 1. What We Are Building
A web application where a QA engineer pastes Jira requirements into a chat input, selects an LLM provider, and receives structured test cases (functional + non-functional) in Jira-compatible format.

### 2. Tech Stack
| Layer    | Technology           |
|----------|----------------------|
| Frontend | React + TypeScript   |
| Backend  | Node.js + TypeScript |
| LLM APIs | Ollama, LM Studio, Grok, OpenAI, Claude, Gemini |

### 3. Screens (from design.jpg)

#### Screen 1 — Main Generator
```
+-------------------+--------------------------------------+
|                   | Test Case Output Area                |
|    History        | (Generated TCs displayed here,       |
|    Sidebar        |  formatted for Jira)                 |
|                   |                                      |
|  (past sessions)  +--------------------------------------+
|                   | Chat Input                           |
|                   | "Paste your Jira requirement here"   |
+-------------------+--------------------------------------+
```
- **History sidebar**: List of previous generation sessions
- **Output area**: Displays generated test cases (Jira format)
- **Chat input**: User pastes Jira requirements here

#### Screen 2 — Settings
```
+------------------------------------------------------+
|  +--------------------------------------------------+|
|  | Ollama Setting    [URL input] [Model dropdown]   ||
|  +--------------------------------------------------+|
|  | LM Studio Setting [URL input] [Model dropdown]   ||
|  +--------------------------------------------------+|
|  | Grok Setting      [API Key]                      ||
|  +--------------------------------------------------+|
|  | OpenAI Setting    [API Key] [Model dropdown]     ||
|  +--------------------------------------------------+|
|  | Claude Setting    [API Key] [Model dropdown]     ||
|  +--------------------------------------------------+|
|  | Gemini Setting    [API Key] [Model dropdown]     ||
|  +--------------------------------------------------+|
|                                                      |
|  [Save Button]              [Test Connection]        |
+------------------------------------------------------+
```
- Each provider: API key/URL + model selection
- **Save**: Persists settings
- **Test Connection**: Validates the active provider's connectivity

### 4. Core Features
1. **Requirement Input** — Paste Jira requirements via chat input
2. **TC Generation** — Send requirement to selected LLM, receive structured test cases
3. **Jira Output Format** — Test cases formatted as Jira-compatible table (TC ID, Summary, Steps, Expected Result, Type)
4. **Functional + Non-functional** — Generate both types per requirement
5. **Multi-LLM Support** — 6 providers with configurable settings
6. **History** — Browse and revisit past generation sessions
7. **Connection Testing** — Verify LLM provider connectivity before use

### 5. Project Structure (Proposed)
```
Easy TC Generator/
├── frontend/          # React + TypeScript (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── MainGenerator.tsx
│   │   │   ├── HistorySidebar.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── TestCaseOutput.tsx
│   │   │   └── Settings.tsx
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── backend/           # Node.js + TypeScript
│   ├── src/
│   │   ├── routes/
│   │   │   ├── generate.ts
│   │   │   ├── settings.ts
│   │   │   └── history.ts
│   │   ├── providers/
│   │   │   ├── ollama.ts
│   │   │   ├── lmstudio.ts
│   │   │   ├── grok.ts
│   │   │   ├── openai.ts
│   │   │   ├── claude.ts
│   │   │   └── gemini.ts
│   │   ├── prompts/
│   │   │   └── testCasePrompt.ts
│   │   └── index.ts
│   └── package.json
├── design.jpg
└── *.md (tracking files)
```

### 6. Implementation Phases
| Phase | What | Details |
|-------|------|---------|
| 3a | Backend scaffold | Express + TypeScript, project init, folder structure |
| 3b | LLM provider layer | Implement all 6 provider adapters with a common interface |
| 3c | TC generation endpoint | `/api/generate` route + Jira-format prompt engineering |
| 3d | Settings & connection test | `/api/settings` routes + `/api/test-connection` |
| 3e | Frontend scaffold | React + Vite + TypeScript, routing, layout |
| 3f | Main Generator UI | History sidebar, output area, chat input |
| 3g | Settings UI | Provider config forms, save, test connection |
| 3h | History feature | Store and retrieve past sessions |
| 3i | Polish & testing | End-to-end testing, error handling, UI polish |

### 7. Verification Plan
- **Unit**: Each LLM provider adapter tested with mock responses
- **Integration**: `/api/generate` endpoint tested with a live local Ollama instance
- **Manual**: User pastes a Jira requirement, verifies Jira-format output
- **Connection Test**: Settings screen "Test Connection" button validates each provider

---
**Approval Status**: *PENDING USER REVIEW*
