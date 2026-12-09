import { Module } from '@nestjs/common';
import { ClaudeClientProvider } from './claudeClientProvider.js';
import { ClaudeMessageAdapter } from './claudeMessageAdapter.js';

@Module({
  providers: [ClaudeClientProvider, ClaudeMessageAdapter],
  exports: [ClaudeClientProvider, ClaudeMessageAdapter],
})
export class ClaudeModule {}
