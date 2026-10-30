import { Module } from '@nestjs/common';
import { PublicSiteSettingsController } from './public-site-settings.controller';
import { SiteSettingsController } from './site-settings.controller';
import { SiteSettingsService } from './site-settings.service';

@Module({
  controllers: [PublicSiteSettingsController, SiteSettingsController],
  providers: [SiteSettingsService],
  exports: [SiteSettingsService],
})
export class SiteSettingsModule {}
