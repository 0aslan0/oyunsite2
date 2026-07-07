import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Record<string, any>): Promise<string> {
    return Promise.resolve(req.ip);
  }

  protected getErrorMessage(context: ExecutionContext, throttlerLimitDetail?: any): Promise<string> {
    return Promise.resolve('Too many requests. Please try again later.');
  }
}
