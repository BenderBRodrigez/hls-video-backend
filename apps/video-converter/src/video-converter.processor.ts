import { Process, Processor } from '@nestjs/bull';
import { resolve } from 'path';
import type { Job } from 'bull';
import { VideoConverterService } from './video-converter.service';
import { ConfigService } from '@nestjs/config';
import { mkdir } from 'fs/promises';

@Processor('ConvertQueue')
export class VideoConverterProcessor {
  constructor(
    private readonly config: ConfigService,
    private readonly videoConverterService: VideoConverterService,
  ) {}

  @Process({ name: 'ConvertVideo', concurrency: 1 })
  async convertVideo({ data }: Job<{ inputFile: string }>) {
    const { inputFile } = data;
    const outputDir = resolve(
      `${this.config.get<string>('VIDEO_OUTPUT_DIR')}/${Date.now()}`,
    );
    await mkdir(outputDir, { recursive: true });

    return this.videoConverterService.convert(inputFile, outputDir);
  }
}
