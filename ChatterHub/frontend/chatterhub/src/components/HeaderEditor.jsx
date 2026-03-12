import React, { useRef, useEffect, useState } from "react";
import styles from "./HeaderEditor.module.css";

function HeaderEditor({ initialImage, onSave, onCancel }) {
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [ctx, setCtx] = useState(null);
  const [isReady, setIsReady] = useState(false);

  const [tool, setTool] = useState("brush");
  const [brushSize, setBrushSize] = useState(4);
  const [color, setColor] = useState("#6c63ff");

  const backgroundColor = "#2a2a3d";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = 800;
    canvas.height = 200;

    const context = canvas.getContext("2d");
    context.lineCap = "round";
    context.lineJoin = "round";

    // фон
    context.fillStyle = backgroundColor;
    context.fillRect(0, 0, canvas.width, canvas.height);

    setCtx(context);

    if (initialImage) {
      const img = new Image();
      img.src = initialImage;
      img.onload = () => {
        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        setIsReady(true);
      };
      img.onerror = () => {
        console.error("❌ Не удалось загрузить изображение");
        setIsReady(true);
      };
    } else {
      setIsReady(true);
    }
  }, [initialImage]);

  const getMousePos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e) => {
    if (!ctx || !isReady) return;
    setDrawing(true);

    const { x, y } = getMousePos(e);

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!drawing || !ctx || !isReady) return;

    const { x, y } = getMousePos(e);

    ctx.lineWidth = brushSize;
    ctx.globalCompositeOperation = "source-over";

    if (tool === "brush") {
      ctx.strokeStyle = color;
    } else if (tool === "eraser") {
      ctx.strokeStyle = backgroundColor;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setDrawing(false);
    if (ctx) ctx.closePath();
  };

  const clearCanvas = () => {
    if (!ctx) return;

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");
    onSave(dataUrl);
  };

  return (
    <div className={styles.editorOverlay}>
      <div className={styles.editorContainer}>
        <h3 className={styles.title}>Нарисуйте шапку профиля</h3>

        <div className={styles.toolbar}>
          <button
            onClick={() => setTool("brush")}
            className={tool === "brush" ? styles.activeTool : ""}
          >
            Кисть
          </button>

          <button
            onClick={() => setTool("eraser")}
            className={tool === "eraser" ? styles.activeTool : ""}
          >
            Ластик
          </button>

          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            disabled={tool === "eraser"}
          />

          <input
            type="range"
            min="2"
            max="40"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
          />

          <button onClick={clearCanvas}>Очистить всё</button>
        </div>

        <canvas
          ref={canvasRef}
          className={styles.canvas}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
        />

        <div className={styles.buttons}>
          <button onClick={handleSave} className={styles.saveBtn}>
            Сохранить
          </button>
          <button onClick={onCancel} className={styles.cancelBtn}>
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
}

export default HeaderEditor;