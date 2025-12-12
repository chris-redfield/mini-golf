// Mini Golf Course Definitions
// Each course has: walls, obstacles, hole position, ball start, par

const COURSE_WIDTH = 600;
const COURSE_HEIGHT = 800;

// Obstacle types
const ObstacleType = {
    WALL: 'wall',
    WATER: 'water',
    SAND: 'sand',
    WINDMILL: 'windmill',
    BUMPER: 'bumper',
    RAMP: 'ramp',
    PIPE: 'pipe',
    MOVING_WALL: 'moving_wall'
};

// 18 Hole Course Definitions
const COURSES = [
    // Hole 1 - Simple straight shot
    {
        name: "The Warm Up",
        par: 2,
        ball: { x: 300, y: 700 },
        hole: { x: 300, y: 150 },
        walls: [
            // Outer walls
            { x1: 150, y1: 50, x2: 450, y2: 50 },
            { x1: 450, y1: 50, x2: 450, y2: 750 },
            { x1: 450, y1: 750, x2: 150, y2: 750 },
            { x1: 150, y1: 750, x2: 150, y2: 50 }
        ],
        obstacles: [],
        decoration: { theme: 'basic' }
    },

    // Hole 2 - L-Shape
    {
        name: "The Corner",
        par: 3,
        ball: { x: 100, y: 700 },
        hole: { x: 500, y: 150 },
        walls: [
            // Outer walls - L shape
            { x1: 50, y1: 50, x2: 550, y2: 50 },
            { x1: 550, y1: 50, x2: 550, y2: 400 },
            { x1: 550, y1: 400, x2: 300, y2: 400 },
            { x1: 300, y1: 400, x2: 300, y2: 750 },
            { x1: 300, y1: 750, x2: 50, y2: 750 },
            { x1: 50, y1: 750, x2: 50, y2: 50 }
        ],
        obstacles: [],
        decoration: { theme: 'flowers' }
    },

    // Hole 3 - Water hazard
    {
        name: "Pond Crossing",
        par: 3,
        ball: { x: 300, y: 700 },
        hole: { x: 300, y: 100 },
        walls: [
            { x1: 100, y1: 50, x2: 500, y2: 50 },
            { x1: 500, y1: 50, x2: 500, y2: 750 },
            { x1: 500, y1: 750, x2: 100, y2: 750 },
            { x1: 100, y1: 750, x2: 100, y2: 50 }
        ],
        obstacles: [
            { type: ObstacleType.WATER, x: 150, y: 350, width: 300, height: 150 }
        ],
        decoration: { theme: 'nature' }
    },

    // Hole 4 - Sand trap
    {
        name: "Beach Bunker",
        par: 3,
        ball: { x: 150, y: 700 },
        hole: { x: 450, y: 100 },
        walls: [
            { x1: 50, y1: 50, x2: 550, y2: 50 },
            { x1: 550, y1: 50, x2: 550, y2: 750 },
            { x1: 550, y1: 750, x2: 50, y2: 750 },
            { x1: 50, y1: 750, x2: 50, y2: 50 }
        ],
        obstacles: [
            { type: ObstacleType.SAND, x: 200, y: 300, width: 200, height: 200 }
        ],
        decoration: { theme: 'beach' }
    },

    // Hole 5 - Windmill
    {
        name: "Dutch Delight",
        par: 3,
        ball: { x: 300, y: 700 },
        hole: { x: 300, y: 100 },
        walls: [
            { x1: 100, y1: 50, x2: 500, y2: 50 },
            { x1: 500, y1: 50, x2: 500, y2: 750 },
            { x1: 500, y1: 750, x2: 100, y2: 750 },
            { x1: 100, y1: 750, x2: 100, y2: 50 },
            // Windmill housing walls
            { x1: 200, y1: 350, x2: 200, y2: 450 },
            { x1: 400, y1: 350, x2: 400, y2: 450 }
        ],
        obstacles: [
            { type: ObstacleType.WINDMILL, x: 300, y: 400, radius: 80, speed: 0.02 }
        ],
        decoration: { theme: 'dutch' }
    },

    // Hole 6 - Bumpers
    {
        name: "Pinball Alley",
        par: 4,
        ball: { x: 300, y: 700 },
        hole: { x: 300, y: 100 },
        walls: [
            { x1: 100, y1: 50, x2: 500, y2: 50 },
            { x1: 500, y1: 50, x2: 500, y2: 750 },
            { x1: 500, y1: 750, x2: 100, y2: 750 },
            { x1: 100, y1: 750, x2: 100, y2: 50 }
        ],
        obstacles: [
            { type: ObstacleType.BUMPER, x: 200, y: 300, radius: 25 },
            { type: ObstacleType.BUMPER, x: 400, y: 300, radius: 25 },
            { type: ObstacleType.BUMPER, x: 300, y: 450, radius: 25 },
            { type: ObstacleType.BUMPER, x: 200, y: 550, radius: 25 },
            { type: ObstacleType.BUMPER, x: 400, y: 550, radius: 25 }
        ],
        decoration: { theme: 'arcade' }
    },

    // Hole 7 - Zigzag
    {
        name: "Snake Path",
        par: 4,
        ball: { x: 100, y: 700 },
        hole: { x: 500, y: 100 },
        walls: [
            // Outer
            { x1: 50, y1: 50, x2: 550, y2: 50 },
            { x1: 550, y1: 50, x2: 550, y2: 750 },
            { x1: 550, y1: 750, x2: 50, y2: 750 },
            { x1: 50, y1: 750, x2: 50, y2: 50 },
            // Inner zigzag walls
            { x1: 50, y1: 600, x2: 400, y2: 600 },
            { x1: 200, y1: 450, x2: 550, y2: 450 },
            { x1: 50, y1: 300, x2: 400, y2: 300 },
            { x1: 200, y1: 150, x2: 550, y2: 150 }
        ],
        obstacles: [],
        decoration: { theme: 'jungle' }
    },

    // Hole 8 - Island green
    {
        name: "Island Paradise",
        par: 3,
        ball: { x: 300, y: 700 },
        hole: { x: 300, y: 200 },
        walls: [
            { x1: 50, y1: 50, x2: 550, y2: 50 },
            { x1: 550, y1: 50, x2: 550, y2: 750 },
            { x1: 550, y1: 750, x2: 50, y2: 750 },
            { x1: 50, y1: 750, x2: 50, y2: 50 }
        ],
        obstacles: [
            // Water surrounding island
            { type: ObstacleType.WATER, x: 100, y: 100, width: 400, height: 250, 
              cutout: { x: 220, y: 120, width: 160, height: 160 } }
        ],
        decoration: { theme: 'tropical' }
    },

    // Hole 9 - Moving obstacle
    {
        name: "Timing is Everything",
        par: 3,
        ball: { x: 300, y: 700 },
        hole: { x: 300, y: 100 },
        walls: [
            { x1: 100, y1: 50, x2: 500, y2: 50 },
            { x1: 500, y1: 50, x2: 500, y2: 750 },
            { x1: 500, y1: 750, x2: 100, y2: 750 },
            { x1: 100, y1: 750, x2: 100, y2: 50 }
        ],
        obstacles: [
            { type: ObstacleType.MOVING_WALL, x: 100, y: 400, width: 150, height: 20, 
              moveAxis: 'x', moveRange: 250, speed: 2 }
        ],
        decoration: { theme: 'mechanical' }
    },

    // Hole 10 - Double dogleg
    {
        name: "Double Trouble",
        par: 5,
        ball: { x: 100, y: 700 },
        hole: { x: 100, y: 100 },
        walls: [
            // Complex shape
            { x1: 50, y1: 50, x2: 200, y2: 50 },
            { x1: 200, y1: 50, x2: 200, y2: 250 },
            { x1: 200, y1: 250, x2: 550, y2: 250 },
            { x1: 550, y1: 250, x2: 550, y2: 550 },
            { x1: 550, y1: 550, x2: 200, y2: 550 },
            { x1: 200, y1: 550, x2: 200, y2: 750 },
            { x1: 200, y1: 750, x2: 50, y2: 750 },
            { x1: 50, y1: 750, x2: 50, y2: 550 },
            { x1: 50, y1: 550, x2: 350, y2: 550 },
            { x1: 350, y1: 550, x2: 350, y2: 450 },
            { x1: 350, y1: 450, x2: 50, y2: 450 },
            { x1: 50, y1: 450, x2: 50, y2: 250 },
            { x1: 50, y1: 250, x2: 350, y2: 250 },
            { x1: 350, y1: 250, x2: 350, y2: 150 },
            { x1: 350, y1: 150, x2: 50, y2: 150 },
            { x1: 50, y1: 150, x2: 50, y2: 50 }
        ],
        obstacles: [],
        decoration: { theme: 'maze' }
    },

    // Hole 11 - Ramp
    {
        name: "Speed Boost",
        par: 3,
        ball: { x: 300, y: 700 },
        hole: { x: 300, y: 100 },
        walls: [
            { x1: 100, y1: 50, x2: 500, y2: 50 },
            { x1: 500, y1: 50, x2: 500, y2: 750 },
            { x1: 500, y1: 750, x2: 100, y2: 750 },
            { x1: 100, y1: 750, x2: 100, y2: 50 }
        ],
        obstacles: [
            { type: ObstacleType.RAMP, x: 250, y: 400, width: 100, height: 150, direction: 'up', boost: 1.5 }
        ],
        decoration: { theme: 'futuristic' }
    },

    // Hole 12 - Narrow passage
    {
        name: "The Needle",
        par: 3,
        ball: { x: 300, y: 700 },
        hole: { x: 300, y: 100 },
        walls: [
            { x1: 100, y1: 50, x2: 500, y2: 50 },
            { x1: 500, y1: 50, x2: 500, y2: 750 },
            { x1: 500, y1: 750, x2: 100, y2: 750 },
            { x1: 100, y1: 750, x2: 100, y2: 50 },
            // Narrow passage walls
            { x1: 100, y1: 350, x2: 270, y2: 350 },
            { x1: 330, y1: 350, x2: 500, y2: 350 },
            { x1: 100, y1: 450, x2: 270, y2: 450 },
            { x1: 330, y1: 450, x2: 500, y2: 450 }
        ],
        obstacles: [],
        decoration: { theme: 'castle' }
    },

    // Hole 13 - Multiple paths
    {
        name: "Choose Your Path",
        par: 3,
        ball: { x: 300, y: 700 },
        hole: { x: 300, y: 100 },
        walls: [
            { x1: 100, y1: 50, x2: 500, y2: 50 },
            { x1: 500, y1: 50, x2: 500, y2: 750 },
            { x1: 500, y1: 750, x2: 100, y2: 750 },
            { x1: 100, y1: 750, x2: 100, y2: 50 },
            // Center divider
            { x1: 250, y1: 250, x2: 250, y2: 550 },
            { x1: 350, y1: 250, x2: 350, y2: 550 }
        ],
        obstacles: [
            { type: ObstacleType.SAND, x: 120, y: 350, width: 100, height: 150 },
            { type: ObstacleType.BUMPER, x: 425, y: 400, radius: 30 }
        ],
        decoration: { theme: 'garden' }
    },

    // Hole 14 - Water and sand combo
    {
        name: "Beach & Pond",
        par: 4,
        ball: { x: 150, y: 700 },
        hole: { x: 450, y: 100 },
        walls: [
            { x1: 50, y1: 50, x2: 550, y2: 50 },
            { x1: 550, y1: 50, x2: 550, y2: 750 },
            { x1: 550, y1: 750, x2: 50, y2: 750 },
            { x1: 50, y1: 750, x2: 50, y2: 50 }
        ],
        obstacles: [
            { type: ObstacleType.WATER, x: 300, y: 200, width: 200, height: 150 },
            { type: ObstacleType.SAND, x: 100, y: 350, width: 150, height: 200 }
        ],
        decoration: { theme: 'coastal' }
    },

    // Hole 15 - Pipe tunnel
    {
        name: "Warp Zone",
        par: 2,
        ball: { x: 150, y: 700 },
        hole: { x: 450, y: 100 },
        walls: [
            { x1: 50, y1: 50, x2: 550, y2: 50 },
            { x1: 550, y1: 50, x2: 550, y2: 750 },
            { x1: 550, y1: 750, x2: 50, y2: 750 },
            { x1: 50, y1: 750, x2: 50, y2: 50 },
            // Wall blocking direct path
            { x1: 50, y1: 400, x2: 450, y2: 400 }
        ],
        obstacles: [
            { type: ObstacleType.PIPE, entry: { x: 150, y: 500 }, exit: { x: 450, y: 200 }, radius: 25 }
        ],
        decoration: { theme: 'scifi' }
    },

    // Hole 16 - Windmill gauntlet
    {
        name: "Mill Run",
        par: 4,
        ball: { x: 300, y: 700 },
        hole: { x: 300, y: 100 },
        walls: [
            { x1: 150, y1: 50, x2: 450, y2: 50 },
            { x1: 450, y1: 50, x2: 450, y2: 750 },
            { x1: 450, y1: 750, x2: 150, y2: 750 },
            { x1: 150, y1: 750, x2: 150, y2: 50 }
        ],
        obstacles: [
            { type: ObstacleType.WINDMILL, x: 300, y: 550, radius: 60, speed: 0.025 },
            { type: ObstacleType.WINDMILL, x: 300, y: 350, radius: 60, speed: -0.02 }
        ],
        decoration: { theme: 'windmill' }
    },

    // Hole 17 - The Labyrinth
    {
        name: "The Labyrinth",
        par: 5,
        ball: { x: 100, y: 700 },
        hole: { x: 500, y: 100 },
        walls: [
            // Outer
            { x1: 50, y1: 50, x2: 550, y2: 50 },
            { x1: 550, y1: 50, x2: 550, y2: 750 },
            { x1: 550, y1: 750, x2: 50, y2: 750 },
            { x1: 50, y1: 750, x2: 50, y2: 50 },
            // Maze walls
            { x1: 150, y1: 50, x2: 150, y2: 200 },
            { x1: 150, y1: 300, x2: 150, y2: 550 },
            { x1: 150, y1: 550, x2: 300, y2: 550 },
            { x1: 250, y1: 150, x2: 250, y2: 450 },
            { x1: 250, y1: 450, x2: 400, y2: 450 },
            { x1: 350, y1: 150, x2: 350, y2: 350 },
            { x1: 350, y1: 350, x2: 550, y2: 350 },
            { x1: 450, y1: 450, x2: 450, y2: 650 },
            { x1: 300, y1: 650, x2: 450, y2: 650 }
        ],
        obstacles: [],
        decoration: { theme: 'stone' }
    },

    // Hole 18 - The Grand Finale
    {
        name: "Grand Finale",
        par: 5,
        ball: { x: 300, y: 700 },
        hole: { x: 300, y: 100 },
        walls: [
            { x1: 100, y1: 50, x2: 500, y2: 50 },
            { x1: 500, y1: 50, x2: 500, y2: 750 },
            { x1: 500, y1: 750, x2: 100, y2: 750 },
            { x1: 100, y1: 750, x2: 100, y2: 50 }
        ],
        obstacles: [
            { type: ObstacleType.WINDMILL, x: 300, y: 500, radius: 70, speed: 0.02 },
            { type: ObstacleType.WATER, x: 150, y: 280, width: 100, height: 100 },
            { type: ObstacleType.WATER, x: 350, y: 280, width: 100, height: 100 },
            { type: ObstacleType.SAND, x: 250, y: 200, width: 100, height: 60 },
            { type: ObstacleType.BUMPER, x: 180, y: 600, radius: 20 },
            { type: ObstacleType.BUMPER, x: 420, y: 600, radius: 20 }
        ],
        decoration: { theme: 'celebration' }
    }
];

// Procedural course generation
function generateRandomCourse(difficulty = 0.5) {
    const course = {
        name: "Random Hole",
        par: Math.floor(2 + difficulty * 4),
        ball: { x: 300, y: 700 },
        hole: { x: 0, y: 0 },
        walls: [],
        obstacles: [],
        decoration: { theme: 'random' }
    };

    // Random course shape
    const shapeType = Math.random();
    
    if (shapeType < 0.4) {
        // Rectangle
        const margin = 50 + Math.random() * 100;
        course.walls = [
            { x1: margin, y1: 50, x2: COURSE_WIDTH - margin, y2: 50 },
            { x1: COURSE_WIDTH - margin, y1: 50, x2: COURSE_WIDTH - margin, y2: 750 },
            { x1: COURSE_WIDTH - margin, y1: 750, x2: margin, y2: 750 },
            { x1: margin, y1: 750, x2: margin, y2: 50 }
        ];
        course.hole = { x: COURSE_WIDTH / 2, y: 100 + Math.random() * 50 };
        course.ball = { x: COURSE_WIDTH / 2, y: 650 + Math.random() * 50 };
    } else if (shapeType < 0.7) {
        // L-shape
        course.walls = [
            { x1: 50, y1: 50, x2: 400, y2: 50 },
            { x1: 400, y1: 50, x2: 400, y2: 400 },
            { x1: 400, y1: 400, x2: 550, y2: 400 },
            { x1: 550, y1: 400, x2: 550, y2: 750 },
            { x1: 550, y1: 750, x2: 50, y2: 750 },
            { x1: 50, y1: 750, x2: 50, y2: 50 }
        ];
        course.hole = { x: 300, y: 100 };
        course.ball = { x: 450, y: 650 };
    } else {
        // Narrow corridor
        const corridorWidth = 80 + Math.random() * 100;
        const centerX = COURSE_WIDTH / 2;
        course.walls = [
            { x1: centerX - corridorWidth, y1: 50, x2: centerX + corridorWidth, y2: 50 },
            { x1: centerX + corridorWidth, y1: 50, x2: centerX + corridorWidth, y2: 750 },
            { x1: centerX + corridorWidth, y1: 750, x2: centerX - corridorWidth, y2: 750 },
            { x1: centerX - corridorWidth, y1: 750, x2: centerX - corridorWidth, y2: 50 }
        ];
        course.hole = { x: centerX, y: 100 };
        course.ball = { x: centerX, y: 700 };
    }

    // Add random obstacles based on difficulty
    const numObstacles = Math.floor(1 + difficulty * 5);
    const obstacleTypes = [ObstacleType.SAND, ObstacleType.WATER, ObstacleType.BUMPER, ObstacleType.WINDMILL];
    
    for (let i = 0; i < numObstacles; i++) {
        const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
        const obstacle = createRandomObstacle(type, course);
        if (obstacle) {
            course.obstacles.push(obstacle);
        }
    }

    // Add some internal walls for complexity
    if (difficulty > 0.3 && Math.random() > 0.5) {
        const numWalls = Math.floor(1 + difficulty * 3);
        for (let i = 0; i < numWalls; i++) {
            const wall = createRandomWall(course);
            if (wall) {
                course.walls.push(wall);
            }
        }
    }

    return course;
}

function createRandomObstacle(type, course) {
    const safeMargin = 80;
    let attempts = 10;
    
    while (attempts > 0) {
        let obstacle = null;
        const x = safeMargin + Math.random() * (COURSE_WIDTH - safeMargin * 2);
        const y = 200 + Math.random() * 400;

        switch (type) {
            case ObstacleType.SAND:
                obstacle = {
                    type: type,
                    x: x - 50,
                    y: y - 50,
                    width: 60 + Math.random() * 80,
                    height: 60 + Math.random() * 80
                };
                break;
            case ObstacleType.WATER:
                obstacle = {
                    type: type,
                    x: x - 40,
                    y: y - 40,
                    width: 50 + Math.random() * 100,
                    height: 50 + Math.random() * 80
                };
                break;
            case ObstacleType.BUMPER:
                obstacle = {
                    type: type,
                    x: x,
                    y: y,
                    radius: 15 + Math.random() * 20
                };
                break;
            case ObstacleType.WINDMILL:
                obstacle = {
                    type: type,
                    x: x,
                    y: y,
                    radius: 50 + Math.random() * 40,
                    speed: (0.01 + Math.random() * 0.02) * (Math.random() > 0.5 ? 1 : -1)
                };
                break;
        }

        // Check if obstacle is not blocking start or hole
        if (obstacle && !isNearPoint(obstacle, course.ball, 60) && !isNearPoint(obstacle, course.hole, 60)) {
            return obstacle;
        }
        attempts--;
    }
    return null;
}

function createRandomWall(course) {
    const x1 = 100 + Math.random() * 400;
    const y1 = 200 + Math.random() * 400;
    const length = 80 + Math.random() * 150;
    const angle = Math.random() * Math.PI;
    
    return {
        x1: x1,
        y1: y1,
        x2: x1 + Math.cos(angle) * length,
        y2: y1 + Math.sin(angle) * length
    };
}

function isNearPoint(obstacle, point, distance) {
    let obstacleCenter;
    if (obstacle.radius) {
        obstacleCenter = { x: obstacle.x, y: obstacle.y };
    } else {
        obstacleCenter = { 
            x: obstacle.x + (obstacle.width || 0) / 2, 
            y: obstacle.y + (obstacle.height || 0) / 2 
        };
    }
    const dx = obstacleCenter.x - point.x;
    const dy = obstacleCenter.y - point.y;
    return Math.sqrt(dx * dx + dy * dy) < distance;
}

// Export for use in game.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { COURSES, COURSE_WIDTH, COURSE_HEIGHT, ObstacleType, generateRandomCourse };
}
