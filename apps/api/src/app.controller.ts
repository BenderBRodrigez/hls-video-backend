import {
  Controller,
  Get,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { basename, resolve } from 'path';
import { readdir, writeFile } from 'fs/promises';
import { QueuesService } from './queues/queues.service';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

@Controller()
export class AppController {
  constructor(
    private readonly config: ConfigService,
    private readonly queuesService: QueuesService,
  ) {}

  @ApiOperation({ summary: 'Upload a video file for conversion' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Video file to upload',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Video file to be converted',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Video uploaded and converted',
    schema: {
      type: 'object',
      properties: {
        outputPath: { type: 'string', example: 'somefolder/video.m3u8' },
      },
    },
  })
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    const inputFile = resolve(
      `${this.config.get<string>('VIDEO_INPUT_DIR')}/${file.originalname}`,
    );
    await writeFile(inputFile, file.buffer);

    const output = await this.queuesService.enqueueConvertVideo({ inputFile });

    return output;
  }

  @ApiOperation({ summary: 'Get list of converted videos' })
  @ApiResponse({
    status: 200,
    description: 'List of converted videos',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', example: 'video' },
          src: { type: 'string', example: 'somefolder/video.m3u8' },
        },
      },
    },
  })
  @Get()
  async getVideoList() {
    const outputDir = this.config.get<string>('VIDEO_OUTPUT_DIR');
    const dirPath = resolve(outputDir ?? '');
    const files = (
      await readdir(dirPath, {
        withFileTypes: true,
        recursive: true,
      })
    )
      .filter(
        (dirent) =>
          dirent.isFile() && dirent.name.toLowerCase().endsWith('.m3u8'),
      )
      .map((dirent) => ({
        type: 'video',
        src: `${basename(dirent.parentPath)}/${dirent.name}`,
      }));

    return files;
  }
}
