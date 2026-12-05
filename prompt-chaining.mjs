import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

const ollama = createOpenAI({
  baseURL: 'http://127.0.0.1:11434/v1',
  apiKey: 'ollama',
});

const model = ollama.chat('llama3.2:3b');

// Step 1: Generate ideas.
const ideas = await generateText({
  model,
  prompt: 'Give three short ideas for automating repetitive office tasks.',
});

console.log('STEP 1 — IDEAS:\n', ideas.text);

// Step 2: Use the first response as input for the next prompt.
const plan = await generateText({
  model,
  prompt: `Choose one idea from this list and explain how to start it
in three simple steps:\n\n${ideas.text}`,
});

console.log('\nSTEP 2 — PLAN:\n', plan.text);