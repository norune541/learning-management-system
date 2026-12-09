import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { SendChatMessageDto } from '@ktech/shared';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.js';
import { ChatMessageSender, ChatStatus } from '../../../generated/prisma/enums.js';
import {
  ClaudeMessageAdapter,
  type ClaudeConversationMessage,
} from '../../claude/claudeMessageAdapter.js';
import {
  ASSISTANT_UNAVAILABLE_MESSAGE,
  buildAssistantSystemPrompt,
} from '../assistant-catalog.js';
import { AssistantDao } from '../assistant.dao.js';
import { inspectStudentMessage } from '../assistant-safety.js';
import type { SendChatMessageResponseDto } from '../dto/assistant.dto.js';
import { toChatMessageDto } from './chat-mapper.js';

const MAX_HISTORY_MESSAGES = 20;
const AUTO_TITLE_MAX_LENGTH = 60;

function deriveAutoTitle(currentTitle: string, text: string): string | undefined {
  if (currentTitle.trim().length > 0) {
    return undefined;
  }
  const singleLine = text.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= AUTO_TITLE_MAX_LENGTH) {
    return singleLine;
  }
  return `${singleLine.slice(0, AUTO_TITLE_MAX_LENGTH - 1)}…`;
}

@Injectable()
export class SendChatMessageUseCase {
  private readonly logger = new Logger(SendChatMessageUseCase.name);

  constructor(
    private readonly assistantDao: AssistantDao,
    private readonly claude: ClaudeMessageAdapter,
  ) {}

  async execute(
    user: AuthenticatedUser,
    chatId: string,
    input: SendChatMessageDto,
  ): Promise<SendChatMessageResponseDto> {
    const chat = await this.assistantDao.findChatById(chatId);
    if (!chat) {
      throw new NotFoundException('Chat not found');
    }
    if (chat.studentId !== user.userId) {
      throw new ForbiddenException('You do not have access to this chat');
    }
    if (chat.status === ChatStatus.CLOSED) {
      throw new ConflictException('Cannot send messages to a closed chat');
    }

    const safety = inspectStudentMessage(input.text);
    if (safety.kind === 'pii_detected') {
      throw new BadRequestException(safety.userErrorMessage);
    }

    const autoTitle = deriveAutoTitle(chat.title, input.text);

    if (safety.kind === 'unsafe_request') {
      const saved = await this.assistantDao.appendMessagePair({
        chatId,
        studentText: input.text,
        assistantText: safety.safeReply,
        autoTitle,
      });

      return {
        studentMessage: toChatMessageDto(saved.studentMessage),
        assistantMessage: toChatMessageDto(saved.assistantMessage),
        safetyBlocked: true,
      };
    }

    const systemPrompt = buildAssistantSystemPrompt(chat.assistant, {
      courseTitle: chat.course?.title,
      lessonTitle: chat.lesson?.title,
      lessonSummary: chat.lesson?.summary,
    });

    const history: ClaudeConversationMessage[] = chat.messages
      .slice(-MAX_HISTORY_MESSAGES)
      .map((message) => ({
        role:
          message.sender === ChatMessageSender.STUDENT ? 'user' : 'assistant',
        content: message.text,
      }));

    history.push({ role: 'user', content: input.text });

    let replyText: string;
    try {
      replyText = await this.claude.sendConversation({
        systemPrompt,
        messages: history,
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Unknown AI error';
      this.logger.warn(`Assistant reply failed for chat ${chatId}: ${reason}`);
      throw new ServiceUnavailableException(ASSISTANT_UNAVAILABLE_MESSAGE);
    }

    if (!replyText.trim()) {
      this.logger.warn(`Assistant returned empty reply for chat ${chatId}`);
      throw new ServiceUnavailableException(ASSISTANT_UNAVAILABLE_MESSAGE);
    }

    const saved = await this.assistantDao.appendMessagePair({
      chatId,
      studentText: input.text,
      assistantText: replyText,
      autoTitle,
    });

    return {
      studentMessage: toChatMessageDto(saved.studentMessage),
      assistantMessage: toChatMessageDto(saved.assistantMessage),
      safetyBlocked: false,
    };
  }
}
