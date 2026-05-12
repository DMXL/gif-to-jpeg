# gif-to-jpeg

Extract individual frames from GIF files with configurable output format and quality.

## Features

- Interactive terminal UI for selecting files and options
- Supports multiple output formats: JPEG, PNG, WebP, TIFF, AVIF
- Configurable output quality (1-100)
- Batch processing of multiple GIF files
- Organized output folders named after source files

## Usage

```bash
npm install
npm start
```

Place GIF files in the `input/` folder, then run the tool. Extracted frames are saved to `output/<gif-name>/`.

## Requirements

- Node.js 18+
