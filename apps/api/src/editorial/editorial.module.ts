import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { StorageModule } from '../storage/storage.module';
import {
  AdminEditorialController,
  EditorialWorkflowController,
} from './editorial.controller';
import { EditorialService } from './editorial.service';
import { EditorialPublisherService } from './editorial-publisher.service';
import { EditorialWorkflowGuard } from './editorial-workflow.guard';

@Module({
  imports: [PrismaModule, StorageModule],
  controllers: [AdminEditorialController, EditorialWorkflowController],
  providers: [
    EditorialService,
    EditorialPublisherService,
    EditorialWorkflowGuard,
  ],
})
export class EditorialModule {}
