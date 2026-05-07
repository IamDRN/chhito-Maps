import type { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  HomeMap: undefined;
  AdminReview: undefined;
  PilotFeedback: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  AddShortcut: undefined;
};
