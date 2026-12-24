// Where a launcher finds the kernel: `createKernel`, of type
// `CreateKernel` (next/kernel/interface.ts). The acceptance stream's
// terminal entry, next/launch/terminal.ts, loads this file by path.
//
// The kernel is the machine (next/kernel/machine.ts). Nothing here reads
// the environment.

import type { CreateKernel } from "./interface.js";
import { createMachine } from "./machine.js";

export const createKernel: CreateKernel = () => createMachine();
