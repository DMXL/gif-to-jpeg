import { readdir, mkdir } from "node:fs/promises";
import { join, basename, extname } from "node:path";
import inquirer from "inquirer";
import sharp from "sharp";
import ora from "ora";
import chalk from "chalk";

const INPUT_DIR = join(process.cwd(), "input");
const OUTPUT_DIR = join(process.cwd(), "output");

const FORMAT_OPTIONS = [
  { name: "JPEG", value: "jpeg" },
  { name: "PNG", value: "png" },
  { name: "WebP", value: "webp" },
  { name: "TIFF", value: "tiff" },
  { name: "AVIF", value: "avif" },
];

async function getGifFiles() {
  await mkdir(INPUT_DIR, { recursive: true });
  const files = await readdir(INPUT_DIR);
  return files.filter((f) => extname(f).toLowerCase() === ".gif");
}

async function extractFrames(gifPath, outputFolder, format, quality) {
  const image = sharp(gifPath, { animated: true });
  const metadata = await image.metadata();
  const pageCount = metadata.pages || 1;
  const width = metadata.width;
  const height = metadata.pageHeight || metadata.height;

  const spinner = ora({
    text: `Extracting frame 0/${pageCount}`,
    color: "cyan",
  }).start();

  for (let i = 0; i < pageCount; i++) {
    spinner.text = `Extracting frame ${i + 1}/${pageCount}`;

    const frameBuffer = await sharp(gifPath, { page: i })
      .resize(width, height)
      .toFormat(format, { quality })
      .toBuffer();

    const frameName = `frame_${String(i + 1).padStart(4, "0")}.${format}`;
    const outputPath = join(outputFolder, frameName);
    await sharp(frameBuffer).toFile(outputPath);
  }

  spinner.succeed(
    chalk.green(`Extracted ${pageCount} frames to ${outputFolder}`)
  );
  return pageCount;
}

async function main() {
  console.log(chalk.bold.cyan("\n  GIF Frame Extractor\n"));

  const gifFiles = await getGifFiles();

  if (gifFiles.length === 0) {
    console.log(chalk.yellow('No GIF files found in the "input" folder.'));
    console.log(chalk.dim("Place GIF files in ./input/ and run again.\n"));
    process.exit(0);
  }

  const answers = await inquirer.prompt([
    {
      type: "checkbox",
      name: "files",
      message: "Select GIF files to process:",
      choices: gifFiles,
      validate: (input) =>
        input.length > 0 ? true : "Select at least one file",
    },
    {
      type: "list",
      name: "format",
      message: "Output image format:",
      choices: FORMAT_OPTIONS,
      default: "jpeg",
    },
    {
      type: "number",
      name: "quality",
      message: "Output quality (1-100):",
      default: 100,
      validate: (input) =>
        input >= 1 && input <= 100 ? true : "Quality must be between 1 and 100",
    },
  ]);

  await mkdir(OUTPUT_DIR, { recursive: true });

  let totalFrames = 0;

  for (const file of answers.files) {
    const gifPath = join(INPUT_DIR, file);
    const folderName = basename(file, extname(file));
    const outputFolder = join(OUTPUT_DIR, folderName);
    await mkdir(outputFolder, { recursive: true });

    const frames = await extractFrames(
      gifPath,
      outputFolder,
      answers.format,
      answers.quality
    );
    totalFrames += frames;
  }

  console.log(
    chalk.bold.green(
      `\nDone! Extracted ${totalFrames} total frames from ${answers.files.length} file(s).\n`
    )
  );
}

main().catch((err) => {
  console.error(chalk.red("Error:"), err.message);
  process.exit(1);
});
