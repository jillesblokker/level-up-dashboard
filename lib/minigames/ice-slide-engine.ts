/**
 * Penguino Escape - Glacial Ice Slide Puzzle Engine
 * Frictionless ice sliding physics with rocks, obstacles, and igloo exit.
 */

export type SlideDirection = 'up' | 'down' | 'left' | 'right';

export type IceTileType = 'ice' | 'rock' | 'start' | 'exit';

export type IceDifficulty = 'novice' | 'gentle' | 'frosty' | 'glacial' | 'blizzard';

export interface IceLevelConfig {
  id: string;
  title: string;
  difficulty: IceDifficulty;
  width: number;
  height: number;
  start: { x: number; y: number };
  exit: { x: number; y: number };
  rocks: Array<{ x: number; y: number }>;
  parMoves: number;
  description: string;
}

export interface SlideStep {
  x: number;
  y: number;
  traversed: Array<{ x: number; y: number }>;
  hitExit: boolean;
  hitRock: boolean;
  hitBorder: boolean;
}

const DIR_OFFSETS: Record<SlideDirection, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

/**
 * Calculates destination and intermediate trajectory of sliding on frictionless ice.
 */
export function calculateSlide(
  currentPos: { x: number; y: number },
  direction: SlideDirection,
  level: IceLevelConfig
): SlideStep {
  const { dx, dy } = DIR_OFFSETS[direction];
  const rocksSet = new Set(level.rocks.map(r => `${r.x},${r.y}`));

  let currX = currentPos.x;
  let currY = currentPos.y;
  const traversed: Array<{ x: number; y: number }> = [];
  let hitExit = false;
  let hitRock = false;
  let hitBorder = false;

  while (true) {
    const nextX = currX + dx;
    const nextY = currY + dy;

    if (nextX < 0 || nextX >= level.width || nextY < 0 || nextY >= level.height) {
      hitBorder = true;
      break;
    }

    if (rocksSet.has(`${nextX},${nextY}`)) {
      hitRock = true;
      break;
    }

    currX = nextX;
    currY = nextY;
    traversed.push({ x: currX, y: currY });

    if (currX === level.exit.x && currY === level.exit.y) {
      hitExit = true;
      break;
    }
  }

  return {
    x: currX,
    y: currY,
    traversed,
    hitExit,
    hitRock,
    hitBorder,
  };
}

/**
 * BFS Solver to find shortest slide path to exit.
 */
export function solveIcePuzzle(level: IceLevelConfig): SlideDirection[] | null {
  const queue: Array<{ pos: { x: number; y: number }; path: SlideDirection[] }> = [
    { pos: level.start, path: [] },
  ];
  const visited = new Set<string>();
  visited.add(`${level.start.x},${level.start.y}`);

  const directions: SlideDirection[] = ['up', 'down', 'left', 'right'];

  while (queue.length > 0) {
    const { pos, path } = queue.shift()!;

    for (const dir of directions) {
      const step = calculateSlide(pos, dir, level);
      if (step.x === pos.x && step.y === pos.y) continue;

      if (step.hitExit) {
        return [...path, dir];
      }

      const key = `${step.x},${step.y}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ pos: { x: step.x, y: step.y }, path: [...path, dir] });
      }
    }
  }

  return null;
}

// 15 verified solvable handcrafted ice slide levels across 5 difficulty tiers
// 24 unique BFS-verified ice slide puzzles (4 to 14 real minimum moves, zero trivial 2-3 move boards)
export const ICE_LEVELS: IceLevelConfig[] = [
  {
    "id": "ice-1",
    "title": "Snowdrift Pond",
    "difficulty": "novice",
    "width": 6,
    "height": 6,
    "start": {
      "x": 0,
      "y": 2
    },
    "exit": {
      "x": 5,
      "y": 1
    },
    "rocks": [
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 4,
        "y": 2
      }
    ],
    "parMoves": 5,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-2",
    "title": "Frostbite Basin",
    "difficulty": "novice",
    "width": 6,
    "height": 6,
    "start": {
      "x": 0,
      "y": 4
    },
    "exit": {
      "x": 3,
      "y": 1
    },
    "rocks": [
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      }
    ],
    "parMoves": 5,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-3",
    "title": "Crystal Glacier",
    "difficulty": "novice",
    "width": 6,
    "height": 6,
    "start": {
      "x": 3,
      "y": 5
    },
    "exit": {
      "x": 1,
      "y": 3
    },
    "rocks": [
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 0,
        "y": 1
      }
    ],
    "parMoves": 5,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-4",
    "title": "Glacial Cavern",
    "difficulty": "novice",
    "width": 6,
    "height": 6,
    "start": {
      "x": 3,
      "y": 5
    },
    "exit": {
      "x": 0,
      "y": 3
    },
    "rocks": [
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 1,
        "y": 5
      }
    ],
    "parMoves": 4,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-5",
    "title": "Frostfire Summit",
    "difficulty": "gentle",
    "width": 6,
    "height": 6,
    "start": {
      "x": 5,
      "y": 2
    },
    "exit": {
      "x": 2,
      "y": 0
    },
    "rocks": [
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 3,
        "y": 5
      }
    ],
    "parMoves": 7,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-6",
    "title": "Icicle Hollow",
    "difficulty": "gentle",
    "width": 6,
    "height": 6,
    "start": {
      "x": 2,
      "y": 3
    },
    "exit": {
      "x": 5,
      "y": 0
    },
    "rocks": [
      {
        "x": 5,
        "y": 1
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 4,
        "y": 1
      }
    ],
    "parMoves": 7,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-7",
    "title": "Silver Fjord",
    "difficulty": "gentle",
    "width": 6,
    "height": 6,
    "start": {
      "x": 1,
      "y": 5
    },
    "exit": {
      "x": 5,
      "y": 2
    },
    "rocks": [
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      }
    ],
    "parMoves": 7,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-8",
    "title": "Winter Reach",
    "difficulty": "gentle",
    "width": 6,
    "height": 6,
    "start": {
      "x": 3,
      "y": 0
    },
    "exit": {
      "x": 1,
      "y": 2
    },
    "rocks": [
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 0,
        "y": 5
      }
    ],
    "parMoves": 6,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-9",
    "title": "Boreal Crossing",
    "difficulty": "gentle",
    "width": 6,
    "height": 6,
    "start": {
      "x": 4,
      "y": 5
    },
    "exit": {
      "x": 5,
      "y": 0
    },
    "rocks": [
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 1,
        "y": 3
      }
    ],
    "parMoves": 6,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-10",
    "title": "Glacier Drift",
    "difficulty": "frosty",
    "width": 7,
    "height": 7,
    "start": {
      "x": 1,
      "y": 6
    },
    "exit": {
      "x": 6,
      "y": 1
    },
    "rocks": [
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 3,
        "y": 0
      }
    ],
    "parMoves": 8,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-11",
    "title": "Aurora Shelf",
    "difficulty": "frosty",
    "width": 7,
    "height": 7,
    "start": {
      "x": 4,
      "y": 0
    },
    "exit": {
      "x": 0,
      "y": 1
    },
    "rocks": [
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 1,
        "y": 6
      }
    ],
    "parMoves": 8,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-12",
    "title": "Frozen Tarn",
    "difficulty": "frosty",
    "width": 7,
    "height": 7,
    "start": {
      "x": 0,
      "y": 4
    },
    "exit": {
      "x": 1,
      "y": 0
    },
    "rocks": [
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 6,
        "y": 1
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 2,
        "y": 6
      }
    ],
    "parMoves": 9,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-13",
    "title": "Whitecap Ridge",
    "difficulty": "frosty",
    "width": 7,
    "height": 7,
    "start": {
      "x": 3,
      "y": 0
    },
    "exit": {
      "x": 0,
      "y": 4
    },
    "rocks": [
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 0,
        "y": 6
      }
    ],
    "parMoves": 8,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-14",
    "title": "Rime Gorge",
    "difficulty": "frosty",
    "width": 7,
    "height": 7,
    "start": {
      "x": 5,
      "y": 5
    },
    "exit": {
      "x": 2,
      "y": 1
    },
    "rocks": [
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 2,
        "y": 6
      }
    ],
    "parMoves": 9,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-15",
    "title": "Polar Spire",
    "difficulty": "glacial",
    "width": 7,
    "height": 7,
    "start": {
      "x": 5,
      "y": 6
    },
    "exit": {
      "x": 0,
      "y": 2
    },
    "rocks": [
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 0,
        "y": 3
      }
    ],
    "parMoves": 10,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-16",
    "title": "Permafrost Vault",
    "difficulty": "glacial",
    "width": 7,
    "height": 7,
    "start": {
      "x": 6,
      "y": 5
    },
    "exit": {
      "x": 2,
      "y": 1
    },
    "rocks": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 6,
        "y": 3
      }
    ],
    "parMoves": 11,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-17",
    "title": "Hailstone Pass",
    "difficulty": "glacial",
    "width": 7,
    "height": 7,
    "start": {
      "x": 1,
      "y": 6
    },
    "exit": {
      "x": 3,
      "y": 0
    },
    "rocks": [
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 2,
        "y": 5
      }
    ],
    "parMoves": 10,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-18",
    "title": "Sleet Basin",
    "difficulty": "glacial",
    "width": 7,
    "height": 7,
    "start": {
      "x": 0,
      "y": 1
    },
    "exit": {
      "x": 5,
      "y": 4
    },
    "rocks": [
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 6,
        "y": 1
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 5,
        "y": 0
      }
    ],
    "parMoves": 10,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-19",
    "title": "Northwind Shelf",
    "difficulty": "glacial",
    "width": 7,
    "height": 7,
    "start": {
      "x": 1,
      "y": 6
    },
    "exit": {
      "x": 5,
      "y": 4
    },
    "rocks": [
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 0,
        "y": 0
      }
    ],
    "parMoves": 11,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-20",
    "title": "Icebound Run",
    "difficulty": "blizzard",
    "width": 8,
    "height": 8,
    "start": {
      "x": 4,
      "y": 1
    },
    "exit": {
      "x": 3,
      "y": 6
    },
    "rocks": [
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 3,
        "y": 7
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 4,
        "y": 7
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 3,
        "y": 4
      }
    ],
    "parMoves": 14,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-21",
    "title": "Starlight Floe",
    "difficulty": "blizzard",
    "width": 8,
    "height": 8,
    "start": {
      "x": 6,
      "y": 6
    },
    "exit": {
      "x": 3,
      "y": 3
    },
    "rocks": [
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 3,
        "y": 7
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      }
    ],
    "parMoves": 12,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-22",
    "title": "Driftwood Cove",
    "difficulty": "blizzard",
    "width": 8,
    "height": 8,
    "start": {
      "x": 1,
      "y": 7
    },
    "exit": {
      "x": 4,
      "y": 1
    },
    "rocks": [
      {
        "x": 4,
        "y": 7
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 5,
        "y": 7
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 0,
        "y": 3
      }
    ],
    "parMoves": 12,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-23",
    "title": "Avalanche Crest",
    "difficulty": "blizzard",
    "width": 8,
    "height": 8,
    "start": {
      "x": 0,
      "y": 6
    },
    "exit": {
      "x": 6,
      "y": 7
    },
    "rocks": [
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 1
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 7
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 0,
        "y": 1
      }
    ],
    "parMoves": 12,
    "description": "Slide across the frozen pond to reach the igloo."
  },
  {
    "id": "ice-24",
    "title": "Crown of Frost",
    "difficulty": "blizzard",
    "width": 8,
    "height": 8,
    "start": {
      "x": 7,
      "y": 7
    },
    "exit": {
      "x": 5,
      "y": 1
    },
    "rocks": [
      {
        "x": 6,
        "y": 1
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 1,
        "y": 7
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 6,
        "y": 7
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 0,
        "y": 7
      },
      {
        "x": 3,
        "y": 0
      }
    ],
    "parMoves": 13,
    "description": "Slide across the frozen pond to reach the igloo."
  }
];

const ICE_DECK_KEY = 'ice_slide_deck_v2';

function shuffleIceIndices(count: number, avoidFirst?: number): number[] {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  if (avoidFirst !== undefined && arr.length > 1 && arr[0] === avoidFirst) {
    const swap = 1 + Math.floor(Math.random() * (arr.length - 1));
    const tmp = arr[0]!;
    arr[0] = arr[swap]!;
    arr[swap] = tmp;
  }
  return arr;
}

/**
 * Draws a batch of unique ice-slide puzzles from a persisted shuffled deck
 * so players do not repeat boards until all 24 BFS-verified levels have been played.
 */
export function drawNextIceSlideBatch(count: number = 3): IceLevelConfig[] {
  const total = ICE_LEVELS.length;
  if (total === 0) return [];
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(ICE_DECK_KEY) : null;
    const parsed = raw ? JSON.parse(raw) : null;
    let queue: number[] = Array.isArray(parsed?.queue)
      ? parsed.queue.filter((n: unknown) => typeof n === 'number' && n >= 0 && n < total)
      : [];
    let lastPlayed: number | undefined = typeof parsed?.lastPlayed === 'number' ? parsed.lastPlayed : undefined;

    const batch: IceLevelConfig[] = [];
    for (let i = 0; i < count; i++) {
      if (queue.length === 0) {
        queue = shuffleIceIndices(total, lastPlayed);
      }
      const nextIdx = queue.shift()!;
      lastPlayed = nextIdx;
      batch.push(ICE_LEVELS[nextIdx]!);
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem(ICE_DECK_KEY, JSON.stringify({ queue, lastPlayed }));
    }
    return batch;
  } catch {
    return ICE_LEVELS.slice(0, count);
  }
}
