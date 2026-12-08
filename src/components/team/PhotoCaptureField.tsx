"use client";

import React, { useRef, useState } from "react";
import { Camera, ImagePlus, Trash2, Video } from "lucide-react";

async function compressImageFileToJpegDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxDim = 800;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable."));
          return;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export function PhotoCaptureField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (dataUrl: string) => void;
  error?: string;
}) {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [webcamOpen, setWebcamOpen] = useState(false);
  const [webcamError, setWebcamError] = useState("");
  const [processing, setProcessing] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setProcessing(true);
    setWebcamError("");
    try {
      const compressed = await compressImageFileToJpegDataUrl(file);
      onChange(compressed);
    } catch (err) {
      setWebcamError(
        err instanceof Error ? err.message : "Could not process photo."
      );
    } finally {
      setProcessing(false);
    }
  }

  async function startLiveWebcam() {
    setWebcamError("");
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      cameraInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      setWebcamOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      // Fallback to native file/camera picker if permission denied or unavailable
      cameraInputRef.current?.click();
    }
  }

  function stopLiveWebcam() {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setWebcamOpen(false);
  }

  function captureWebcamFrame() {
    const video = videoRef.current;
    if (!video) return;
    const width = Math.min(800, video.videoWidth || 640);
    const height = Math.round(
      ((video.videoHeight || 480) * width) / (video.videoWidth || 640)
    );
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    onChange(canvas.toDataURL("image/jpeg", 0.85));
    stopLiveWebcam();
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wide text-[#475569]">
        Student Passport / Live Photo <span className="text-rose-600">*</span>
      </label>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {webcamOpen ? (
        <div className="overflow-hidden rounded-2xl border border-[#CBD5E1] bg-black p-2">
          <video
            ref={videoRef}
            playsInline
            muted
            className="mx-auto max-h-64 w-full rounded-xl object-cover"
          />
          <div className="mt-2 flex justify-center gap-2">
            <button
              type="button"
              onClick={captureWebcamFrame}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3558F7] px-4 py-2 text-xs font-semibold text-white"
            >
              <Camera className="h-4 w-4" />
              Capture Photo
            </button>
            <button
              type="button"
              onClick={stopLiveWebcam}
              className="rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed bg-white p-4 sm:flex-row ${
            error ? "border-rose-400" : "border-[#CBD5E1]"
          }`}
        >
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F7F9FC]">
            {value ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value}
                alt="Student preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <Camera className="h-7 w-7 text-slate-400" />
            )}
          </div>

          <div className="flex flex-1 flex-wrap justify-center gap-2 sm:justify-start">
            <button
              type="button"
              disabled={processing}
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#192952] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#111D3B]"
            >
              <Camera className="h-4 w-4" />
              Camera
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={startLiveWebcam}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#192952] hover:bg-[#F7F9FC]"
            >
              <Video className="h-4 w-4 text-[#3558F7]" />
              Live View
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={() => uploadInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#192952] hover:bg-[#F7F9FC]"
            >
              <ImagePlus className="h-4 w-4 text-[#3558F7]" />
              {processing ? "Processing..." : "Upload File"}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>
      )}

      {(error || webcamError) && (
        <p className="text-xs font-medium text-rose-600">
          {error || webcamError}
        </p>
      )}
    </div>
  );
}
