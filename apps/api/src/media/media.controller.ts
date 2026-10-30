import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseUUIDPipe,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/types/authenticated-user';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { PaginationMeta } from '../common/dto/pagination-query.dto';
import { ListMediaQueryDto } from './dto/list-media-query.dto';
import { MediaResponseDto } from './dto/media-response.dto';
import { MediaService } from './media.service';

/** Multer's hard ceiling; the service enforces the tighter per-type limits. */
const MULTER_MAX_BYTES = 25 * 1024 * 1024;

@Controller('admin/media')
@UseGuards(JwtAuthGuard)
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get()
  findAll(@Query() query: ListMediaQueryDto): Promise<{
    data: MediaResponseDto[];
    meta: PaginationMeta;
  }> {
    return this.mediaService.findAll(query);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ data: MediaResponseDto }> {
    return { data: await this.mediaService.findById(id) };
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MULTER_MAX_BYTES },
    }),
  )
  async upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MULTER_MAX_BYTES }),
        ],
        fileIsRequired: true,
      }),
    )
    file: Express.Multer.File,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<{ data: MediaResponseDto }> {
    return { data: await this.mediaService.upload(file, user.id) };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    await this.mediaService.remove(id, user.id);
  }
}
