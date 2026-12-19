import { NotificationChannel, NotificationItem, Role } from '../types/timetable';
import { buildApiUrl, getAuthHeaders } from './apiClient';

export interface NotificationSender {
  send(params: {
    channel: NotificationChannel;
    recipient: string;
    recipient_role?: Role;
    message: string;
  }): Promise<NotificationItem>;
}

export class HybridNotificationSender implements NotificationSender {
  async send(params: {
    channel: NotificationChannel;
    recipient: string;
    recipient_role?: Role;
    message: string;
  }): Promise<NotificationItem> {
    let provider: NotificationItem['provider'] = 'mock';
    let status: NotificationItem['status'] = 'sent';

    try {
      const res = await fetch(buildApiUrl('/api/notifications/dispatch'), {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          channel: params.channel,
          recipient: params.recipient,
          message: params.message,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          provider?: NotificationItem['provider'];
          status?: NotificationItem['status'];
        };
        provider = data.provider ?? 'mock';
        status = data.status ?? 'sent';
      }
    } catch {
      provider = 'mock';
      status = 'sent';
    }

    return {
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      channel: params.channel,
      recipient: params.recipient,
      recipient_role: params.recipient_role,
      message: params.message,
      sent_at: new Date().toISOString(),
      status,
      provider,
    };
  }
}

export const notificationSender = new HybridNotificationSender();
