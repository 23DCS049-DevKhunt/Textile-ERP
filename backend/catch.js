try {
  require('./index.js');
} catch(e) {
  const fs = require('fs');
  fs.writeFileSync('error_log.txt', e.stack);
}
