import React, { useRef, useState } from "react";
import { FiDownload } from "react-icons/fi";
import { toJpeg } from "html-to-image";
import GridBoardItem from "./GridBoardItem";
import type { GridBoardData } from "../types";

interface GridAreaProps {
  gridBoards: GridBoardData[];
  setGridBoards: React.Dispatch<React.SetStateAction<GridBoardData[]>>;
}

const GridArea: React.FC<GridAreaProps> = ({ gridBoards, setGridBoards }) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const exportGridPng = async () => {
    if (!gridRef.current || isExporting) return;
    setIsExporting(true);
    try {
      await document.fonts.ready;
      const dataUrl = await toJpeg(gridRef.current, {
        pixelRatio: 4,
        cacheBust: true,
        backgroundColor: "#FFFFFF",
      });
      const link = document.createElement("a");
      link.download = `chess-grid-${Date.now()}.jpg`;
      link.href = dataUrl;
      link.click();
    } finally {
      setIsExporting(false);
    }
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) return;

    setGridBoards((prev) => {
      const draggedIdx = prev.findIndex((b) => b.id === draggedId);
      const targetIdx = prev.findIndex((b) => b.id === targetId);
      if (draggedIdx === -1 || targetIdx === -1) return prev;

      const newBoards = [...prev];
      const temp = newBoards[draggedIdx];
      newBoards[draggedIdx] = newBoards[targetIdx];
      newBoards[targetIdx] = temp;
      return newBoards;
    });
    setDraggedId(null);
  };

  const removeBoard = (id: string) => {
    setGridBoards((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <div className="mt-8 flex flex-col gap-4 bg-neutral-800 p-4">
      <div className="flex items-center justify-between px-4">
        <h2 className="text-xl font-bold sm:text-2xl">
          A4 Grid Configuration ({gridBoards.length}/12)
        </h2>
        <button
          type="button"
          className="transition-default flex items-center justify-between gap-2 bg-white/10 px-[1em] py-[0.5em] text-white hover:bg-white/20 disabled:pointer-events-none disabled:opacity-50"
          onClick={exportGridPng}
          disabled={isExporting || gridBoards.length === 0}
        >
          {isExporting ? "Rendering…" : "Export Grid JPEG"}{" "}
          <FiDownload className="text-[1.1em]" />
        </button>
      </div>

      <div className="flex w-full justify-center overflow-auto p-4">
        {/* A4 container (210mm x 297mm) */}
        <div
          ref={gridRef}
          className="relative flex shrink-0 flex-col gap-[0.5em] bg-white text-black"
          style={{
            width: "210mm",
            height: "297mm",
            padding: "10mm",
          }}
        >
          <p
            contentEditable
            suppressContentEditableWarning
            className="font-sinhala w-full max-w-full cursor-text text-center text-[1.5em] font-bold wrap-break-word outline-blue-500 hover:bg-blue-100 hover:outline-1 focus:outline-1"
          >
            Add Your Title Here
          </p>
          <div className="grid w-full grow grid-cols-3 grid-rows-4">
            {gridBoards.map((board, i) => (
              <div
                key={board.id}
                draggable
                onDragStart={(e) => handleDragStart(e, board.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, board.id)}
                className="group relative flex cursor-grab flex-col items-start gap-[0.3em] border-2 border-transparent transition-colors hover:border-blue-500"
              >
                <input
                  title="Edit Label"
                  defaultValue={`[${String(i + 1).padStart(2, "0")}]`}
                  className="w-full max-w-full leading-[1em] font-bold outline-blue-500 hover:bg-blue-100 hover:outline-1 focus:outline-1"
                />

                <button
                  type="button"
                  className="absolute -top-2 -right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white opacity-0 shadow-sm transition-opacity group-hover:opacity-100"
                  onClick={() => removeBoard(board.id)}
                  title="Remove from grid"
                >
                  ×
                </button>

                <div className="pointer-events-none aspect-1000/933 w-full">
                  <GridBoardItem board={board} />
                </div>
              </div>
            ))}

            {/* Empty slots placeholders */}
            {Array.from({ length: Math.max(0, 12 - gridBoards.length) }).map(
              (_, i) => (
                <div
                  key={`empty-${i}`}
                  className="flex w-full items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 text-gray-400"
                >
                  <span className="text-sm">Empty Slot</span>
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GridArea;
