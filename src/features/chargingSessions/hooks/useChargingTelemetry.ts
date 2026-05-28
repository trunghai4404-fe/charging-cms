import { useEffect, useRef, useState } from 'react';
import * as signalR from '@microsoft/signalr';
import Cookies from 'js-cookie';
import { ACCESS_TOKEN } from '@/constants/cookies';
import { ENV } from '@/constants/env';
import type { TelemetryData } from '../types/chargingSessions';

interface UseChargingTelemetryOptions {
  sessionId: string;
}

export function useChargingTelemetry({ sessionId }: UseChargingTelemetryOptions) {
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [connectionState, setConnectionState] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
  const connectionRef = useRef<signalR.HubConnection | null>(null);

  useEffect(() => {
    const accessToken = Cookies.get(ACCESS_TOKEN);
    const baseUrl = ENV.END_POINT;

    if (!sessionId || !accessToken || !baseUrl) return;

    setConnectionState('connecting');

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${baseUrl}/hubs/charging?access_token=${accessToken}`, {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Information)
      .build();

    connection.on('ReceiveTelemetry', (data: TelemetryData) => {
      setTelemetry(data);
    });

    connection.onreconnecting(() => setConnectionState('connecting'));
    connection.onreconnected(() => setConnectionState('connected'));
    connection.onclose(() => setConnectionState('disconnected'));

    const start = async () => {
      try {
        await connection.start();
        setConnectionState('connected');
        await connection.invoke('SubscribeToSession', sessionId);
      } catch (err) {
        console.error('SignalR connection failed:', err);
        setConnectionState('disconnected');
      }
    };

    start();
    connectionRef.current = connection;

    return () => {
      if (connectionRef.current?.state === signalR.HubConnectionState.Connected) {
        connectionRef.current.invoke('UnsubscribeFromSession', sessionId).catch(() => {});
      }
      connectionRef.current?.stop();
    };
  }, [sessionId]);

  return { telemetry, connectionState };
}
