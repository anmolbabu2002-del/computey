import type React from 'react';
import type { LiveKind } from '../systems';
import { Agent } from './Agent';
import { Digits } from './Digits';
import { Films } from './Films';
import { Gpt } from './Gpt';
import type { LiveProps } from './kit';
import { Maze } from './Maze';
import { Noise } from './Noise';
import { Search } from './Search';
import { Spam } from './Spam';
import { Watch } from './Watch';
/** The screen of each finished app. */
export const LIVE: Record<LiveKind, React.ComponentType<LiveProps>> = { agent: Agent, digits: Digits, films: Films, gpt: Gpt, maze: Maze, noise: Noise, search: Search, spam: Spam, watch: Watch };
