import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { HealthTrackerService } from '../../health/health-tracker.service';

@Injectable()
export class HealthTrackingInterceptor implements NestInterceptor {
  constructor(private healthTracker: HealthTrackerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();

    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - startTime;
        this.healthTracker.recordRequest(duration, false);
      }),
      catchError((err) => {
        const duration = Date.now() - startTime;
        const isError = err instanceof HttpException && err.getStatus() >= 500;
        this.healthTracker.recordRequest(duration, isError);
        return throwError(() => err);
      }),
    );
  }
}
