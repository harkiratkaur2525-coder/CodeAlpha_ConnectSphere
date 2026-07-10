import React, { useEffect, useRef, useState } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { useCall } from '../contexts/CallContext';
import {
  FaPencilAlt,
  FaPaintBrush,
  FaFont,
  FaSquare,
  FaCircle,
  FaArrowRight,
  FaMinus,
  FaUndo,
  FaRedo,
  FaTrash,
  FaDownload,
} from 'react-icons/fa';

export const WhiteboardCanvas = () => {
  const { socket } = useSocket();
  const { meetingDetails } = useCall();
  const canvasRef = useRef(null);
  const contextRef = useRef(null);

  const [tool, setTool] = useState('pencil'); // pencil, brush, text, rectangle, circle, arrow, line
  const [color, setColor] = useState('#8b5cf6');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [isDrawing, setIsDrawing] = useState(false);
  const [elements, setElements] = useState([]); // Undo/Redo tracking
  const [history, setHistory] = useState([]); // Undo history

  const startPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Responsive sizing
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height || 500;

    const context = canvas.getContext('2d');
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = color;
    context.lineWidth = strokeWidth;
    contextRef.current = context;

    redrawCanvas();

    // Listen for real-time draw sync events
    if (socket && meetingDetails) {
      socket.on('whiteboard-draw', ({ elements: remoteElements }) => {
        setElements(remoteElements);
        drawElementsOnCanvas(remoteElements);
      });

      socket.on('whiteboard-clear', () => {
        clearCanvasLocal();
      });
    }

    return () => {
      if (socket) {
        socket.off('whiteboard-draw');
        socket.off('whiteboard-clear');
      }
    };
  }, [socket, meetingDetails]);

  // Redraw canvas stroke configs when color or width changes
  useEffect(() => {
    if (contextRef.current) {
      contextRef.current.strokeStyle = color;
      contextRef.current.lineWidth = strokeWidth;
    }
  }, [color, strokeWidth]);

  const drawElementsOnCanvas = (elems) => {
    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    elems.forEach((elem) => {
      ctx.beginPath();
      ctx.strokeStyle = elem.color;
      ctx.lineWidth = elem.width;

      if (elem.type === 'pencil' || elem.type === 'brush') {
        if (elem.points && elem.points.length > 0) {
          ctx.moveTo(elem.points[0].x, elem.points[0].y);
          for (let i = 1; i < elem.points.length; i++) {
            ctx.lineTo(elem.points[i].x, elem.points[i].y);
          }
          ctx.stroke();
        }
      } else if (elem.type === 'line') {
        ctx.moveTo(elem.start.x, elem.start.y);
        ctx.lineTo(elem.end.x, elem.end.y);
        ctx.stroke();
      } else if (elem.type === 'rectangle') {
        ctx.strokeRect(elem.start.x, elem.start.y, elem.end.x - elem.start.x, elem.end.y - elem.start.y);
      } else if (elem.type === 'circle') {
        const radius = Math.sqrt(Math.pow(elem.end.x - elem.start.x, 2) + Math.pow(elem.end.y - elem.start.y, 2));
        ctx.arc(elem.start.x, elem.start.y, radius, 0, 2 * Math.PI);
        ctx.stroke();
      } else if (elem.type === 'arrow') {
        const dx = elem.end.x - elem.start.x;
        const dy = elem.end.y - elem.start.y;
        const angle = Math.atan2(dy, dx);
        ctx.moveTo(elem.start.x, elem.start.y);
        ctx.lineTo(elem.end.x, elem.end.y);
        ctx.stroke();

        // Draw arrow head
        ctx.beginPath();
        ctx.moveTo(elem.end.x, elem.end.y);
        ctx.lineTo(elem.end.x - 15 * Math.cos(angle - Math.PI / 6), elem.end.y - 15 * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(elem.end.x, elem.end.y);
        ctx.lineTo(elem.end.x - 15 * Math.cos(angle + Math.PI / 6), elem.end.y - 15 * Math.sin(angle + Math.PI / 6));
        ctx.stroke();
      } else if (elem.type === 'text') {
        ctx.font = `${elem.width * 4 + 12}px Inter`;
        ctx.fillStyle = elem.color;
        ctx.fillText(elem.text, elem.start.x, elem.start.y);
      }
    });
  };

  const redrawCanvas = () => {
    drawElementsOnCanvas(elements);
  };

  const handleMouseDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    startPos.current = { x, y };
    setIsDrawing(true);

    if (tool === 'text') {
      const text = prompt('Enter whiteboard text:');
      if (text) {
        const newElement = {
          type: 'text',
          start: { x, y },
          text,
          color,
          width: strokeWidth,
        };
        const updatedElements = [...elements, newElement];
        setElements(updatedElements);
        setHistory([]);
        drawElementsOnCanvas(updatedElements);
        syncWhiteboard(updatedElements);
      }
      setIsDrawing(false);
    } else {
      // Setup preview
      const newElement = {
        type: tool,
        points: [{ x, y }],
        start: { x, y },
        end: { x, y },
        color,
        width: strokeWidth,
      };
      setElements([...elements, newElement]);
    }
  };

  const handleMouseMove = (e) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    if (!canvas || !ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const updatedElements = [...elements];
    const currentElem = updatedElements[updatedElements.length - 1];

    if (!currentElem) return;

    if (tool === 'pencil' || tool === 'brush') {
      currentElem.points.push({ x, y });
    } else {
      currentElem.end = { x, y };
    }

    setElements(updatedElements);
    drawElementsOnCanvas(updatedElements);
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    // Save history point
    setHistory([]);
    syncWhiteboard(elements);
  };

  const syncWhiteboard = (newElements) => {
    if (socket && meetingDetails) {
      socket.emit('whiteboard-draw', {
        meetingId: meetingDetails.meetingId,
        elements: newElements,
      });
      // Emit DB auto-save request
      socket.emit('whiteboard-save', {
        meetingId: meetingDetails.meetingId,
        elements: newElements,
      });
    }
  };

  const undo = () => {
    if (elements.length === 0) return;
    const popped = elements[elements.length - 1];
    const newElements = elements.slice(0, -1);
    setElements(newElements);
    setHistory([...history, popped]);
    drawElementsOnCanvas(newElements);
    syncWhiteboard(newElements);
  };

  const redo = () => {
    if (history.length === 0) return;
    const nextElem = history[history.length - 1];
    const newHistory = history.slice(0, -1);
    const newElements = [...elements, nextElem];
    setElements(newElements);
    setHistory(newHistory);
    drawElementsOnCanvas(newElements);
    syncWhiteboard(newElements);
  };

  const clearCanvasLocal = () => {
    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setElements([]);
    setHistory([]);
  };

  const clearWhiteboard = () => {
    clearCanvasLocal();
    if (socket && meetingDetails) {
      socket.emit('whiteboard-clear', { meetingId: meetingDetails.meetingId });
      socket.emit('whiteboard-save', { meetingId: meetingDetails.meetingId, elements: [] });
    }
  };

  const exportPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Create a temporary canvas with a white background for rendering exports
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');

    // Fill white background
    tempCtx.fillStyle = '#FFFFFF';
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

    // Draw the main canvas content
    tempCtx.drawImage(canvas, 0, 0);

    const image = tempCanvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `connectsphere-whiteboard-${meetingDetails?.meetingId || 'export'}.png`;
    link.href = image;
    link.click();
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl glass-card">
      {/* Tool panel */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-200/50 p-3 dark:border-slate-800/50">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'pencil', icon: FaPencilAlt, label: 'Pen' },
            { id: 'brush', icon: FaPaintBrush, label: 'Brush' },
            { id: 'text', icon: FaFont, label: 'Text' },
            { id: 'rectangle', icon: FaSquare, label: 'Rectangle' },
            { id: 'circle', icon: FaCircle, label: 'Circle' },
            { id: 'arrow', icon: FaArrowRight, label: 'Arrow' },
            { id: 'line', icon: FaMinus, label: 'Line' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTool(t.id)}
              className={`rounded-lg p-2.5 transition-all duration-200 ${
                tool === t.id
                  ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
              title={t.label}
            >
              <t.icon className="h-4 w-4" />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {/* Stroke Width */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">Size</span>
            <input
              type="range"
              min="1"
              max="20"
              value={strokeWidth}
              onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
              className="h-1 w-20 cursor-pointer rounded-lg bg-slate-200 accent-primary-500 dark:bg-slate-700"
            />
          </div>

          {/* Color Picker */}
          <div className="flex items-center gap-1.5">
            {['#8b5cf6', '#ef4444', '#10b981', '#3b82f6', '#f59e0b', '#000000', '#ffffff'].map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                style={{ backgroundColor: c }}
                className={`h-5 w-5 rounded-full border border-slate-200/50 transition-all hover:scale-110 dark:border-slate-800/50 ${
                  color === c ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-slate-900' : ''
                }`}
              />
            ))}
          </div>

          {/* History Operations */}
          <div className="flex items-center gap-1 border-l border-slate-200/50 pl-3 dark:border-slate-800/50">
            <button
              onClick={undo}
              disabled={elements.length === 0}
              className="rounded-lg p-2 hover:bg-slate-100 text-slate-600 dark:text-slate-300 disabled:opacity-40 dark:hover:bg-slate-800"
              title="Undo"
            >
              <FaUndo className="h-4 w-4" />
            </button>
            <button
              onClick={redo}
              disabled={history.length === 0}
              className="rounded-lg p-2 hover:bg-slate-100 text-slate-600 dark:text-slate-300 disabled:opacity-40 dark:hover:bg-slate-800"
              title="Redo"
            >
              <FaRedo className="h-4 w-4" />
            </button>
            <button
              onClick={clearWhiteboard}
              className="rounded-lg p-2 hover:bg-red-50 text-red-500 dark:hover:bg-red-950/20"
              title="Clear Canvas"
            >
              <FaTrash className="h-4 w-4" />
            </button>
            <button
              onClick={exportPNG}
              className="rounded-lg p-2 hover:bg-slate-100 text-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Export as PNG"
            >
              <FaDownload className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Drawing canvas body */}
      <div className="relative flex-grow bg-white dark:bg-slate-900 cursor-crosshair">
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="absolute inset-0 block h-full w-full"
        />
      </div>
    </div>
  );
};

export default WhiteboardCanvas;
