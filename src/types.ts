import type { PositionDataType } from "react-chessboard";

export interface GridBoardData {
  id: string;
  position: PositionDataType;
  orientation: "white" | "black";
  turn: "white" | "black" | "none";
  highlightedSquares: string[];
}

