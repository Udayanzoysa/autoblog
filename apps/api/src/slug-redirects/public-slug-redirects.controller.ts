import { Controller, Get, NotFoundException, Query } from '@nestjs/common';
import { ErrorCode } from '../common/errors/error-codes';
import { ResolveRedirectQueryDto } from './dto/resolve-redirect-query.dto';
import { SlugRedirectsService } from './slug-redirects.service';

@Controller('redirects')
export class PublicSlugRedirectsController {
  constructor(private readonly slugRedirectsService: SlugRedirectsService) {}

  @Get()
  async resolve(@Query() query: ResolveRedirectQueryDto) {
    const newSlug = await this.slugRedirectsService.resolve(
      query.entityType,
      query.slug,
    );

    if (!newSlug) {
      throw new NotFoundException({
        error: ErrorCode.NOT_FOUND,
        message: 'No redirect found for this slug',
      });
    }

    return {
      data: { newSlug, entityType: query.entityType },
    };
  }
}
