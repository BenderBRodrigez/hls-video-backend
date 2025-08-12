import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { QueuesService } from './queues.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'ConvertQueue',
    }),
  ],
  providers: [QueuesService],
  exports: [QueuesService],
})
export class QueuesModule {}
