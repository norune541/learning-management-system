import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiServiceUnavailableResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import {
  createChatSchema,
  listChatsQuerySchema,
  sendChatMessageSchema,
  type CreateChatDto,
  type ListChatsQueryDto,
  type SendChatMessageDto,
} from '@ktech/shared';

import { CurrentUser } from '../../common/auth/current-user.decorator.js';
import { Roles } from '../../common/auth/roles.decorator.js';
import { RolesGuard } from '../../common/auth/roles.guard.js';
import { uuidParamSchema } from '../../common/schemas/uuid-param.schema.js';
import type { AuthenticatedUser } from '../../common/types/authenticated-user.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { listAssistantCatalog } from './assistant-catalog.js';
import {
  AssistantInfoDto,
  ChatDetailsDto,
  ChatSummaryDto,
  CreateChatRequestDto,
  SendChatMessageRequestDto,
  SendChatMessageResponseDto,
} from './dto/assistant.dto.js';
import { CloseChatUseCase } from './use-cases/close-chat.js';
import { CreateChatUseCase } from './use-cases/create-chat.js';
import { GetChatDetailsUseCase } from './use-cases/get-chat-details.js';
import { ListChatsUseCase } from './use-cases/list-chats.js';
import { SendChatMessageUseCase } from './use-cases/send-chat-message.js';

@ApiTags('assistant')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
@ApiForbiddenResponse({
  description: 'Only students can access Diana and Iksik AI assistants',
})
@Roles('STUDENT')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('assistant')
export class AssistantController {
  constructor(
    private readonly listChatsUseCase: ListChatsUseCase,
    private readonly createChatUseCase: CreateChatUseCase,
    private readonly getChatDetailsUseCase: GetChatDetailsUseCase,
    private readonly sendChatMessageUseCase: SendChatMessageUseCase,
    private readonly closeChatUseCase: CloseChatUseCase,
  ) {}

  @Get('assistants')
  @ApiOperation({
    summary: 'List available AI assistants (Diana and Iksik) with AI notices',
  })
  @ApiOkResponse({ type: [AssistantInfoDto] })
  listAssistants(): AssistantInfoDto[] {
    return listAssistantCatalog();
  }

  @Get('chats')
  @ApiOperation({ summary: 'List AI assistant chats for the authenticated student' })
  @ApiQuery({ name: 'assistant', required: false, enum: ['DIANA', 'IKSIK'] })
  @ApiQuery({ name: 'status', required: false, enum: ['ACTIVE', 'CLOSED'] })
  @ApiOkResponse({ type: [ChatSummaryDto] })
  @ApiBadRequestResponse({ description: 'Invalid query filters' })
  listChats(
    @CurrentUser() user: AuthenticatedUser,
    @Query({ schema: listChatsQuerySchema }) query: ListChatsQueryDto,
  ) {
    return this.listChatsUseCase.execute(user, query);
  }

  @Post('chats')
  @ApiOperation({
    summary: 'Start a new chat with Diana or Iksik (with optional lesson/course context)',
  })
  @ApiBody({ type: CreateChatRequestDto })
  @ApiCreatedResponse({ type: ChatSummaryDto })
  @ApiBadRequestResponse({ description: 'Invalid request body or context mismatch' })
  @ApiNotFoundResponse({ description: 'Course or lesson not found' })
  createChat(
    @CurrentUser() user: AuthenticatedUser,
    @Body({ schema: createChatSchema }) body: CreateChatDto,
  ) {
    return this.createChatUseCase.execute(user, body);
  }

  @Get('chats/:chatId')
  @ApiOperation({ summary: 'Get chat details and full message history' })
  @ApiParam({ name: 'chatId', format: 'uuid' })
  @ApiOkResponse({ type: ChatDetailsDto })
  @ApiBadRequestResponse({ description: 'Invalid chatId UUID' })
  @ApiNotFoundResponse({ description: 'Chat not found' })
  getChatDetails(
    @CurrentUser() user: AuthenticatedUser,
    @Param('chatId', { schema: uuidParamSchema }) chatId: string,
  ) {
    return this.getChatDetailsUseCase.execute(user, chatId);
  }

  @Post('chats/:chatId/messages')
  @ApiOperation({
    summary: 'Send a student question and receive a safe pedagogical reply from the AI assistant',
  })
  @ApiParam({ name: 'chatId', format: 'uuid' })
  @ApiBody({ type: SendChatMessageRequestDto })
  @ApiCreatedResponse({ type: SendChatMessageResponseDto })
  @ApiBadRequestResponse({
    description: 'Invalid chatId, empty message, or message contains personal data',
  })
  @ApiNotFoundResponse({ description: 'Chat not found' })
  @ApiConflictResponse({ description: 'Chat is already closed' })
  @ApiServiceUnavailableResponse({
    description: 'AI assistant is temporarily unavailable',
  })
  sendMessage(
    @CurrentUser() user: AuthenticatedUser,
    @Param('chatId', { schema: uuidParamSchema }) chatId: string,
    @Body({ schema: sendChatMessageSchema }) body: SendChatMessageDto,
  ) {
    return this.sendChatMessageUseCase.execute(user, chatId, body);
  }

  @Post('chats/:chatId/close')
  @ApiOperation({ summary: 'Close an active AI assistant chat session' })
  @ApiParam({ name: 'chatId', format: 'uuid' })
  @ApiCreatedResponse({ type: ChatSummaryDto })
  @ApiBadRequestResponse({ description: 'Invalid chatId UUID' })
  @ApiNotFoundResponse({ description: 'Chat not found' })
  @ApiConflictResponse({ description: 'Chat is already closed' })
  closeChat(
    @CurrentUser() user: AuthenticatedUser,
    @Param('chatId', { schema: uuidParamSchema }) chatId: string,
  ) {
    return this.closeChatUseCase.execute(user, chatId);
  }
}
