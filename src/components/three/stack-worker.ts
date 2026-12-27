import {
  runCommand,
  type StackReply,
  type StackRequest,
} from "@/components/three/stack-protocol";
import {
  createStackScene,
  type StackScene,
} from "@/components/three/stack-scene";

/**
 * Runs the stack away from the page. Compiling its shaders blocks a thread for
 * a second or more; here that is never the thread that answers the visitor.
 */
const reply = (message: StackReply) => self.postMessage(message);
let scene: StackScene | null = null;

self.onmessage = ({ data }: MessageEvent<StackRequest>) => {
  if (data.call !== "start") {
    if (scene) runCommand(scene, data);
    return;
  }
  scene = createStackScene(data.canvas, data.settings, {
    onReady: () => reply({ event: "ready" }),
    onSelect: (value) => reply({ event: "select", value }),
    onCursor: (value) => reply({ event: "cursor", value }),
  });
  if (!scene) reply({ event: "failed" });
};
