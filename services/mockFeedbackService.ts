export const mockFeedbackData: string[] = [
  "The new update completely broke the payment processing feature. We're losing money every minute! This is a disaster and needs to be fixed immediately.",
  "I've been a loyal customer for years, but the app is now so slow it's unusable. My entire team is blocked. If this isn't resolved in 24 hours, we're switching to a competitor.",
  "The latest export feature is exporting corrupted CSV files. We rely on this for our weekly reports. It's not a complete outage, but it's a major inconvenience.",
  "I think I found a small typo in the settings menu. On the 'Profile' page, the word 'notification' is misspelled as 'notifcation'. Not a big deal, but thought you should know.",
  "Just wanted to say that the new dashboard design is fantastic! It's so much more intuitive and visually appealing. Great job!",
  "How do I change my password? I can't find the option anywhere in my account settings.",
  "The app crashes every time I try to upload an image larger than 5MB. Can you please look into this? It's impacting my workflow.",
  "Your pricing page is confusing. It's not clear what's included in the 'Pro' plan versus the 'Enterprise' plan. A clearer comparison table would be helpful.",
  "URGENT: Our account has been compromised, and we're seeing unauthorized activity. We need to lock it down NOW.",
  "The new API endpoint for fetching user data is returning a 500 error consistently. This is blocking our integration.",
  "I received my order, but the main component was missing from the box. My order number is #12345.",
  "Could you add a dark mode? My eyes would really appreciate it during late-night work sessions!",
  "The search functionality isn't finding results that I know exist. It seems to be having trouble with partial matches.",
  "Your customer support team is amazing! Sarah helped me resolve my issue in under 5 minutes. Please pass on my thanks.",
  "The documentation for the Python SDK is outdated. The examples don't work with the latest version."
];

let currentIndex = 0;

export function getNewFeedbackItem(): string {
  if (currentIndex >= mockFeedbackData.length) {
    currentIndex = 0; // Loop back to the beginning
  }
  const item = mockFeedbackData[currentIndex];
  currentIndex++;
  return item;
}

export function resetFeedbackStream(): void {
  currentIndex = 0;
}

// This function is no longer used for the live feed but kept for potential batch processing in the future.
export async function fetchMockFeedback(): Promise<string[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return mockFeedbackData;
}