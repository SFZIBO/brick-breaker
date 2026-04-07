const fs = require('fs');

const path = 'c:\\Users\\Lenovo\\Downloads\\brick-breaker\\ricochet_nexus.html';
let html = fs.readFileSync(path, 'utf8');

// Match `const LEVELS = [ ... ];`
// We need to carefully replace the LEVELS block.
// Since evaluating eval() on the block might be hard, we can just replace the entire text from `const LEVELS = [` up to `// ============================================================` associated with `MAIN GAME ENGINE`.

const levelsStartStr = '    const LEVELS = [';
const nextBlockStr = '    // ============================================================';
const mainEngineStr = '    //  MAIN GAME ENGINE';

const startIndex = html.indexOf(levelsStartStr);
const searchRegion = html.slice(startIndex + levelsStartStr.length);
const engineHeaderIndex = html.indexOf(mainEngineStr, startIndex);
// Back track to the `// ===` line.
let endIndex = html.lastIndexOf(nextBlockStr, engineHeaderIndex);

if (startIndex === -1 || endIndex === -1) {
    console.error("Could not find LEVELS block boundaries");
    process.exit(1);
}

// Generate the new LEVELS string
let levelsJS = "    const LEVELS = [\n";

function generateLevel(id, name, stageStr) {
    let hasBoss = (id === 10 || id === 20);
    let isStage2 = id > 10;
    
    let envPool = isStage2 ? ['jungle', 'space', 'reactor'] : ['quantum', 'cryo', 'reactor'];
    let env = envPool[Math.floor(Math.random() * envPool.length)];
    if(id === 10) env = 'reactor';
    if(id === 20) env = 'space';
    
    // Generate bricks as a string function
    let brickStr = `(function() {
          const b = [];
          for (let r = 0; r < ${hasBoss ? 4 : 6}; r++) {
            for (let c = 0; c < 12; c++) {
              if (Math.random() < ${(hasBoss ? 0.3 : 0.15)}) continue;
              const types = ['normal','normal','heavy','explosive','regenerating','moving','shielded','teleport'];
              const t = types[Math.floor(Math.random() * types.length)];
              b.push({ col: c, row: r + ${hasBoss ? 4 : 1}, type: t, moveAxis: Math.random() < 0.5 ? 'x' : 'y' });
            }
          }
          return b;
        })()`;

    // Enemies
    let enemies = [];
    if(id > 1 && !hasBoss) {
      let count = Math.floor(Math.random()*(isStage2?4:3)) + 1;
      for(let i=0; i<count; i++) {
        let eTypes = ['drone', 'turret', 'bomber'];
        let t = eTypes[Math.floor(Math.random() * eTypes.length)];
        enemies.push(`{ x: ${100 + Math.random()*600 | 0}, y: ${100 + Math.random()*150 | 0}, type: '${t}' }`);
      }
    }
    let enemiesStr = `[\n          ${enemies.join(',\n          ')}\n        ]`;

    // Bumpers
    let bumpers = [];
    if(Math.random() < 0.6 && !hasBoss) {
      bumpers.push(`{ x: ${200 + Math.random()*400 | 0}, y: ${250 + Math.random()*100 | 0}, r: 18, color: '#ff00ff' }`);
      if(isStage2 && Math.random() < 0.5) {
        bumpers.push(`{ x: ${200 + Math.random()*400 | 0}, y: ${250 + Math.random()*100 | 0}, r: 18, color: '#00ffff' }`);
      }
    }
    let bumpersStr = `[\n          ${bumpers.join(',\n          ')}\n        ]`;

    // Obstacles
    let obstacles = [];
    if(Math.random() < 0.4 && !hasBoss) {
      obstacles.push(`{ x: ${300 + Math.random()*200 | 0}, y: ${200 + Math.random()*100 | 0}, len: ${50 + Math.random()*30 | 0}, speed: ${0.01 + Math.random()*0.03}, color: '#00ff88' }`);
    }
    let obstaclesStr = `[\n          ${obstacles.join(',\n          ')}\n        ]`;

    // Gravity Zones
    let gravityZones = [];
    if(Math.random() < 0.3) {
       gravityZones.push(`{ x: ${100 + Math.random()*500 | 0}, y: ${150 + Math.random()*100 | 0}, w: 120, h: 100, force: 0.08, type: '${Math.random() < 0.5 ? 'attract' : 'repel'}' }`);
    }
    let gravityZonesStr = `[\n          ${gravityZones.join(',\n          ')}\n        ]`;

    // Portals
    let portals = [];
    if(Math.random() < 0.3 && !hasBoss) {
       let pair = Math.floor(Math.random() * 100);
       portals.push(`{ x: 100, y: ${250 + Math.random()*100 | 0}, pairId: ${pair}, color: '#aa44ff' }`);
       portals.push(`{ x: 700, y: ${250 + Math.random()*100 | 0}, pairId: ${pair}, color: '#aa44ff' }`);
    }
    let portalsStr = `[\n          ${portals.join(',\n          ')}\n        ]`;

    return `      {
        id: '${stageStr}', name: '${name}', env: '${env}',
        bricks: ${brickStr},
        gravityZones: ${gravityZonesStr},
        portals: ${portalsStr},
        enemies: ${enemiesStr},
        obstacles: ${obstaclesStr},
        bumpers: ${bumpersStr},
        hasBoss: ${hasBoss}
      }`;
}

const names1 = ['INIT', 'BREACH', 'OVERRIDE', 'SYS_FAULT', 'FRAGMENT', 'ECHO', 'DEBRIS', 'STORM', 'ANOMALY', 'CORE DEFENDER'];
const names2 = ['DEEP DIVE', 'ABYSS', 'VOID', 'TERMINATE', 'SINGULARITY', 'SHADOW', 'WAVEFORM', 'NOESIS', 'APEX', 'FINAL SYNTHESIS'];

for(let i=1; i<=20; i++) {
    let stageNum = i <= 10 ? 1 : 2;
    let levelNum = i <= 10 ? i : i - 10;
    let label = i <= 10 ? names1[i-1] : names2[i-11];
    levelsJS += generateLevel(i, label, `${stageNum}-${levelNum}`) + (i < 20 ? ",\n" : "\n");
}

levelsJS += "    ];\n\n";

let newHtml = html.slice(0, startIndex) + levelsJS + html.slice(endIndex);

fs.writeFileSync(path, newHtml);
console.log("Written 20 levels successfully!");
