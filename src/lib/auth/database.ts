export {
  databaseConnection as authDatabase,
  closeDatabaseConnection as closeAuthDatabase
} from '@/lib/database/connection';
export {
  getDatabaseConfig as getAuthDatabaseConfig,
  type DatabaseConfig as AuthDatabaseConfig,
  type DatabaseProvider as AuthDatabaseProvider
} from '@/lib/database/config';
