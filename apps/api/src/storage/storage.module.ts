import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LocalStorageAdapter } from './adapters/local-storage.adapter';
import { S3StorageAdapter } from './adapters/s3-storage.adapter';
import { StorageService } from './storage.service';
import { STORAGE_ADAPTER } from './storage.types';

@Module({
  providers: [
    LocalStorageAdapter,
    S3StorageAdapter,
    {
      provide: STORAGE_ADAPTER,
      inject: [ConfigService, LocalStorageAdapter, S3StorageAdapter],
      useFactory: (
        config: ConfigService,
        local: LocalStorageAdapter,
        s3: S3StorageAdapter,
      ) => {
        const adapter = config.get<string>('STORAGE_ADAPTER', 'local');
        return adapter === 's3' ? s3 : local;
      },
    },
    StorageService,
  ],
  exports: [StorageService, LocalStorageAdapter],
})
export class StorageModule {}
