import { Injectable } from '@nestjs/common';
import type { ListChatsQueryDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { AssistantDao } from '../assistant.dao.js';
import type { ChatSummaryDto } from '../dto/assistant.dto.js';
import { toChatSummaryDto } from './chat-mapper.js';

@Injectable()
export class ListChatsUseCase {
  constructor(private readonly assistantDao: AssistantDao) {}

  async execute(
    user: AuthenticatedUser,
    query: ListChatsQueryDto,
  ): Promise<ChatSummaryDto[]> {
    const chats = await this.assistantDao.findChatsForStudent(
      user.userId,
      query,
    );
    return chats.map(toChatSummaryDto);
  }
}
