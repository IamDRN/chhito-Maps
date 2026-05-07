declare namespace NodeJS {
  type ProcessEnv = {
    EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?: string;
    EXPO_PUBLIC_USE_MOCK_DATA?: string;
    EXPO_PUBLIC_API_BASE_URL?: string;
  };
}

declare const process: {
  env: NodeJS.ProcessEnv;
};
