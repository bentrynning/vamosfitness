/// <reference types="bun-types" />

import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { processHeroImage } from "./hero-image";
import { heroImageMaxBytes, heroImageOutputMaxBytes } from "./site-content";

describe("hero image uploads", () => {
  test("optimizes a real image to versioned WebP", async () => {
    const png = await sharp({ create: { width: 2200, height: 1100, channels: 3, background: "#ae7429" } }).png().toBuffer();
    const result = await processHeroImage(new File([new Uint8Array(png)], "hero.png", { type: "image/png" }));
    expect("image" in result).toBe(true);
    if (!("image" in result)) throw new Error("Expected an optimized image");
    const output = Buffer.from(result.image.base64, "base64");
    const metadata = await sharp(output).metadata();
    expect(metadata.format).toBe("webp");
    expect(metadata.width).toBe(1920);
    expect(output.byteLength).toBeLessThanOrEqual(heroImageOutputMaxBytes);
    expect(result.image.version).toBe(createHash("sha256").update(output).digest("hex"));
  });

  test("rejects oversized, empty, and unsupported images", async () => {
    const gif = await sharp({ create: { width: 2, height: 2, channels: 3, background: "#ae7429" } }).gif().toBuffer();
    expect(await processHeroImage(new File([new Uint8Array(gif)], "fake.jpg", { type: "image/jpeg" }))).toEqual({ error: "invalidImage" });
    expect(await processHeroImage(new File([], "empty.png", { type: "image/png" }))).toEqual({ error: "invalidImage" });
    expect(await processHeroImage(new File([new Uint8Array(heroImageMaxBytes + 1)], "large.png", { type: "image/png" }))).toEqual({ error: "imageTooLarge" });
  });
});
