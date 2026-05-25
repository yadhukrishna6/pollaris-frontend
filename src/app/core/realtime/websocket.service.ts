import { Injectable } from '@angular/core';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { Observable, Subject, timer, of } from 'rxjs';
import { retry, delayWhen, tap, switchMap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface RealtimeEnvelope<T = any> {
  topic: string;
  event: string;
  payload: T;
}

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private socket$!: WebSocketSubject<RealtimeEnvelope>;
  private readonly messageDispatcher$ = new Subject<RealtimeEnvelope>();
  private isConnected = false;
  private readonly heartbeatInterval = 30000; // 30s heartbeat

  connect(): void {
    if (this.isConnected) return;

    this.socket$ = webSocket({
      url: environment.wsUrl,
      openObserver: {
        next: () => {
          this.isConnected = true;
          this.startHeartbeat();
          if (environment.enableDebugLogs) {
            console.log('[WebSocket]: Gateway connection established.');
          }
        }
      },
      closeObserver: {
        next: () => {
          this.isConnected = false;
          if (environment.enableDebugLogs) {
            console.warn('[WebSocket]: Gateway connection closed.');
          }
        }
      }
    });

    this.socket$
      .pipe(
        // Exponential backoff reconnect strategy
        retry({
          delay: (errors, retryCount) => {
            const backoffMs = Math.min(1000 * Math.pow(2, retryCount), 30000);
            if (environment.enableDebugLogs) {
              console.warn(`[WebSocket]: Attempting reconnect in ${backoffMs}ms (retry #${retryCount})`);
            }
            return timer(backoffMs);
          }
        })
      )
      .subscribe({
        next: (msg) => this.messageDispatcher$.next(msg),
        error: (err) => {
          console.error('[WebSocket]: Critical WebSocket stream error:', err);
        }
      });
  }

  // multiplexed topic stream
  onTopic<T>(targetTopic: string): Observable<RealtimeEnvelope<T>> {
    return this.messageDispatcher$.asObservable().pipe(
      switchMap(msg => msg.topic === targetTopic ? of(msg) : of())
    ) as unknown as Observable<RealtimeEnvelope<T>>;
  }

  send(topic: string, event: string, payload: any): void {
    if (this.socket$ && this.isConnected) {
      this.socket$.next({ topic, event, payload });
    } else if (environment.enableDebugLogs) {
      console.warn('[WebSocket]: Outbound write discarded, gateway disconnected.');
    }
  }

  private startHeartbeat(): void {
    timer(this.heartbeatInterval, this.heartbeatInterval)
      .pipe(
        tap(() => {
          if (this.isConnected) {
            this.send('system', 'ping', {});
          }
        }),
        catchError(() => of(null))
      )
      .subscribe();
  }
}
