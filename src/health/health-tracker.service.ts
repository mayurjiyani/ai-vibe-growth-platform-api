import { Injectable } from '@nestjs/common';

interface RequestMetric {
  timestamp: number;
  duration: number;
  error: boolean;
}

@Injectable()
export class HealthTrackerService {
  private startTime: number = Date.now();
  private requestMetrics: RequestMetric[] = [];
  private readonly maxMetrics = 1000; // Keep last 1000 requests

  recordRequest(duration: number, error: boolean = false) {
    this.requestMetrics.push({
      timestamp: Date.now(),
      duration,
      error,
    });

    // Keep only last N metrics to prevent memory issues
    if (this.requestMetrics.length > this.maxMetrics) {
      this.requestMetrics.shift();
    }
  }

  getUptime(): number {
    return Math.floor((Date.now() - this.startTime) / 1000); // in seconds
  }

  getP95Latency(): number {
    if (this.requestMetrics.length === 0) return 0;

    const durations = this.requestMetrics.map((m) => m.duration).sort((a, b) => a - b);
    const p95Index = Math.ceil(durations.length * 0.95) - 1;
    return Math.round(durations[p95Index] || 0);
  }

  getErrorRate(): number {
    if (this.requestMetrics.length === 0) return 0;

    const errors = this.requestMetrics.filter((m) => m.error).length;
    return Math.round((errors / this.requestMetrics.length) * 10000) / 10000; // 4 decimal places
  }

  getTotalRequests(): number {
    return this.requestMetrics.length;
  }

  getHealthSnapshot() {
    return {
      uptime: this.getUptime(),
      p95Latency: this.getP95Latency(),
      errorRate: this.getErrorRate(),
      totalRequests: this.getTotalRequests(),
      timestamp: new Date().toISOString(),
    };
  }
}
