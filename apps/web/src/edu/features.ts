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
  /**
   * The upstream service worker (public/sw.js) that caches the app for offline use. It registers at the web root,
   * so on the site it would take over pages that are not the trainer. The site gives the trainer from the network.
   */
  offlineCache: false,
} as const;
