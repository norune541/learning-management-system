import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ClaudeModule } from '../claude/claude.module.js';
import { AssistantController } from './assistant.controller.js';
import { AssistantDao } from './assistant.dao.js';
import { CloseChatUseCase } from './use-cases/close-chat.js';
import { CreateChatUseCase } from './use-cases/create-chat.js';
import { GetChatDetailsUseCase } from './use-cases/get-chat-details.js';
import { ListChatsUseCase } from './use-cases/list-chats.js';
import { SendChatMessageUseCase } from './use-cases/send-chat-message.js';

@Module({
  imports: [AuthModule, ClaudeModule],
  controllers: [AssistantController],
  providers: [
    AssistantDao,
    ListChatsUseCase,
    CreateChatUseCase,
    GetChatDetailsUseCase,
    SendChatMessageUseCase,
    CloseChatUseCase,
  ],
})
export class AssistantModule {}
