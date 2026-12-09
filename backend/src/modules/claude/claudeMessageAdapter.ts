import { Injectable } from '@nestjs/common';
import { env } from '../../config/env.js';
import { ClaudeClientProvider } from './claudeClientProvider.js';

@Injectable()
export class ClaudeMessageAdapter {
  constructor(private readonly anthropic: ClaudeClientProvider) {}

  async sendMessage(userMessage: string): Promise<string> {
    const response = await this.anthropic.client.messages.create({
      model: env.CLAUDE_MODEL,
      max_tokens: 2048,
      messages: [{ role: 'user', content: userMessage }],
    });

    return response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n');
  }
}
