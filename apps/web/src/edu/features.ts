/**
 * EduProstir build switches.
 *
 * The trainer runs for school students. Features that send data to outside
 * services (AI providers, live collaboration, stock libraries, cloud backup)
 * stay off. Each switch hides the entry points of one feature.
 */
export const EduFeatures = {
  /** AI chat, AI edit, AI generation (needs an outside AI provider and a key). */
  ai: false,
  /** Live editing with other people over the network. */
  collaboration: false,
  /** Stock clips, music and sounds from outside libraries. */
  stock: false,
} as const;
