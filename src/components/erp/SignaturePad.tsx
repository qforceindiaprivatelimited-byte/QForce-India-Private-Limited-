import { useEffect, useRef, useState, type ChangeEvent, type PointerEvent } from 'react';
import { CheckCircle2, Eraser, Upload } from 'lucide-react';
import { compressImageFile } from '../../lib/enrollmentStorage';

interface SignaturePadProps {
  value: string | null;
  onChange: (dataUrl: string | null, source: 'drawn' | 'uploaded' | null) => void;
}

export function SignaturePad({ value, onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const drawingRef = useRef(false);
  const hasStrokeRef = useRef(false);
  const [source, setSource] = useState<'drawn' | 'uploaded' | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#032162';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  const getPoint = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    drawingRef.current = true;
    hasStrokeRef.current = true;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && hasStrokeRef.current) {
      const dataUrl = canvas.toDataURL('image/png');
      setSource('drawn');
      onChange(dataUrl, 'drawn');
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    hasStrokeRef.current = false;
    setSource(null);
    onChange(null, null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFile(file, 520, 0.9);
    setSource('uploaded');
    onChange(compressed, 'uploaded');
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] text-[#5a677e]">
          Draw below with mouse/touch or upload PNG/JPG
        </span>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 border border-[#d6dce8] bg-white hover:bg-[#f4f6fa] px-2.5 py-1.5 text-[12px] font-semibold text-[#032162] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 border border-[#d6dce8] bg-white hover:bg-[#f4f6fa] px-2.5 py-1.5 text-[12px] font-semibold text-[#96051E] cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {source === 'uploaded' && value ? (
        <div className="h-[132px] border-2 border-dashed border-[#032162]/35 bg-white flex items-center justify-center p-2">
          <img
            src={value}
            alt="Uploaded employee signature"
            className="max-h-full max-w-full object-contain"
          />
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          width={520}
          height={140}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-[132px] border-2 border-dashed border-[#032162]/35 bg-white touch-none cursor-crosshair block"
        />
      )}

      {value && source && (
        <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#128c4b]">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>
            {source === 'drawn'
              ? 'Drawn signature ready for Enrollment Form'
              : 'Uploaded signature ready for Enrollment Form'}
          </span>
        </p>
      )}
    </div>
  );
}
