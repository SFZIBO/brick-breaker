import random

path = r'c:\Users\Lenovo\Downloads\brick-breaker\ricochet_nexus.html'
with open(path, 'r', encoding='utf8') as f:
    html = f.read()

levelsStartStr = '    const LEVELS = ['
nextBlockStr = '    // ============================================================'
mainEngineStr = '    //  MAIN GAME ENGINE'

startIndex = html.find(levelsStartStr)
engineHeaderIndex = html.find(mainEngineStr, startIndex)
endIndex = html.rfind(nextBlockStr, startIndex, engineHeaderIndex)

if startIndex == -1 or endIndex == -1:
    print("Could not find LEVELS block boundaries")
    exit(1)

levelsJS = "    const LEVELS = [\n"

def generateLevel(id, name, stageStr):
    hasBoss = (id == 10 or id == 20)
    isStage2 = id > 10
    
    envPool = ['jungle', 'space', 'reactor'] if isStage2 else ['quantum', 'cryo', 'reactor']
    env = random.choice(envPool)
    if id == 10: env = 'reactor'
    if id == 20: env = 'space'
    
    brickStr = f"(function() {{\n          const b = [];\n          for (let r = 0; r < {4 if hasBoss else 6}; r++) {{\n            for (let c = 0; c < 12; c++) {{\n              if (Math.random() < {0.3 if hasBoss else 0.15}) continue;\n              const types = ['normal','normal','heavy','explosive','regenerating','moving','shielded','teleport'];\n              const t = types[Math.floor(Math.random() * types.length)];\n              b.push({{ col: c, row: r + {4 if hasBoss else 1}, type: t, moveAxis: Math.random() < 0.5 ? 'x' : 'y' }});\n            }}\n          }}\n          return b;\n        }})()"

    enemies = []
    if id > 1 and not hasBoss:
        count = random.randint(1, 4 if isStage2 else 3)
        for i in range(count):
            eTypes = ['drone', 'turret', 'bomber']
            t = random.choice(eTypes)
            enemies.append(f"{{ x: {random.randint(100, 700)}, y: {random.randint(100, 250)}, type: '{t}' }}")
            
    enemiesStr = "[\n          " + ",\n          ".join(enemies) + "\n        ]"

    bumpers = []
    if random.random() < 0.6 and not hasBoss:
        bumpers.append(f"{{ x: {random.randint(200, 600)}, y: {random.randint(250, 350)}, r: 18, color: '#ff00ff' }}")
        if isStage2 and random.random() < 0.5:
            bumpers.append(f"{{ x: {random.randint(200, 600)}, y: {random.randint(250, 350)}, r: 18, color: '#00ffff' }}")
            
    bumpersStr = "[\n          " + ",\n          ".join(bumpers) + "\n        ]"

    obstacles = []
    if random.random() < 0.4 and not hasBoss:
        obstacles.append(f"{{ x: {random.randint(300, 500)}, y: {random.randint(200, 300)}, len: {random.randint(50, 80)}, speed: {0.01 + random.random()*0.03:.3f}, color: '#00ff88' }}")
        
    obstaclesStr = "[\n          " + ",\n          ".join(obstacles) + "\n        ]"

    gravityZones = []
    if random.random() < 0.3:
       gravityZones.append(f"{{ x: {random.randint(100, 600)}, y: {random.randint(150, 250)}, w: 120, h: 100, force: 0.08, type: '{'attract' if random.random() < 0.5 else 'repel'}' }}")
       
    gravityZonesStr = "[\n          " + ",\n          ".join(gravityZones) + "\n        ]"

    portals = []
    if random.random() < 0.3 and not hasBoss:
       pair = random.randint(0, 100)
       py = random.randint(250, 350)
       portals.append(f"{{ x: 100, y: {py}, pairId: {pair}, color: '#aa44ff' }}")
       portals.append(f"{{ x: 700, y: {py}, pairId: {pair}, color: '#aa44ff' }}")
       
    portalsStr = "[\n          " + ",\n          ".join(portals) + "\n        ]"

    return f"""      {{
        id: '{stageStr}', name: '{name}', env: '{env}',
        bricks: {brickStr},
        gravityZones: {gravityZonesStr},
        portals: {portalsStr},
        enemies: {enemiesStr},
        obstacles: {obstaclesStr},
        bumpers: {bumpersStr},
        hasBoss: {'true' if hasBoss else 'false'}
      }}"""

names1 = ['INIT', 'BREACH', 'OVERRIDE', 'SYS_FAULT', 'FRAGMENT', 'ECHO', 'DEBRIS', 'STORM', 'ANOMALY', 'CORE DEFENDER']
names2 = ['DEEP DIVE', 'ABYSS', 'VOID', 'TERMINATE', 'SINGULARITY', 'SHADOW', 'WAVEFORM', 'NOESIS', 'APEX', 'FINAL SYNTHESIS']

for i in range(1, 21):
    stageNum = 1 if i <= 10 else 2
    levelNum = i if i <= 10 else i - 10
    label = names1[i-1] if i <= 10 else names2[i-11]
    levelsJS += generateLevel(i, label, f"{stageNum}-{levelNum}") + (",\n" if i < 20 else "\n")

levelsJS += "    ];\n\n"

newHtml = html[:startIndex] + levelsJS + html[endIndex:]

with open(path, 'w', encoding='utf8') as f:
    f.write(newHtml)

print("Written 20 levels successfully!")
