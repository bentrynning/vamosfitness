import { createHash } from "node:crypto";
import sharp from "sharp";
import { heroImageMaxBytes, heroImageOutputMaxBytes } from "./site-content";

export type ProcessedHeroImage = { version: string; base64: string };
export type HeroImageResult =
  | { image: ProcessedHeroImage }
  | { error: "imageTooLarge" | "invalidImage" };

export async function processHeroImage(file: File): Promise<HeroImageResult> {
  if (file.size === 0) return { error: "invalidImage" };
  if (file.size > heroImageMaxBytes) {
    return { error: "imageTooLarge" };
  }

  const input = Buffer.from(await file.arrayBuffer());
  try {
    const metadata = await sharp(input, { limitInputPixels: 40_000_000 }).metadata();
    if (metadata.format !== "jpeg" && metadata.format !== "png" && metadata.format !== "webp") {
      return { error: "invalidImage" };
    }

    let output = await sharp(input, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: 1920, height: 1440, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();

    if (output.byteLength > heroImageOutputMaxBytes) {
      output = await sharp(input, { limitInputPixels: 40_000_000 })
        .rotate()
        .resize({ width: 1600, height: 1200, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 65 })
        .toBuffer();
    }
    if (output.byteLength > heroImageOutputMaxBytes) return { error: "imageTooLarge" };

    return {
      image: {
        version: createHash("sha256").update(output).digest("hex"),
        base64: output.toString("base64"),
      },
    };
  } catch (error) {
    console.error("Could not process the uploaded hero image:", error);
    return { error: "invalidImage" };
  }
}
