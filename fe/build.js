#!/usr/bin/env node

/**
 * Build script for Star Trek Voice-to-SQL Frontend
 * Copies source files to dist directory and ensures proper structure
 */

const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');
const distDir = path.join(__dirname, 'dist');

console.log('🚀 Building Star Trek Voice-to-SQL Frontend...');

// Ensure dist directory exists
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Copy source files to dist
function copyRecursive(src, dest) {
  const stats = fs.statSync(src);
  
  if (stats.isDirectory()) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    
    const files = fs.readdirSync(src);
    files.forEach(file => {
      copyRecursive(path.join(src, file), path.join(dest, file));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

try {
  // Copy all source files
  copyRecursive(srcDir, distDir);
  
  // Ensure the main index.html is the modular version
  const modularIndexPath = path.join(distDir, 'index-modular.html');
  const mainIndexPath = path.join(distDir, 'index.html');
  
  if (fs.existsSync(modularIndexPath)) {
    fs.copyFileSync(modularIndexPath, mainIndexPath);
    console.log('✅ Updated index.html with modular version');
  }
  
  // Create a simple build info file
  const buildInfo = {
    buildTime: new Date().toISOString(),
    version: '1.0.0',
    architecture: 'modular'
  };
  
  fs.writeFileSync(
    path.join(distDir, 'build-info.json'), 
    JSON.stringify(buildInfo, null, 2)
  );
  
  console.log('✅ Build completed successfully!');
  console.log(`📁 Output directory: ${distDir}`);
  
} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}
