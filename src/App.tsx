import { useCallback, useMemo, useRef, useState } from "react";

import {
  ChessboardProvider,
  type ChessboardOptions,
  type PieceDropHandlerArgs,
  type PositionDataType,
} from "react-chessboard";

import DragMenu from "./components/DragMenu";
import BoardArea from "./components/BoardArea";
import ButtonArea from "./components/ButtonArea";
import GridArea from "./components/GridArea";
import { STARTING_POSITION } from "./lib/constants";
import type { GridBoardData } from "./types";

function App() {
  const [turn, setTurn] = useState<"white" | "black" | "none">("none");
  const [position, setPosition] = useState<PositionDataType>(STARTING_POSITION);
  const [orientation, setOrientation] = useState<"white" | "black">("white");
  const [highlightedSquares, setHighlightedSquares] = useState<Set<string>>(
    new Set(),
  );

  const [gridBoards, setGridBoards] = useState<GridBoardData[]>([]);

  const snapshotRef = useRef<HTMLDivElement>(null);

  const removePiece = useCallback((square: string) => {
    setPosition((current) => {
      const next = { ...current };
      delete next[square];
      return next;
    });
  }, []);

  const handlePieceDrop = useCallback(
    ({ piece, sourceSquare, targetSquare }: PieceDropHandlerArgs) => {
      if (!targetSquare) {
        if (!piece.isSparePiece) {
          removePiece(sourceSquare);
        }

        return true;
      }

      setPosition((current) => {
        const next = { ...current };

        if (!piece.isSparePiece) {
          delete next[sourceSquare];
        }

        next[targetSquare] = { pieceType: piece.pieceType };
        return next;
      });

      return true;
    },
    [removePiece],
  );

  const handleAddGridBoard = useCallback(() => {
    if (gridBoards.length >= 12) return;
    setGridBoards((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        position: JSON.parse(JSON.stringify(position)),
        orientation,
        turn,
        highlightedSquares: Array.from(highlightedSquares),
      },
    ]);
  }, [gridBoards.length, position, orientation, turn, highlightedSquares]);

  const boardOptions = useMemo<ChessboardOptions>(
    () => ({
      id: "snapshot-board",
      position,
      boardOrientation: orientation,
      onPieceDrop: handlePieceDrop,
      onSquareClick: ({ square }) => {
        setHighlightedSquares((current) => {
          const next = new Set(current);
          if (next.has(square)) {
            next.delete(square);
          } else {
            next.add(square);
          }
          return next;
        });
      },
      onSquareRightClick: ({ square }) => removePiece(square),
      allowDragging: true,
      allowDragOffBoard: true,
      showAnimations: false,
      showNotation: false,
      boardStyle: { border: "6px solid black" },
      lightSquareStyle: { backgroundColor: "#FFFFFF" },
      darkSquareStyle: { backgroundColor: "#D3D3D3" },
      squareStyles: Object.fromEntries(
        Array.from(highlightedSquares).map((square) => [
          square,
          { border: "4px solid black" },
        ]),
      ),
    }),
    [handlePieceDrop, orientation, position, removePiece, highlightedSquares],
  );

  return (
    <>
      <ChessboardProvider options={boardOptions}>
        <main className="font-primary p-3 text-white antialiased sm:p-3 md:p-4 lg:p-4 xl:p-5 2xl:p-6 pb-0">
          <div className="container mx-auto flex flex-col gap-3 sm:gap-3 md:gap-4 lg:grid lg:grid-cols-6 lg:gap-4 xl:gap-5 2xl:gap-6">
            {/* Drag and Drop pieces */}
            <DragMenu />

            {/* Chessboard Area */}
            <BoardArea snapshotRef={snapshotRef} turn={turn} />

            {/* Instructions and Buttons  */}
            <ButtonArea
              turn={turn}
              setTurn={setTurn}
              snapshotRef={snapshotRef}
              setOrientation={setOrientation}
              setPosition={setPosition}
              onAddGridBoard={handleAddGridBoard}
              gridIsFull={gridBoards.length >= 12}
            />
          </div>
        </main>
      </ChessboardProvider>

      <main className="font-primary p-3 text-white antialiased sm:p-3 md:p-4 lg:p-4 xl:p-5 2xl:p-6 pt-0">
        <div className="container mx-auto">
          <GridArea gridBoards={gridBoards} setGridBoards={setGridBoards} />
        </div>
      </main>
    </>
  );
}

export default App;
