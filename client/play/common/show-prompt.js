/** The answer box's placeholder is hidden while it holds text, so the prompt gets its own line. */
export default function showPrompt (message) {
  const prompt = document.createElement('div');
  prompt.id = 'answer-prompt';
  prompt.className = 'form-text';
  prompt.textContent = message;
  document.getElementById('answer-input-group').before(prompt);
}
