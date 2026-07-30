import { templateConfig } from './template-config';

export const appConfig = {
  name: templateConfig.appName,
  description: templateConfig.description,
  dashboardHome: '/dashboard/overview',
  repositoryUrl: templateConfig.repositoryUrl
} as const;
