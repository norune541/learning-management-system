import { ServiceUnavailableException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { anthropicConstructorMock, messagesCreateMock } = vi.hoisted(() => ({
  anthropicConstructorMock: vi.fn(),
  messagesCreateMock: vi.fn(),
}));

vi.mock('@anthropic-ai/sdk', () => ({
  default: function MockAnthropic(this: { messages: { create: typeof messagesCreateMock } }, options: unknown) {
    anthropicConstructorMock(options);
    this.messages = { create: messagesCreateMock };
  },
}));

import { env } from '../../../config/env.js';
import { ClaudeClientProvider } from '../claudeClientProvider.js';
import { ClaudeMessageAdapter } from '../claudeMessageAdapter.js';

describe('Claude integration', () => {
  const originalApiKey = env.ANTHROPIC_API_KEY;
  const originalModel = env.CLAUDE_MODEL;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    env.ANTHROPIC_API_KEY = originalApiKey;
    env.CLAUDE_MODEL = originalModel;
  });

  it('allows instantiation without ANTHROPIC_API_KEY and throws ServiceUnavailableException on access', () => {
    env.ANTHROPIC_API_KEY = undefined;
    const provider = new ClaudeClientProvider();

    expect(() => provider.client).toThrow(ServiceUnavailableException);
    expect(() => provider.client).toThrow('ANTHROPIC_API_KEY is not configured');
    expect(anthropicConstructorMock).not.toHaveBeenCalled();
  });

  it('rejects whitespace-only ANTHROPIC_API_KEY', () => {
    env.ANTHROPIC_API_KEY = '   ';
    const provider = new ClaudeClientProvider();

    expect(() => provider.client).toThrow(ServiceUnavailableException);
  });

  it('lazily creates and caches the Anthropic client when configured', () => {
    env.ANTHROPIC_API_KEY = 'sk-ant-test-key';
    const provider = new ClaudeClientProvider();

    const firstClient = provider.client;
    const secondClient = provider.client;

    expect(firstClient).toBe(secondClient);
    expect(anthropicConstructorMock).toHaveBeenCalledTimes(1);
    expect(anthropicConstructorMock).toHaveBeenCalledWith({
      apiKey: 'sk-ant-test-key',
    });
  });

  it('sends a message using CLAUDE_MODEL and joins text blocks', async () => {
    env.ANTHROPIC_API_KEY = 'sk-ant-test-key';
    env.CLAUDE_MODEL = 'claude-3-5-haiku-latest';
    messagesCreateMock.mockResolvedValue({
      content: [
        { type: 'text', text: 'First line' },
        { type: 'tool_use', id: 'tool-1', name: 'ignored', input: {} },
        { type: 'text', text: 'Second line' },
      ],
    });

    const adapter = new ClaudeMessageAdapter(new ClaudeClientProvider());
    const result = await adapter.sendMessage('Hello');

    expect(messagesCreateMock).toHaveBeenCalledWith({
      model: 'claude-3-5-haiku-latest',
      max_tokens: 2048,
      messages: [{ role: 'user', content: 'Hello' }],
    });
    expect(result).toBe('First line\nSecond line');
  });

  it('sends a conversation with system prompt and message history', async () => {
    env.ANTHROPIC_API_KEY = 'sk-ant-test-key';
    env.CLAUDE_MODEL = 'claude-3-5-haiku-latest';
    messagesCreateMock.mockResolvedValue({
      content: [{ type: 'text', text: '  Попробуй проверить пин!  ' }],
    });

    const adapter = new ClaudeMessageAdapter(new ClaudeClientProvider());
    const result = await adapter.sendConversation({
      systemPrompt: 'Ты — Иксик',
      messages: [
        { role: 'user', content: 'Почему не горит диод?' },
        { role: 'assistant', content: 'Проверь полярность.' },
        { role: 'user', content: 'Проверил, всё равно не горит' },
      ],
      maxTokens: 512,
    });

    expect(messagesCreateMock).toHaveBeenCalledWith({
      model: 'claude-3-5-haiku-latest',
      max_tokens: 512,
      system: 'Ты — Иксик',
      messages: [
        { role: 'user', content: 'Почему не горит диод?' },
        { role: 'assistant', content: 'Проверь полярность.' },
        { role: 'user', content: 'Проверил, всё равно не горит' },
      ],
    });
    expect(result).toBe('Попробуй проверить пин!');
  });
});
