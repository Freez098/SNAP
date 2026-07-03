const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('./src/app', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    // Replace standard max-w classes that wrap the whole page
    content = content.replace(/className="max-w-[234]xl mx-auto"/g, 'className="w-full"');
    content = content.replace(/className="max-w-[234]xl mx-auto w-full/g, 'className="w-full');
    content = content.replace(/className="max-w-[md|lg|xl]+ w-full text-center"/g, 'className="w-full text-center"');
    content = content.replace(/className="max-w-[md|lg|xl]+ mx-auto"/g, 'className="w-full"');
    
    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Updated', filePath);
    }
  }
});
