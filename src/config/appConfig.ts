export const appConfig = {
  useMockData: process.env.EXPO_PUBLIC_USE_MOCK_DATA !== 'false',
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:4000',
};
