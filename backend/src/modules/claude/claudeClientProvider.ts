import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { env } from '../../config/env.js';

@Injectable()
export class ClaudeClientProvider {
  private instance?: Anthropic;

  get client(): Anthropic {
    const apiKey = env.ANTHROPIC_API_KEY?.trim();
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'ANTHROPIC_API_KEY is not configured',
      );
    }
    this.instance ??= new Anthropic({ apiKey });
    return this.instance;
  }
}
