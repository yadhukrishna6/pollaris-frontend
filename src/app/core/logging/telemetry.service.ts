import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';

export interface TelemetryEvent {
  message: string;
  stack?: string;
  timestamp: string;
  severity: 'info' | 'warn' | 'fatal';
}

@Injectable({
  providedIn: 'root'
})
export class TelemetryService {
  private readonly http = inject(HttpClient);
  private readonly logsQueue: TelemetryEvent[] = [];
  
  log(message: string, severity: 'info' | 'warn' | 'fatal' = 'info'): void {
    const payload: TelemetryEvent = {
      message,
      timestamp: new Date().toISOString(),
      severity
    };
    
    this.logsQueue.push(payload);
    if (this.logsQueue.length >= 10 || severity === 'fatal') {
      this.flushLogs();
    }
  }

  logError(error: Error, severity: 'warn' | 'fatal' = 'warn'): void {
    const payload: TelemetryEvent = {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      severity
    };
    
    this.logsQueue.push(payload);
    if (this.logsQueue.length >= 5 || severity === 'fatal') {
      this.flushLogs();
    }
  }

  private flushLogs(): void {
    if (this.logsQueue.length === 0) return;
    const batch = [...this.logsQueue];
    this.logsQueue.length = 0;
    
    // Non-blocking fire-and-forget payload write
    this.http.post(`${environment.apiUrl}/telemetry/logs`, { logs: batch, key: environment.telemetryKey })
      .pipe(catchError(() => of(null)))
      .subscribe();
  }
}
