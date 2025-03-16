const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;

const SOURCE_DIR = path.join(__dirname, '../src/images');
const OUTPUT_DIR = path.join(__dirname, '../dist/images');
const PUBLIC_DIR = path.join(__dirname, '../public');

async function ensureDirectoryExists(dir) {
    try {
        await fs.mkdir(dir, { recursive: true });
    } catch (err) {
        if (err.code !== 'EEXIST') throw err;
    }
}

async function generateImages() {
    await ensureDirectoryExists(OUTPUT_DIR);
    
    // Source images
    const sourceIcon = path.join(SOURCE_DIR, 'favicon.png');
    const sourceSocial = path.join(SOURCE_DIR, 'social-share.png');

    // Generate favicon sizes
    const sizes = [16, 32, 180, 192, 512];
    
    for (const size of sizes) {
        const filename = size === 180 ? 'apple-touch-icon.png' : `favicon-${size}x${size}.png`;
        await sharp(sourceIcon)
            .resize(size, size)
            .toFile(path.join(OUTPUT_DIR, filename));
    }

    // Generate social image
    await sharp(sourceSocial)
        .resize(1200, 630, {
            fit: 'cover',
            position: 'center'
        })
        .toFile(path.join(OUTPUT_DIR, 'social-share.png'));
}

async function main() {
    try {
        await ensureDirectoryExists(PUBLIC_DIR);
        await generateImages();
        console.log('✅ Images generated and manifest created successfully!');
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

main();