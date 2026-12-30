export interface LabyrinthPlank {
  id: string;
  row: number;
  col: number;
  length: number;
  orientation: 'horizontal' | 'vertical';
  isTarget: boolean;
  color: string;
  label: string;
}

export interface LabyrinthPuzzle {
  id: number;
  minMoves: number;
  planks: LabyrinthPlank[];
}

// 24 unique 6x6 Plank Labyrinth puzzles, every one mathematically BFS-verified for:
// - zero overlapping planks
// - zero out-of-bounds planks
// - 100% solvability (exact minimum moves ranging from 5 to 27)
export const PLANK_LABYRINTH_PUZZLES: LabyrinthPuzzle[] = [
  {
    "id": 1,
    "minMoves": 5,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 2,
        "col": 0,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 3,
        "col": 3,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 1,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 0,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 1,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 4,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 0,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 5,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 1,
        "col": 4,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 1,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 3,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      }
    ]
  },
  {
    "id": 2,
    "minMoves": 6,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 4,
        "col": 0,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 0,
        "col": 1,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 0,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 5,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 1,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 3,
        "col": 1,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 5,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 0,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 3,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 3,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 1,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      },
      {
        "id": "b12",
        "row": 1,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "L"
      }
    ]
  },
  {
    "id": 3,
    "minMoves": 6,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 3,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 5,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 4,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 1,
        "col": 4,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 0,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 1,
        "col": 5,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 1,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 5,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      }
    ]
  },
  {
    "id": 4,
    "minMoves": 5,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 3,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 3,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 2,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 5,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 1,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 1,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 2,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 5,
        "col": 3,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 0,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 0,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      },
      {
        "id": "b12",
        "row": 0,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "L"
      }
    ]
  },
  {
    "id": 5,
    "minMoves": 10,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 1,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 0,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 1,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 4,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 3,
        "col": 2,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 3,
        "col": 1,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 0,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 0,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 4,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 4,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      }
    ]
  },
  {
    "id": 6,
    "minMoves": 8,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 5,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 0,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 3,
        "col": 2,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 1,
        "col": 5,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 0,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 4,
        "col": 3,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 3,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 2,
        "col": 1,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      }
    ]
  },
  {
    "id": 7,
    "minMoves": 8,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 0,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 0,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 2,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 3,
        "col": 0,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 4,
        "col": 2,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 1,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 1,
        "col": 0,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 2,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 0,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 3,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 5,
        "col": 3,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      }
    ]
  },
  {
    "id": 8,
    "minMoves": 9,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 3,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 0,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 1,
        "col": 0,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 0,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 1,
        "col": 3,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 3,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 3,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 5,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 4,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 4,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      }
    ]
  },
  {
    "id": 9,
    "minMoves": 11,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 1,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 4,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 3,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 0,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 4,
        "col": 1,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 0,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 5,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 1,
        "col": 3,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 4,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      }
    ]
  },
  {
    "id": 10,
    "minMoves": 8,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 0,
        "col": 2,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 2,
        "col": 4,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 3,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 4,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 2,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 1,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 5,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 2,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 4,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 5,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 1,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      }
    ]
  },
  {
    "id": 11,
    "minMoves": 14,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 3,
        "col": 5,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 3,
        "col": 2,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 1,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 1,
        "col": 4,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 0,
        "col": 1,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 1,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 0,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 4,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 4,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 0,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      }
    ]
  },
  {
    "id": 12,
    "minMoves": 12,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 3,
        "col": 0,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 2,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 1,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 0,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 5,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 4,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 0,
        "col": 1,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 0,
        "col": 3,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 4,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 1,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      }
    ]
  },
  {
    "id": 13,
    "minMoves": 15,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 0,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 3,
        "col": 1,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 0,
        "col": 5,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 5,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 1,
        "col": 0,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 1,
        "col": 1,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 0,
        "col": 4,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 4,
        "col": 3,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 3,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      }
    ]
  },
  {
    "id": 14,
    "minMoves": 12,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 5,
        "col": 3,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 0,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 2,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 5,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 4,
        "col": 3,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 3,
        "col": 1,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 0,
        "col": 5,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 1,
        "col": 1,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 1,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      }
    ]
  },
  {
    "id": 15,
    "minMoves": 12,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 0,
        "col": 2,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 3,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 0,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 2,
        "col": 4,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 1,
        "col": 1,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 3,
        "col": 3,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 4,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 2,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      }
    ]
  },
  {
    "id": 16,
    "minMoves": 12,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 2,
        "col": 5,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 0,
        "col": 1,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 5,
        "col": 1,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 0,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 4,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 2,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 2,
        "col": 4,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 1,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 2,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 3,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 0,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      }
    ]
  },
  {
    "id": 17,
    "minMoves": 17,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 2,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 4,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 2,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 4,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 4,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 3,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 3,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 0,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 5,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 1,
        "col": 2,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 4,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      },
      {
        "id": "b12",
        "row": 4,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "L"
      }
    ]
  },
  {
    "id": 18,
    "minMoves": 19,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 3,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 0,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 0,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 5,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 0,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 3,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 4,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 1,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 1,
        "col": 5,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 2,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 4,
        "col": 1,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      },
      {
        "id": "b12",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "L"
      }
    ]
  },
  {
    "id": 19,
    "minMoves": 20,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 2,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 0,
        "col": 0,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 0,
        "col": 3,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 3,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 4,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 1,
        "col": 0,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 0,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 0,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 3,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 5,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 5,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      }
    ]
  },
  {
    "id": 20,
    "minMoves": 16,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 1,
        "col": 0,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 3,
        "col": 1,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 0,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 3,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 5,
        "col": 3,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 1,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 0,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 2,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 3,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 5,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      }
    ]
  },
  {
    "id": 21,
    "minMoves": 22,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 3,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 4,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 0,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 0,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 5,
        "col": 3,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 0,
        "col": 3,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 1,
        "col": 5,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 3,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 4,
        "col": 1,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 0,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      }
    ]
  },
  {
    "id": 22,
    "minMoves": 22,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 0,
        "col": 4,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 0,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 2,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 4,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 3,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 4,
        "col": 1,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 3,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 0,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 0,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 3,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      }
    ]
  },
  {
    "id": 23,
    "minMoves": 22,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 4,
        "col": 0,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 3,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 2,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 2,
        "col": 3,
        "length": 3,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 5,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 1,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 0,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 5,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 0,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 1,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 2,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      },
      {
        "id": "b12",
        "row": 0,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "L"
      }
    ]
  },
  {
    "id": 24,
    "minMoves": 27,
    "planks": [
      {
        "id": "target",
        "row": 2,
        "col": 0,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": true,
        "color": "bg-zinc-950 border-red-600/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] text-red-400",
        "label": "Flagship"
      },
      {
        "id": "b1",
        "row": 0,
        "col": 0,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "A"
      },
      {
        "id": "b2",
        "row": 0,
        "col": 3,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "B"
      },
      {
        "id": "b3",
        "row": 2,
        "col": 2,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "C"
      },
      {
        "id": "b4",
        "row": 4,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "D"
      },
      {
        "id": "b5",
        "row": 3,
        "col": 4,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "E"
      },
      {
        "id": "b6",
        "row": 1,
        "col": 1,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "F"
      },
      {
        "id": "b7",
        "row": 5,
        "col": 1,
        "length": 3,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "G"
      },
      {
        "id": "b8",
        "row": 4,
        "col": 4,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "H"
      },
      {
        "id": "b9",
        "row": 1,
        "col": 5,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "I"
      },
      {
        "id": "b10",
        "row": 4,
        "col": 2,
        "length": 2,
        "orientation": "horizontal",
        "isTarget": false,
        "color": "bg-gradient-to-r from-amber-800 to-amber-950 border-amber-700/50",
        "label": "J"
      },
      {
        "id": "b11",
        "row": 1,
        "col": 3,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "K"
      },
      {
        "id": "b12",
        "row": 3,
        "col": 0,
        "length": 2,
        "orientation": "vertical",
        "isTarget": false,
        "color": "bg-gradient-to-b from-amber-800 to-amber-950 border-amber-700/50",
        "label": "L"
      }
    ]
  }
];

const DECK_STORAGE_KEY = 'labyrinth_puzzle_deck_v2';

function shuffleIndices(count: number, avoidFirst?: number): number[] {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  if (avoidFirst !== undefined && arr.length > 1 && arr[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    const tmp = arr[0]!;
    arr[0] = arr[swapIdx]!;
    arr[swapIdx] = tmp;
  }
  return arr;
}

/**
 * Deals the next puzzle index from a persisted shuffled non-repeating deck so players
 * never see the same puzzle twice until all 24 unique surprises have been played.
 */
export function drawNextLabyrinthPuzzleIndex(): number {
  const total = PLANK_LABYRINTH_PUZZLES.length;
  if (total === 0) return 0;

  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(DECK_STORAGE_KEY) : null;
    const parsed = raw ? JSON.parse(raw) : null;
    let queue: number[] = Array.isArray(parsed?.queue)
      ? parsed.queue.filter((n: unknown) => typeof n === 'number' && n >= 0 && n < total)
      : [];
    const lastPlayed: number | undefined = typeof parsed?.lastPlayed === 'number' ? parsed.lastPlayed : undefined;

    if (queue.length === 0) {
      queue = shuffleIndices(total, lastPlayed);
    }

    const nextIndex = queue.shift()!;
    if (typeof window !== 'undefined') {
      localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify({ queue, lastPlayed: nextIndex }));
    }
    return nextIndex;
  } catch {
    return Math.floor(Math.random() * total);
  }
}
