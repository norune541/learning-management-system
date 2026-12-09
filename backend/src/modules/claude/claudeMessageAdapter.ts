import { Injectable } from '@nestjs/common';
import { env } from '../../config/env.js';
import { ClaudeClientProvider } from './claudeClientProvider.js';

export type ClaudeConversationMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type SendConversationOptions = {
  systemPrompt: string;
  messages: ClaudeConversationMessage[];
  maxTokens?: number;
};

@Injectable()
export class ClaudeMessageAdapter {
  constructor(private readonly anthropic: ClaudeClientProvider) {}

  async sendMessage(userMessage: string): Promise<string> {
    const response = await this.anthropic.client.messages.create({
      model: env.CLAUDE_MODEL,
      max_tokens: 2048,
      messages: [{ role: 'user', content: userMessage }],
    });

    return this.extractText(response.content);
  }

  async sendConversation(options: SendConversationOptions): Promise<string> {
    const response = await this.anthropic.client.messages.create({
      model: env.CLAUDE_MODEL,
      max_tokens: options.maxTokens ?? 1024,
      system: options.systemPrompt,
      messages: options.messages,
    });

    return this.extractText(response.content);
  }

  private extractText(
    blocks: Array<{ type: string; text?: string }>,
  ): string {
    return blocks
      .filter((block) => block.type === 'text' && typeof block.text === 'string')
      .map((block) => block.text ?? '')
      .join('\n')
      .trim();
  }
}
