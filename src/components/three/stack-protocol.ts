import type {
  StackScene,
  StackSceneSettings,
} from "@/components/three/stack-scene";

/**
 * What the page and the stack worker say to each other. Kept apart from both
 * sides so the page never bundles three.js just to know the messages.
 */

/** Pixels of the lettering on the edge of each slab. */
export const LABEL_SIZE = { width: 1536, height: 128 } as const;

type Command = Exclude<keyof StackScene, "dispose">;

export type StackCommand = {
  [Name in Command]: {
    readonly call: Name;
    readonly value: Parameters<StackScene[Name]>[0];
  };
}[Command];

export type StackRequest =
  | {
      readonly call: "start";
      readonly canvas: OffscreenCanvas;
      readonly settings: StackSceneSettings;
    }
  | StackCommand;

export type StackReply =
  | { readonly event: "ready" | "failed" }
  | { readonly event: "select"; readonly value: number }
  | { readonly event: "cursor"; readonly value: string };

export function runCommand(scene: StackScene, command: StackCommand) {
  // The union above pairs every name with its own argument type.
  (scene[command.call] as (value: unknown) => void)(command.value);
}
