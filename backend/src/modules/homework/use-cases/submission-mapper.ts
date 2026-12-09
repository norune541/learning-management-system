import type { ReviewDecisionDto, SubmissionStatusDto } from '@ktech/shared';
import type { FileAttachmentDto } from '../../files/dto/file.dto.js';
import type { SubmissionDto } from '../dto/homework.dto.js';

type SubmissionRecord = {
  id: string;
  assignmentId: string;
  version: number;
  status: SubmissionStatusDto;
  answerText: string;
  fileId: string | null;
  file: FileAttachmentDto | null;
  submittedAt: Date;
  student: {
    id: string;
    login: string;
    firstName: string | null;
    lastName: string | null;
  };
  review: {
    id: string;
    teacherId: string;
    decision: ReviewDecisionDto;
    comment: string;
    reviewedAt: Date;
  } | null;
};

export function toSubmissionDto(submission: SubmissionRecord): SubmissionDto {
  return {
    id: submission.id,
    assignmentId: submission.assignmentId,
    studentId: submission.student.id,
    studentLogin: submission.student.login,
    studentFirstName: submission.student.firstName,
    studentLastName: submission.student.lastName,
    version: submission.version,
    status: submission.status,
    answerText: submission.answerText,
    fileId: submission.fileId,
    file: submission.file,
    submittedAt: submission.submittedAt,
    review: submission.review
      ? {
          id: submission.review.id,
          teacherId: submission.review.teacherId,
          decision: submission.review.decision,
          comment: submission.review.comment,
          reviewedAt: submission.review.reviewedAt,
        }
      : null,
  };
}
