import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { AssistantDao } from '../assistant.dao.js';
import type { ChatDetailsDto } from '../dto/assistant.dto.js';
import { toChatDetailsDto } from './chat-mapper.js';

@Injectable()
export class GetChatDetailsUseCase {
  constructor(private readonly assistantDao: AssistantDao) {}

  async execute(
    user: AuthenticatedUser,
    chatId: string,
  ): Promise<ChatDetailsDto> {
    const chat = await this.assistantDao.findChatById(chatId);
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }
    if (chat.studentId !== user.userId) {
      throw new ForbiddenException('You do not have access to this chat');
    }

    return toChatDetailsDto(chat);
  }
}
