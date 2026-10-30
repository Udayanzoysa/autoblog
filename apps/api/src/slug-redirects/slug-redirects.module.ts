import { Module } from '@nestjs/common';
import { PublicSlugRedirectsController } from './public-slug-redirects.controller';
import { SlugRedirectsService } from './slug-redirects.service';

@Module({
  controllers: [PublicSlugRedirectsController],
  providers: [SlugRedirectsService],
  exports: [SlugRedirectsService],
})
export class SlugRedirectsModule {}
