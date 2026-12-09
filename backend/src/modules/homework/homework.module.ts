import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { FilesModule } from '../files/files.module.js';
import { QuizModule } from '../quiz/quiz.module.js';
import { HomeworkController } from './homework.controller.js';
import { HomeworkDao } from './homework.dao.js';
import { CreateAssignmentUseCase } from './use-cases/create-assignment.js';
import { GetAssignmentDetailsUseCase } from './use-cases/get-assignment-details.js';
import { ListAssignmentsUseCase } from './use-cases/list-assignments.js';
import { ListTeacherReviewQueueUseCase } from './use-cases/list-teacher-review-queue.js';
import { ReviewSubmissionUseCase } from './use-cases/review-submission.js';
import { SubmitHomeworkUseCase } from './use-cases/submit-homework.js';
import { UpdateAssignmentUseCase } from './use-cases/update-assignment.js';

@Module({
  imports: [AuthModule, FilesModule, QuizModule],
  controllers: [HomeworkController],
  providers: [
    HomeworkDao,
    CreateAssignmentUseCase,
    UpdateAssignmentUseCase,
    ListAssignmentsUseCase,
    GetAssignmentDetailsUseCase,
    SubmitHomeworkUseCase,
    ListTeacherReviewQueueUseCase,
    ReviewSubmissionUseCase,
  ],
})
export class HomeworkModule {}
