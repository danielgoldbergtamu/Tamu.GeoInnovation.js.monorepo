import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  ForbiddenException,
  HttpException,
  HttpStatus,
  UnauthorizedException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Response } from 'express';
import { Repository } from 'typeorm';

import { MailroomReject } from '../entities/all.entities';

/**
 * MailroomExceptionFilter handles errors that pop up in the proces of sending an email.
 * These errors are then logged in a database under the table `rejects`.
 * They answer with the exception's own status, or 500 (#4034): without one a failed send was answered as a success, and
 * a caller that read only the status told its visitor the message was sent. The reason stays in `exception`, which
 * HelperController reads.
 * Note that this filter is applied on routes at the moment and not at the controller level.
 */
@Catch()
export class MailroomExceptionFilter implements ExceptionFilter {
  @InjectRepository(MailroomReject)
  public repo: Repository<MailroomReject>;

  public catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    // A refused caller gets its 401 or 403, and is not logged: without this it would read as a sent mail, and anyone
    // could fill the rejects table without a key (#4032).
    if (exception instanceof UnauthorizedException || exception instanceof ForbiddenException) {
      response.status(exception.getStatus()).json({ exception: exception.message });

      return;
    }

    this.repo
      .create({
        reason: exception.message
      })
      .save();

    response.status(exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR).json({
      timestamp: new Date().toISOString(),
      exception: exception.message
    });
  }
}
