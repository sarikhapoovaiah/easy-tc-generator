/**
 * Prompt template for generating Jira-formatted test cases
 */

export function buildTestCasePrompt(requirement: string, testType: 'functional' | 'non-functional' | 'both'): string {
  const typeInstruction = testType === 'functional'
    ? 'Generate only Functional test cases.'
    : testType === 'non-functional'
    ? 'Generate only Non-Functional test cases (performance, security, usability, etc.).'
    : 'Generate both Functional and Non-Functional test cases.';

  return `You are a senior QA engineer. Based on the following Jira requirement, generate detailed test cases in a structured Jira-compatible format.

${typeInstruction}

**Requirement:**
${requirement}

**Output Format:**
Return the test cases as a JSON array. Each test case must follow this exact structure:

\`\`\`json
[
  {
    "id": "TC-001",
    "summary": "Brief description of what is being tested",
    "preconditions": "Any prerequisites or setup needed",
    "steps": "Step 1: Do X\\nStep 2: Do Y\\nStep 3: Do Z",
    "expectedResult": "What should happen after executing the steps",
    "type": "Functional" or "Non-Functional",
    "priority": "High" or "Medium" or "Low"
  }
]
\`\`\`

**Rules:**
1. Each test case must have a unique ID (TC-001, TC-002, etc.)
2. Steps should be numbered and clear
3. Expected results must be specific and verifiable
4. Include both positive and negative test scenarios
5. For API tests: include HTTP method, endpoint, request body, status codes
6. For Web App tests: include UI interactions, validations, navigation
7. Prioritize critical paths as High priority
8. Return ONLY the JSON array, no additional text

Generate comprehensive test cases now:`;
}
