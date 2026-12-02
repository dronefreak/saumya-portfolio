// ─── EDIT THIS FILE when your public numbers grow ─────────────────────────────
// Shown instantly on load and whenever a live API call (GitHub / Hugging Face)
// fails or is rate-limited. Hero and Contact both read from here so they never disagree.

export const statFallbacks = {
  github: {
    repos: '30+',
    stars: '700+',
    forks: '200+',
    followers: '80+',
  },
  huggingface: {
    datasets: '1',
    models: '35+',
    likes: '350+',
    followers: '40+',
    discussions: '140+',
  },
}
