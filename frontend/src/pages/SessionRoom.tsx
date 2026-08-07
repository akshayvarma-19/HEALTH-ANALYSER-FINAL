import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  LiveKitRoom,
  VideoConference,
  RoomAudioRenderer,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { apiClient } from '../api/client';
import { useMindBridge } from '../context/MindBridgeContext';
import { Loader2 } from 'lucide-react';

const serverUrl = import.meta.env.VITE_LIVEKIT_URL || 'wss://your-livekit-url.livekit.cloud';

export default function SessionRoom() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, activeUser } = useMindBridge();
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (id) {
      apiClient.getLiveKitToken(id)
        .then(res => {
          if (res.success && res.token) {
            setToken(res.token);
          } else {
            setError('Failed to get session token');
          }
        })
        .catch(err => {
          console.error(err);
          setError('Error connecting to session');
        });
    }
  }, [id, isAuthenticated, navigate]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white p-8 rounded-xl shadow-sm text-center max-w-md">
          <h2 className="text-xl font-bold text-slate-800 mb-2">Connection Error</h2>
          <p className="text-slate-600 mb-6">{error}</p>
          <button 
            onClick={() => navigate(activeUser?.role === 'counselor' ? '/counselor/dashboard' : '/student/dashboard')}
            className="bg-gov-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-gov-blue-700 transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-600">
        <Loader2 className="h-8 w-8 animate-spin mb-4 text-gov-blue-600" />
        <p>Connecting to secure session...</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-slate-950" data-lk-theme="default">
      <LiveKitRoom
        video={true}
        audio={true}
        token={token}
        serverUrl={serverUrl}
        onDisconnected={() => navigate(activeUser?.role === 'counselor' ? '/counselor/dashboard' : '/student/dashboard')}
      >
        <VideoConference />
        <RoomAudioRenderer />
      </LiveKitRoom>
    </div>
  );
}
