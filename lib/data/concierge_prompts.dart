/// Quick concierge chips — full prompt sent to AI when tapped.
class ConciergePromptChip {
  const ConciergePromptChip(this.label, this.prompt);

  final String label;
  final String prompt;
}

const conciergePromptChips = [
  ConciergePromptChip(
    'Romantic getaway',
    'Plan a romantic getaway in {destination} with sunset views, intimate dining, and slow mornings — emotionally warm, not rushed.',
  ),
  ConciergePromptChip(
    'Wellness reset',
    'I need a wellness reset in {destination}: spas, quiet nature, and restorative pacing nearby.',
  ),
  ConciergePromptChip(
    'Family magic',
    'Create family magic in {destination} with standout attractions balanced by easy dinners — low stress for parents, wonder for kids.',
  ),
  ConciergePromptChip(
    'Hidden luxury',
    'Surprise me with hidden luxury in {destination} — local-only gems, insider tables, and places tourists rarely find.',
  ),
  ConciergePromptChip(
    'Foodie adventure',
    'Build a foodie adventure in {destination}: local chefs, seasonal ingredients, and one unforgettable splurge night.',
  ),
  ConciergePromptChip(
    'Soft luxury escape',
    'Design a soft luxury escape in {destination} — premium but unhurried, no packed schedule.',
  ),
  ConciergePromptChip(
    'Adventure mode',
    'Turn on adventure mode in {destination}: outdoor energy and one bold day trip — still elegant, not backpacker.',
  ),
  ConciergePromptChip(
    'Disney after-dark',
    'Focus on Disney after-dark magic with fewer crowds, emotional pacing, and a rainy-day backup plan.',
  ),
];
