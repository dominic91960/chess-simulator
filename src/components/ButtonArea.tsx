import { useState } from "react";

import { FiTrash, FiPlus } from "react-icons/fi";
import { TbTransferVertical } from "react-icons/tb";
import { FiDownload } from "react-icons/fi";

import { toJpeg } from "html-to-image";
import type { PositionDataType } from "react-chessboard";
import TurnIndicatorSelect from "./TurnIndicatorSelect";

interface ButtonAreaProps {
  turn: "white" | "black" | "none";
  setTurn: React.Dispatch<React.SetStateAction<"white" | "black" | "none">>;
  snapshotRef: React.RefObject<HTMLDivElement | null>;
  setOrientation: React.Dispatch<React.SetStateAction<"white" | "black">>;
  setPosition: React.Dispatch<React.SetStateAction<PositionDataType>>;
  onAddGridBoard: () => void;
  gridIsFull: boolean;
}

const ButtonArea: React.FC<ButtonAreaProps> = ({
  turn,
  setTurn,
  snapshotRef,
  setOrientation,
  setPosition,
  onAddGridBoard,
  gridIsFull,
}) => {
  const [isExporting, setIsExporting] = useState(false);

  const exportPng = async () => {
    const node = snapshotRef.current;
    if (!node || isExporting) return;

    setIsExporting(true);

    try {
      await document.fonts.ready;

      const dataUrl = await toJpeg(node, {
        pixelRatio: 4,
        cacheBust: true,
        backgroundColor: "#262626 ",
      });

      const link = document.createElement("a");
      link.download = `chess-position-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <aside className="sticky top-3 flex flex-col gap-2 sm:top-3 md:top-4 lg:top-4 lg:h-fit xl:top-5 2xl:top-6">
      {/* Turn Select */}
      <TurnIndicatorSelect turn={turn} setTurn={setTurn} />

      <div className="flex flex-col gap-2 bg-neutral-800 p-2">
        {/* Add to Grid Button */}
        <button
          type="button"
          className="transition-default flex w-full items-center justify-between bg-blue-600/80 px-[1em] py-[0.5em] text-white hover:bg-blue-600 disabled:opacity-50"
          onClick={onAddGridBoard}
          disabled={gridIsFull}
        >
          {gridIsFull ? "Grid Full" : "Add to Grid"} <FiPlus className="text-[1.2em]" />
        </button>

        {/* Clear Button */}
        <button
          type="button"
          className="transition-default flex w-full items-center justify-between bg-white/10 px-[1em] py-[0.5em] text-white hover:bg-white/20"
          onClick={() => setPosition({})}
        >
          Clear Board <FiTrash className="text-[1.1em]" />
        </button>

        {/* Flip Button */}
        <button
          type="button"
          className="transition-default flex w-full items-center justify-between bg-white/10 px-[1em] py-[0.5em] text-white hover:bg-white/20"
          onClick={() =>
            setOrientation((current) =>
              current === "white" ? "black" : "white",
            )
          }
        >
          Flip Board <TbTransferVertical className="text-[1.2em]" />
        </button>

        {/* Export Button */}
        <button
          type="button"
          className="transition-default flex w-full items-center justify-between bg-white/10 px-[1em] py-[0.5em] text-white hover:bg-white/20 disabled:pointer-events-none disabled:opacity-50"
          onClick={exportPng}
          disabled={isExporting}
        >
          {isExporting ? "Rendering…" : "Export JPEG"}{" "}
          <FiDownload className="text-[1.1em]" />
        </button>
      </div>
    </aside>
  );
};

export default ButtonArea;
