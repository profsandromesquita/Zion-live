
export const getStoredApiKey = (): string | null => {
  return null;
};

export const setStoredApiKey = (key: string) => {
  // Disabled to prevent security cookie errors in preview
};

export const getActiveApiKey = (): string | undefined => {
  // Use ONLY the platform injected keys for maximum compatibility in preview
  // Vite will handle the replacement of these variables
  try {
    // @ts-ignore
    const key = process.env.API_KEY || process.env.GEMINI_API_KEY;
    if (key && key !== "undefined") return key;
  } catch (e) {}

  const env = (import.meta as any).env || {};
  return env.VITE_GEMINI_API_KEY || env.VITE_API_KEY;
};

export const isStandalone = (): boolean => {
  return false; // Always assume preview mode to avoid restricted API calls
};
