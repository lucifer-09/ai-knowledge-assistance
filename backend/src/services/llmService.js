import axios from 'axios';
import config from '../config/index.js';
import logger from '../config/logger.js';

/**
 * Build the system prompt based on task type
 * @param {string} task - Task type (explain, find_bugs, optimize)
 * @param {Array} memories - Similar contexts from memory
 * @returns {string} - System prompt
 */
function buildSystemPrompt(task, memories = []) {
  let basePrompt = `You are a senior software engineer and teacher. When analyzing code, be thorough and professional.

`;

  if (task === 'explain') {
    basePrompt += `Task: EXPLAIN CODE
- Provide a TL;DR (1-2 lines)
- Give step-by-step annotated explanation
- Point out purpose of each section and important invariants
- Add complexity analysis (time/space)
- Note security considerations if relevant
- Show minimal example usage if applicable
- Use clear headings and structure`;
  } else if (task === 'find_bugs') {
    basePrompt += `Task: FIND BUGS
- List confirmed bugs with severity
- List likely bugs with confidence level
- Identify edge cases and boundary conditions
- Point out security vulnerabilities
- Propose minimal fixes (prefer unified diff or clear before/after)
- Suggest test cases to verify fixes`;
  } else if (task === 'optimize') {
    basePrompt += `Task: OPTIMIZE CODE
- Present 2-3 alternative implementations
- Analyze tradeoffs (time/space/readability/maintainability)
- Provide a final recommended version with justification
- Include benchmarking notes
- Explain when each optimization is appropriate`;
  }

  if (memories && memories.length > 0) {
    basePrompt += `\n\n--- Previous Similar Contexts ---\n`;
    memories.forEach((mem, idx) => {
      basePrompt += `\n[Context ${idx + 1}] (Similarity: ${(mem.similarity * 100).toFixed(1)}%)\n`;
      basePrompt += `Language: ${mem.language}\n`;
      basePrompt += `Task: ${mem.task}\n`;
      basePrompt += `Code snippet: ${mem.code.substring(0, 200)}${mem.code.length > 200 ? '...' : ''}\n`;
    });
  }

  return basePrompt;
}

/**
 * Build the user prompt
 * @param {string} code - Code to analyze
 * @param {string} language - Programming language
 * @param {string} constraints - Optional constraints
 * @returns {string} - User prompt
 */
function buildUserPrompt(code, language, constraints = '') {
  let prompt = `Language: ${language}\n\nCode:\n\`\`\`${language}\n${code}\n\`\`\``;

  if (constraints) {
    prompt += `\n\nConstraints: ${constraints}`;
  }

  return prompt;
}

/**
 * Call LLM based on configured provider
 * @param {string} task - Task type
 * @param {string} code - Code to analyze
 * @param {string} language - Programming language
 * @param {string} constraints - Optional constraints
 * @param {Array} memories - Similar contexts
 * @returns {Promise<string>} - LLM response
 */
export async function callLLM(task, code, language, constraints = '', memories = []) {
  const systemPrompt = buildSystemPrompt(task, memories);
  const userPrompt = buildUserPrompt(code, language, constraints);

  logger.info(`Calling LLM: ${config.llm.provider} with model ${config.llm.model}`);

  try {
    switch (config.llm.provider) {
      case 'openai':
        return await callOpenAI(systemPrompt, userPrompt);
      case 'anthropic':
        return await callAnthropic(systemPrompt, userPrompt);
      case 'ollama':
        return await callOllama(systemPrompt, userPrompt);
      case 'ollama-cloud':
        return await callOllamaCloud(systemPrompt, userPrompt);
      case 'huggingface':
        return await callHuggingFace(systemPrompt, userPrompt);
      default:
        throw new Error(`Unsupported LLM provider: ${config.llm.provider}`);
    }
  } catch (error) {
    logger.error('LLM call failed', {
      provider: config.llm.provider,
      error: error.message,
      response: error.response?.data
    });
    throw error;
  }
}

/**
 * Call OpenAI API
 */
async function callOpenAI(systemPrompt, userPrompt) {
  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: config.llm.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      },
      {
        headers: {
          'Authorization': `Bearer ${config.llm.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 120000,
      }
    );

    const content = response.data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('No content returned from OpenAI');
    return content;
  } catch (error) {
    logger.error('OpenAI call failed', {
      provider: 'openai',
      error: error.message,
      response: error.response?.data,
    });
    throw error;
  }
}

/**
 * Call Anthropic API
 */
async function callAnthropic(systemPrompt, userPrompt) {
  const response = await axios.post(
    'https://api.anthropic.com/v1/messages',
    {
      model: config.llm.model,
      max_tokens: 2000,
      system: systemPrompt,
      messages: [
        { role: 'user', content: userPrompt },
      ],
    },
    {
      headers: {
        'x-api-key': config.llm.apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
    }
  );

  return response.data.content[0].text;
}

/**
 * Call Ollama API (local or remote)
 */
async function callOllama(systemPrompt, userPrompt) {
  try {
    const response = await axios.post(
      `${config.llm.baseURL}/api/chat`,
      {
        model: config.llm.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        stream: false,
        options: {
          temperature: 0.7,
          num_ctx: 4096, // Context window
          num_predict: 2000, // Max tokens to generate
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 120000, // 2 minute timeout for local models
      }
    );

    return response.data.message.content;
  } catch (error) {
    logger.error('Ollama call failed', {
      provider: config.llm.provider,
      error: error.message,
      response: error.response?.data
    });
    throw error;
  }
}

/**
 * Call Ollama Cloud API (with API key)
 */
async function callOllamaCloud(systemPrompt, userPrompt) {
  const url = config.llm.baseURL;
  const response = await axios.post(
    url,
    {
      model: config.llm.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    },
    {
      headers: {
        'Authorization': `Bearer ${config.llm.apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 120000,
    }
  );
  const content = response.data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('No content returned from Ollama Cloud');
  return content;
}


/**
 * Call HuggingFace Inference API
 */
async function callHuggingFace(systemPrompt, userPrompt) {
  const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;

  const response = await axios.post(
    `https://api-inference.huggingface.co/models/${config.llm.model}`,
    {
      inputs: fullPrompt,
      parameters: {
        max_new_tokens: 2000,
        temperature: 0.7,
        return_full_text: false,
      },
    },
    {
      headers: {
        'Authorization': `Bearer ${config.llm.apiKey}`,
        'Content-Type': 'application/json',
      },
    }
  );

  return response.data[0].generated_text;
}

