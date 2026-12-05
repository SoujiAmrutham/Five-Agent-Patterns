import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

const ollama = createOpenAI({
  baseURL: 'http://127.0.0.1:11434/v1',
  apiKey: 'ollama',
});

const model = ollama.chat('llama3.2:3b');

async function ask(prompt) {
  const result = await generateText({ model, prompt });
  return result.text.trim();
}

// 2. Routing: choose a workflow based on the request.
async function routing() {
  console.log('\n=== 2. ROUTING ===');

  const request = 'My invoice has an incorrect charge.';
  console.log('Request:', request);

  // Deterministic routing keeps the choice easy to inspect.
  const category = /invoice|payment|charge/i.test(request)
    ? 'billing'
    : 'technical';

  console.log('Selected route:', category);

  const prompt = category === 'billing'
    ? `You are a billing assistant. Suggest two steps for this issue: ${request}`
    : `You are a technical support assistant. Suggest two steps for this issue: ${request}`;

  console.log('Response:', await ask(prompt));
}

// 3. Parallelization: run independent tasks and combine outputs.
async function parallelization() {
  console.log('\n=== 3. PARALLELIZATION ===');

  const idea = 'A tool that automatically summarizes meeting notes.';
  const reviews = await Promise.all([
    ask(`Give one usability benefit of this idea: ${idea}`),
    ask(`Give one privacy risk of this idea: ${idea}`),
    ask(`Give one possible cost consideration for this idea: ${idea}`),
  ]);

  console.log('Idea:', idea);
  console.log('Usability:', reviews[0]);
  console.log('Privacy:', reviews[1]);
  console.log('Cost:', reviews[2]);
}

// 4. Orchestrator-worker: plan subtasks, delegate, then merge.
async function orchestratorWorker() {
  console.log('\n=== 4. ORCHESTRATOR-WORKER ===');

  const task = 'Plan a simple meeting-notes summarizer.';
  const plan = await ask(
    `Break this task into exactly two short subtasks.
Return one subtask per line, with no introduction: ${task}`
  );

  console.log('Orchestrator plan:\n', plan);

  const subtasks = plan
    .split('\n')
    .map((line) => line.replace(/^\s*(?:[-*]|\d+[.)])\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 2);

  if (subtasks.length !== 2) {
    throw new Error('The orchestrator did not return two subtasks. Run again.');
  }

  const workerResults = await Promise.all(
    subtasks.map((subtask, index) =>
      ask(`You are worker ${index + 1}. Give a concise answer for: ${subtask}`)
    )
  );

  workerResults.forEach((result, index) => {
    console.log(`\nWorker ${index + 1} — ${subtasks[index]}:\n${result}`);
  });

  const merged = await ask(
    `Combine these worker results into one short, practical plan:\n\n` +
    workerResults.map((result, i) => `Worker ${i + 1}: ${result}`).join('\n\n')
  );

  console.log('\nMerged plan:\n', merged);
}

// 5. Evaluator-optimizer: evaluate and improve until the quality
// criterion is met or the maximum number of attempts is reached.
async function evaluatorOptimizer() {
  console.log('\n=== 5. EVALUATOR-OPTIMIZER ===');

  const task = 'Write a short reminder to submit a weekly status report.';
  let draft = await ask(task);

  const maxEvaluations = 3;

  for (let attempt = 1; attempt <= maxEvaluations; attempt++) {
    console.log(`\nDraft ${attempt}:\n${draft}`);

    const feedback = await ask(
      `Evaluate this reminder. It passes only if it is polite, clear, ` +
      `and asks for the report by Friday. Reply with exactly PASS if it ` +
      `meets all three requirements. Otherwise reply with FAIL: followed ` +
      `by brief feedback.\n\nReminder:\n${draft}`
    );

    console.log(`Evaluation ${attempt}: ${feedback}`);

    if (/^PASS\b/i.test(feedback) || /meets all three requirements/i.test(feedback)) {
      console.log('Quality criterion met.');
      return;
    }

    if (attempt < maxEvaluations) {
      draft = await ask(
        `Improve this reminder using the feedback. Output only the revised reminder.\n\n` +
        `Draft: ${draft}\nFeedback: ${feedback}`
      );
    }
  }

  console.log('Stopped after the maximum evaluations; quality was not confirmed.');
}

try {
  await routing();
  await parallelization();
  await orchestratorWorker();
  await evaluatorOptimizer();
  console.log('\nAll four pattern demonstrations finished.');
} catch (error) {
  console.error('\nA demonstration failed:', error.message);
  process.exitCode = 1;
}