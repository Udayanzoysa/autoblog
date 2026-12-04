import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Header,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import {
  ApproveDraftDto,
  EditDraftDto,
  ImageReplyDto,
  RecordDeliveryDto,
  SubmitDraftDto,
} from './editorial.dto';
import { EditorialService } from './editorial.service';
import { EditorialWorkflowGuard } from './editorial-workflow.guard';

@Controller('internal/editorial')
@UseGuards(EditorialWorkflowGuard)
export class EditorialWorkflowController {
  constructor(private readonly editorial: EditorialService) {}

  @Post('drafts')
  submit(@Body() dto: SubmitDraftDto) {
    return this.editorial.submit(dto);
  }

  @Get('topics')
  topics() {
    return this.editorial.topics();
  }

  @Get('pending-deliveries')
  pendingDeliveries() {
    return this.editorial.pendingDeliveries();
  }

  @Post('deliveries')
  recordDelivery(@Body() dto: RecordDeliveryDto) {
    return this.editorial.recordDelivery(dto);
  }

  @Get('reply-threads')
  replyThreads() {
    return this.editorial.replyThreads();
  }

  @Post('images')
  attachImage(@Body() dto: ImageReplyDto) {
    return this.editorial.attachImage(dto);
  }
}

@Controller('admin/editorial')
@UseGuards(JwtAuthGuard)
export class AdminEditorialController {
  constructor(private readonly editorial: EditorialService) {}

  @Get()
  @Header('Cache-Control', 'private, no-store')
  queue(
    @CurrentUser() user: AuthenticatedUser,
    @Query('draft', new ParseUUIDPipe({ optional: true })) draftId?: string,
  ) {
    return this.editorial.queue(user, draftId);
  }

  @Get(':id/image')
  @Header('Cache-Control', 'private, no-store')
  async image(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Query('revision', new DefaultValuePipe(0), ParseIntPipe) revision: number,
  ) {
    return new StreamableFile(
      await this.editorial.getImage(user, id, revision || undefined),
      { type: 'image/webp' },
    );
  }

  @Patch(':id')
  edit(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: EditDraftDto,
  ) {
    return this.editorial.edit(user, id, dto);
  }

  @Post(':id/approve')
  approve(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ApproveDraftDto,
  ) {
    return this.editorial.approve(user, id, dto);
  }
}
