import { useState, useEffect, useCallback, useRef } from "react";

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";
type Position = { x: number; y: number };

const getWeekKey = (): string => {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const weekNumber = Math.ceil(
    ((now.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7
  );
  return `snake-record-${now.getFullYear()}-W${weekNumber}`;
};

const getWeeklyRecord = (): number | null => {
  const record = localStorage.getItem(getWeekKey());
  return record ? parseInt(record, 10) : null;
};

const saveWeeklyRecord = (score: number): void => {
  localStorage.setItem(getWeekKey(), score.toString());
};

export const useSnakeGame = () => {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>("RIGHT");
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [weeklyRecord, setWeeklyRecord] = useState<number | null>(null);
  const [isNewRecord, setIsNewRecord] = useState(false);
  
  const directionRef = useRef<Direction>(direction);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setWeeklyRecord(getWeeklyRecord());
  }, []);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = useCallback((currentSnake: Position[]): Position => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, []);

  const checkCollision = useCallback((head: Position, snakeBody: Position[]): boolean => {
    // Wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true;
    }
    // Self collision (excluding head)
    return snakeBody.slice(1).some(segment => segment.x === head.x && segment.y === head.y);
  }, []);

  const endGame = useCallback((finalScore: number) => {
    setGameOver(true);
    setIsPlaying(false);
    
    const currentRecord = getWeeklyRecord();
    if (currentRecord === null || finalScore > currentRecord) {
      saveWeeklyRecord(finalScore);
      setWeeklyRecord(finalScore);
      setIsNewRecord(true);
    }
  }, []);

  const moveSnake = useCallback(() => {
    setSnake(prevSnake => {
      const head = { ...prevSnake[0] };
      
      switch (directionRef.current) {
        case "UP":
          head.y -= 1;
          break;
        case "DOWN":
          head.y += 1;
          break;
        case "LEFT":
          head.x -= 1;
          break;
        case "RIGHT":
          head.x += 1;
          break;
      }

      const newSnake = [head, ...prevSnake];

      if (checkCollision(head, newSnake)) {
        endGame(score);
        return prevSnake;
      }

      // Check if food is eaten
      if (head.x === food.x && head.y === food.y) {
        setScore(prev => prev + 1);
        setFood(generateFood(newSnake));
        return newSnake; // Don't remove tail (snake grows)
      }

      newSnake.pop(); // Remove tail
      return newSnake;
    });
  }, [food, score, checkCollision, endGame, generateFood]);

  useEffect(() => {
    if (isPlaying && !gameOver) {
      gameLoopRef.current = setInterval(moveSnake, INITIAL_SPEED);
    }
    
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [isPlaying, gameOver, moveSnake]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isPlaying || gameOver) return;

    const keyDirectionMap: Record<string, Direction> = {
      ArrowUp: "UP",
      ArrowDown: "DOWN",
      ArrowLeft: "LEFT",
      ArrowRight: "RIGHT",
      w: "UP",
      s: "DOWN",
      a: "LEFT",
      d: "RIGHT",
    };

    const newDirection = keyDirectionMap[e.key];
    if (!newDirection) return;

    // Prevent reversing direction
    const opposites: Record<Direction, Direction> = {
      UP: "DOWN",
      DOWN: "UP",
      LEFT: "RIGHT",
      RIGHT: "LEFT",
    };

    if (opposites[newDirection] !== directionRef.current) {
      setDirection(newDirection);
    }
  }, [isPlaying, gameOver]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const startGame = useCallback(() => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood([{ x: 10, y: 10 }]));
    setDirection("RIGHT");
    setScore(0);
    setGameOver(false);
    setIsNewRecord(false);
    setIsPlaying(true);
  }, [generateFood]);

  const changeDirection = useCallback((newDirection: Direction) => {
    if (!isPlaying || gameOver) return;
    
    const opposites: Record<Direction, Direction> = {
      UP: "DOWN",
      DOWN: "UP",
      LEFT: "RIGHT",
      RIGHT: "LEFT",
    };

    if (opposites[newDirection] !== directionRef.current) {
      setDirection(newDirection);
    }
  }, [isPlaying, gameOver]);

  return {
    snake,
    food,
    score,
    weeklyRecord,
    isPlaying,
    gameOver,
    isNewRecord,
    startGame,
    changeDirection,
    gridSize: GRID_SIZE,
  };
};
