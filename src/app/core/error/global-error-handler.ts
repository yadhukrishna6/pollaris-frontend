import { ErrorHandler, Injectable, inject } from '@angular/core';
import { TelemetryService } from '../logging/telemetry.service';
import { environment } from '../../../environments/environment';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private readonly telemetry = inject(TelemetryService);

  handleError(error: any): void {
    // 1. Log to server telemetry aggregator
    const parsedError = error instanceof Error ? error : new Error(String(error));
    this.telemetry.logError(parsedError, 'fatal');

    // 2. Print verbose console logs under development contexts
    if (environment.enableDebugLogs) {
      console.group('%c[Global Crash Shield]', 'color: #ef4444; font-weight: bold;');
      console.error('Unhandled runtime exception intercepted:', error);
      console.groupEnd();
    }
  }
}
