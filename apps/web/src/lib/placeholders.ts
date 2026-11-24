/** Dev placeholders are used ONLY in fixture builds (USE_FIXTURES=1); real builds render nothing for a missing image. */
export const useFixtures = (import.meta.env?.USE_FIXTURES ?? process.env.USE_FIXTURES) === '1';

export type PlaceholderName = 'lawn' | 'garden' | 'before' | 'after' | 'autumn' | 'snow';

export async function placeholder(name: PlaceholderName): Promise<string | undefined> {
  return useFixtures ? (await import(`../dev/placeholders/${name}.svg?url`)).default : undefined;
}
