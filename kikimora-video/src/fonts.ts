import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Neucha (SIL OFL) bundled locally so rendering works offline.
export const fontFamily = "Neucha";
loadFont({ family: fontFamily, url: staticFile("fonts/neucha-cyrillic.woff2"), weight: "400" });
