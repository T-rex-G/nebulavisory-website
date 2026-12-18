export {};
// Fixture identifiers are the only inputs. No free text, provider, URL or storage.
const sample = document.querySelector<HTMLSelectElement>('#sample')!;
const optin = document.querySelector<HTMLInputElement>('#optin')!;
const consent = document.querySelector<HTMLElement>('.consent')!;
const join = document.querySelector<HTMLButtonElement>('#join')!;
const error = document.getElementById('error')!;
const entry = document.getElementById('entry')!;
const result = document.getElementById('result')!;
const state = document.getElementById('state')!;
const explanation = document.getElementById('explanation')!;
const action = document.getElementById('action')!;
const reset = document.getElementById('reset')!;

const signup = document.querySelector<HTMLDialogElement>('#signup')!;
const copy = join.querySelector('span')!;
const original = copy.textContent;
let pending: number | undefined;
function endLoading() {
  window.clearTimeout(pending);
  pending = undefined;
  sample.disabled = join.disabled = optin.disabled = false;
  copy.textContent = original;
}

function clearError() {
  error.textContent = '';
  for (const field of [sample, optin]) {
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-errormessage');
  }
}
function invalid(field: HTMLElement, message: string) {
  error.textContent = message;
  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-errormessage', 'error');
  field.focus();
}
function restart() {
  endLoading();
  clearError();
  entry.hidden = false;
  result.hidden = true;
  sample.value = '';
  optin.checked = false;
  consent.hidden = true;
  action.onclick = null;
  if (signup.open) sample.focus();
}
function show(
  icon: 'done' | 'pending' | 'removed' | 'issue',
  title: string,
  detail: string,
  label?: string,
  next?: () => void,
) {
  entry.hidden = true;
  result.dataset.icon = icon;
  result.hidden = false;
  state.textContent = title;
  explanation.textContent = detail;
  action.hidden = !label;
  reset.hidden = next === restart;
  action.textContent = label ?? '';
  action.onclick = next ?? null;
  state.focus();
}
function confirmed() {
  show(
    'done',
    'Subscription confirmed',
    'The sample subscriber is now on the simulated waitlist.',
    'Unsubscribe',
    () =>
      show('removed', 'Unsubscribed', 'The sample address has been removed from this simulation.'),
  );
}

// Closing the simulation discards consent and cancels any delayed response.
signup.addEventListener('close', restart);
reset.onclick = restart;
sample.onchange = () => {
  clearError();
  consent.hidden = !sample.value;
  optin.checked = false;
};
optin.onchange = clearError;
join.onclick = () => {
  if (join.disabled) return;
  clearError();
  const fixture = sample.value;
  if (!fixture) return invalid(sample, 'Choose a sample email address to try the waitlist.');
  if (fixture === 'invalid')
    return invalid(sample, 'Choose a complete email address, such as demo@example.test.');
  if (!optin.checked) return invalid(optin, 'Please agree to receive launch updates to continue.');
  sample.disabled = join.disabled = optin.disabled = true;
  copy.textContent = 'Joining…';
  pending = window.setTimeout(() => {
    endLoading();
    respond(fixture);
  }, 850);
};

function respond(fixture: string) {
  if (fixture === 'outage' || fixture === 'quota') {
    show(
      'issue',
      fixture === 'quota' ? 'Daily limit reached' : 'Waitlist unavailable',
      'No registration took place. Try again with a new sample after simulating recovery.',
      'Simulate recovery',
      restart,
    );
    return;
  }
  // Identical responses for fresh and repeated requests.
  show(
    'pending',
    'Confirmation pending',
    'This step would normally require email confirmation. No email was sent.',
    'Simulate confirmation',
    confirmed,
  );
}

document.getElementById('launch')!.onclick = () => signup.showModal();
signup.querySelector<HTMLButtonElement>('.close')!.onclick = () => signup.close();
window.addEventListener('pagehide', () => {
  signup.close();
  restart();
});
