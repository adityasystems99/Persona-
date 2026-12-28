export const DSA_TOPIC_CATALOG = [
  'Arrays',
  'Strings',
  'HashMap/Hashing',
  'Two Pointers',
  'Sliding Window',
  'Stacks',
  'Queues',
  'Linked Lists',
  'Binary Search',
  'Trees',
  'Graphs',
  'Heaps',
  'Greedy Algorithms',
  'Backtracking',
  'Dynamic Programming',
  'Tries',
  'STL Containers & Algorithms',
] as const;

export type DsaTopic = (typeof DSA_TOPIC_CATALOG)[number];
