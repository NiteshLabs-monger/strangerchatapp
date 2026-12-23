import  { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react';

interface VideoCallProps {
    ws: WebSocket;
    isCaller: boolean; // true if this user clicked "Video Call", false if they clicked "Accept"
    onEndCall: () => void;
}

const ICE_SERVERS: RTCConfiguration = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
    ],
};

export function VideoCallOverlay({ ws, isCaller, onEndCall }: VideoCallProps) {
    const localVideoRef = useRef<HTMLVideoElement | null>(null);
    const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
    const pcRef = useRef<RTCPeerConnection | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);

    const [micOn, setMicOn] = useState(true);
    const [camOn, setCamOn] = useState(true);
    const [status, setStatus] = useState<'Connecting...' | 'Connected'>('Connecting...');

    useEffect(() => {
        let isMounted = true;

        const startWebRTC = async () => {
            try {
                // 1. Capture local camera & microphone
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
                    audio: true,
                });

                if (!isMounted) {
                    stream.getTracks().forEach((t) => t.stop());
                    return;
                }

                localStreamRef.current = stream;
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }

                // 2. Create RTCPeerConnection
                const pc = new RTCPeerConnection(ICE_SERVERS);
                pcRef.current = pc;

                stream.getTracks().forEach((track) => pc.addTrack(track, stream));

                // 3. Receive remote video/audio stream
                pc.ontrack = (event) => {
                    if (remoteVideoRef.current && event.streams[0]) {
                        remoteVideoRef.current.srcObject = event.streams[0];
                        setStatus('Connected');
                    }
                };

                // 4. Send ICE network candidates to partner via Go WebSocket
                pc.onicecandidate = (event) => {
                    if (event.candidate && ws.readyState === WebSocket.OPEN) {
                        ws.send(
                            JSON.stringify({
                                type: 'webrtc_ice',
                                payload: event.candidate,
                            })
                        );
                    }
                };

                // 5. If this user initiated the call, create and send the SDP Offer
                if (isCaller) {
                    const offer = await pc.createOffer();
                    await pc.setLocalDescription(offer);
                    ws.send(
                        JSON.stringify({
                            type: 'webrtc_offer',
                            payload: offer,
                        })
                    );
                }
            } catch (err) {
                console.error('Camera/Mic access denied or failed:', err);
                cleanupAndExit();
            }
        };

        // Listen for signaling messages from Go WebSocket
        const handleWSMessage = async (event: MessageEvent) => {
            const data = JSON.parse(event.data);
            const pc = pcRef.current;

            if (data.type === 'webrtc_offer' && !isCaller) {
                // Wait briefly if pc isn't initialized yet
                const activePc = pcRef.current;
                if (!activePc) return;

                await activePc.setRemoteDescription(new RTCSessionDescription(data.payload));
                const answer = await activePc.createAnswer();
                await activePc.setLocalDescription(answer);

                ws.send(
                    JSON.stringify({
                        type: 'webrtc_answer',
                        payload: answer,
                    })
                );

                // Flush any ICE candidates that arrived early
                for (const candidate of pendingCandidates.current) {
                    await activePc.addIceCandidate(new RTCIceCandidate(candidate));
                }
                pendingCandidates.current = [];
            } else if (data.type === 'webrtc_answer' && pc && isCaller) {
                await pc.setRemoteDescription(new RTCSessionDescription(data.payload));
                for (const candidate of pendingCandidates.current) {
                    await pc.addIceCandidate(new RTCIceCandidate(candidate));
                }
                pendingCandidates.current = [];
            } else if (data.type === 'webrtc_ice') {
                if (pc && pc.remoteDescription) {
                    await pc.addIceCandidate(new RTCIceCandidate(data.payload));
                } else {
                    pendingCandidates.current.push(data.payload);
                }
            } else if (data.type === 'call_end') {
                cleanupAndExit(false);
            }
        };

        ws.addEventListener('message', handleWSMessage);
        startWebRTC();

        return () => {
            isMounted = false;
            ws.removeEventListener('message', handleWSMessage);
            stopMedia();
        };
    }, [ws, isCaller]);

    const stopMedia = () => {
        localStreamRef.current?.getTracks().forEach((track) => track.stop());
        pcRef.current?.close();
        pcRef.current = null;
    };

    const cleanupAndExit = (notifyPartner = true) => {
        if (notifyPartner && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'call_end' }));
        }
        stopMedia();
        onEndCall();
    };

    const toggleMic = () => {
        localStreamRef.current?.getAudioTracks().forEach((track) => {
            track.enabled = !micOn;
        });
        setMicOn(!micOn);
    };

    const toggleCam = () => {
        localStreamRef.current?.getVideoTracks().forEach((track) => {
            track.enabled = !camOn;
        });
        setCamOn(!camOn);
    };

    return (
        <div className="fixed inset-0 z-50 bg-stone-950 flex flex-col items-center justify-center">
            {/* Remote Stranger Video (Full Screen) */}
            <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
            />

            {status === 'Connecting...' && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-[#FFE66D] font-bold text-lg">
                    Connecting video...
                </div>
            )}

            {/* Local User Video (Picture-in-Picture Corner, Mirrored) */}
            <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="absolute top-4 right-4 w-28 sm:w-40 aspect-[3/4] sm:aspect-video object-cover rounded-2xl border-2 border-amber-400/60 shadow-2xl -scale-x-100 bg-stone-900"
            />

            {/* Bottom Call Controls Pill */}
            <div className="absolute bottom-6 flex items-center gap-4 px-6 py-3 rounded-full bg-amber-950/90 border border-amber-500/30 backdrop-blur-md shadow-2xl">
                <button
                    onClick={toggleMic}
                    className={`p-3 rounded-full transition-colors ${micOn ? 'bg-amber-800 text-white hover:bg-amber-700' : 'bg-red-500 text-white'
                        }`}
                >
                    {micOn ? <Mic size={20} /> : <MicOff size={20} />}
                </button>

                <button
                    onClick={toggleCam}
                    className={`p-3 rounded-full transition-colors ${camOn ? 'bg-amber-800 text-white hover:bg-amber-700' : 'bg-red-500 text-white'
                        }`}
                >
                    {camOn ? <Video size={20} /> : <VideoOff size={20} />}
                </button>

                <button
                    onClick={() => cleanupAndExit(true)}
                    className="p-3.5 rounded-full bg-red-600 hover:bg-red-500 text-white shadow-lg transition-transform active:scale-95"
                >
                    <PhoneOff size={22} />
                </button>
            </div>
        </div>
    );
}