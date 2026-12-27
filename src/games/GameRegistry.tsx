import React from 'react';
import { NativeGameProps, OriginalGameKey } from '../types/game';
import { SnakeGame } from './SnakeGame';
import { Game2048 } from './Game2048';
import { SpaceDefenderGame } from './SpaceDefenderGame';
import { BrickBreakerGame } from './BrickBreakerGame';
import { BlockStackerGame } from './BlockStackerGame';
import { FlappyOrbitGame } from './FlappyOrbitGame';
import { CyberRunnerGame } from './CyberRunnerGame';
import { AimTrainerGame } from './AimTrainerGame';
import { MinesweeperGame } from './MinesweeperGame';
import { PongDuelGame } from './PongDuelGame';
import { Connect4Game } from './Connect4Game';
import { TypingBlitzGame } from './TypingBlitzGame';
import { TicTacToeGame } from './TicTacToeGame';

export const NATIVE_GAME_COMPONENTS: Record<OriginalGameKey, React.FC<NativeGameProps>> = {
  'neon-snake': SnakeGame,
  '2048-volt': Game2048,
  'space-swarm': SpaceDefenderGame,
  'brick-pulse': BrickBreakerGame,
  'block-stacker': BlockStackerGame,
  'flappy-orbit': FlappyOrbitGame,
  'cyber-runner': CyberRunnerGame,
  'aim-pulse': AimTrainerGame,
  minesweeper: MinesweeperGame,
  'pong-duel': PongDuelGame,
  'connect-4': Connect4Game,
  'typing-blitz': TypingBlitzGame,
  'tic-tac-toe': TicTacToeGame,
};
