import React from "react";
import { Chessboard } from "react-chessboard";
import type { GridBoardData } from "../types";
import NumberNotations from "./NumberNotations";
import LetterNotations from "./LetterNotations";
import { cn } from "../lib/utils";

const GridBoardItem: React.FC<{ board: GridBoardData }> = ({ board }) => {
  return (
    <div className="relative bg-white p-[0.1em] px-[1.5em] pb-[1.5em] text-[16px] w-full max-w-full">
      <NumberNotations />

      <Chessboard
        options={{
          id: board.id,
          position: board.position,
          boardOrientation: board.orientation,
          allowDragging: false,
          showAnimations: false,
          showNotation: false,
          boardStyle: { border: "1px solid black" },
          lightSquareStyle: { backgroundColor: "#FFFFFF" },
          darkSquareStyle: { backgroundColor: "#D3D3D3" },
          squareStyles: Object.fromEntries(
            Array.from(board.highlightedSquares).map((square) => [
              square,
              { border: "4px solid black" },
            ])
          )
        }}
      />

      {board.turn !== "none" && (
        <div className="absolute top-0 right-0 bottom-0 mt-[0.1em] mb-[1.5em] grid w-[1.5em] grid-cols-1 grid-rows-8 items-center justify-items-center">
          <div
            className={cn(
              "size-[1em] rounded-full border-[3px] border-white bg-black",
              board.turn === "white" && "border-black bg-white",
            )}
          ></div>
        </div>
      )}

      <LetterNotations />
    </div>
  );
};

export default GridBoardItem;

