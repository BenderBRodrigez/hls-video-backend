import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';

@Injectable()
export class QueuesService {
  constructor(
    @InjectQueue('ConvertQueue')
    private readonly convertQueue: Queue<{ inputFile: string }>,
  ) {}

  async enqueueConvertVideo(data: { inputFile: string }) {
    const job = await this.convertQueue.add('ConvertVideo', data);
    return job.finished() as Promise<{ outputDir: string }>;
  }
}
