import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { ChatStatus } from '../../../generated/prisma/enums.js';
import { AssistantDao } from '../assistant.dao.js';
import type { ChatSummaryDto } from '../dto/assistant.dto.js';
import { toChatSummaryDto } from './chat-mapper.js';

@Injectable()
export class CloseChatUseCase {
  constructor(private readonly assistantDao: AssistantDao) {}

  async execute(
    user: AuthenticatedUser,
    chatId: string,
  ): Promise<ChatSummaryDto> {
    const chat = await this.assistantDao.findChatById(chatId);
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }
    if (chat.studentId !== user.userId) {
      throw new ForbiddenException('You do not have access to this chat');
    }
    if (chat.status === ChatStatus.CLOSED) {
      throw new ConflictException('Chat is already closed');
    }

    const updated = await this.assistantDao.closeChat(chatId);
    return toChatSummaryDto(updated);
  }
}
