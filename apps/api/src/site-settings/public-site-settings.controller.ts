import { Controller, Get } from '@nestjs/common';
import { SiteSettingsResponseDto } from './dto/site-settings-response.dto';
import { SiteSettingsService } from './site-settings.service';

@Controller('settings')
export class PublicSiteSettingsController {
  constructor(private readonly siteSettingsService: SiteSettingsService) {}

  @Get()
  async get(): Promise<{ data: SiteSettingsResponseDto }> {
    return { data: await this.siteSettingsService.getPublic() };
  }
}
