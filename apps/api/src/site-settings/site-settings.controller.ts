import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { SiteSettingsResponseDto } from './dto/site-settings-response.dto';
import { UpdateSiteSettingsDto } from './dto/update-site-settings.dto';
import { SiteSettingsService } from './site-settings.service';

@Controller('admin/settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
export class SiteSettingsController {
  constructor(private readonly siteSettingsService: SiteSettingsService) {}

  @Get()
  async get(): Promise<{ data: SiteSettingsResponseDto }> {
    return { data: await this.siteSettingsService.getPublic() };
  }

  @Put()
  async update(
    @Body() dto: UpdateSiteSettingsDto,
  ): Promise<{ data: SiteSettingsResponseDto }> {
    return { data: await this.siteSettingsService.update(dto) };
  }
}
