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
    <div className="flex flex-col gap-4 mt-8 bg-neutral-800 p-4">
      <div className="flex justify-between items-center px-4">
        <h2 className="text-xl sm:text-2xl font-bold">A4 Grid Configuration ({gridBoards.length}/12)</h2>
        <button
          type="button"
          className="transition-default flex items-center justify-between gap-2 bg-white/10 px-[1em] py-[0.5em] text-white hover:bg-white/20 disabled:pointer-events-none disabled:opacity-50"
          onClick={exportGridPng}
          disabled={isExporting || gridBoards.length === 0}
        >
          {isExporting ? "Rendering…" : "Export Grid JPEG"} <FiDownload className="text-[1.1em]" />
        </button>
      </div>

      <div className="flex justify-center overflow-auto p-4">
        {/* A4 container (210mm x 297mm) */}
        <div
          ref={gridRef}
          className="bg-white text-black shrink-0 relative"
          style={{
            width: "210mm",
            height: "297mm",
            padding: "10mm",
          }}
        >
          <div className="w-full h-full grid grid-cols-3 grid-rows-4 gap-4 content-center">
            {gridBoards.map((board) => (
              <div
                key={board.id}
                draggable
                onDragStart={(e) => handleDragStart(e, board.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, board.id)}
                className="relative border-2 border-transparent hover:border-blue-500 cursor-move transition-colors flex flex-col justify-center items-center aspect-square h-auto group w-full"
              >
                <button
                  type="button"
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 z-10 transition-opacity shadow-sm"
                  onClick={() => removeBoard(board.id)}
                  title="Remove from grid"
                >
                  ×
                </button>
                <GridBoardItem board={board} />
              </div>
            ))}

            {/* Empty slots placeholders */}
            {Array.from({ length: Math.max(0, 12 - gridBoards.length) }).map((_, i) => (
              <div key={`empty-${i}`} className="border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 aspect-square w-full bg-gray-50">
                <span className="text-sm">Empty Slot</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GridArea;

