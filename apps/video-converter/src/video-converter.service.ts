import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';
import { rm, unlink } from 'fs/promises';
import { basename, resolve } from 'path';

@Injectable()
export class VideoConverterService {
  async convert(inputFile: string, outputDir: string) {
    const outputPath = resolve(`${outputDir}/${basename(inputFile)}.m3u8`);

    return new Promise((resolve, reject) => {
      let processClosed = false;
      let stderrOutput = '';

      const ffmpegProcess = exec(
        `ffmpeg -i ${inputFile} -metadata:s:v:0 rotate=0 -c:v libx264 -preset fast -crf 22 -g 48 -sc_threshold 0 -start_number 0 -hls_time 10 -hls_list_size 0 -f hls ${outputPath}`,
      );

      ffmpegProcess.stderr?.on('data', (data: Buffer | string) => {
        stderrOutput += typeof data === 'string' ? data : data.toString();
      });

      ffmpegProcess.on('error', (err) => {
        console.error(`FFmpeg process failed: ${err.message}`);

        if (processClosed) return;
        processClosed = true;

        if (!ffmpegProcess.stdin?.destroyed) ffmpegProcess.stdin?.destroy();
        if (!ffmpegProcess.stdout?.destroyed) ffmpegProcess.stdout?.destroy();

        if (process.exitCode === null) {
          console.log('Terminating FFmpeg process due to error...');
          ffmpegProcess.kill('SIGKILL');
        }
        rm(outputDir, { recursive: true }).catch(() => reject(err));
        reject(err);
      });

      ffmpegProcess.on('close', (code) => {
        if (processClosed) return;
        processClosed = true;

        if (code === 0) {
          console.log(`Stream converting finished successfully: ${outputPath}`);
          unlink(inputFile).catch(() => resolve({ outputPath }));
          resolve({ outputPath });
        } else {
          const err = new Error(`Stream converting failed with code: ${code}`);
          console.error(`ffmpeg stderr:\n${stderrOutput}`);
          rm(outputDir, { recursive: true }).catch(() => reject(err));
          reject(err);
        }
      });
    });
  }
}
