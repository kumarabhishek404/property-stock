import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Explore: undefined;
  Portfolio: undefined;
  Profile: undefined;
};

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  PropertyDetail: { propertyId: string };
  ListProperty: undefined;
  PaymentResult: {
    status?: 'success' | 'failed' | 'pending';
    orderId?: string;
    amount?: number;
    propertyTitle?: string;
    ownershipPercent?: number;
    message?: string;
    autoVerify?: boolean;
  };
  SellHolding: { investmentId: string };
};

export type RootStackParamList = AuthStackParamList & AppStackParamList;
