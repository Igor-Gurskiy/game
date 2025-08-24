function Enemy() {
    this.health = 30;
    this.attack = 5;
    this.x = 0;
    this.y = 0;
    this.attackTimer = null;
    this.attackCooldown = 1000;
    this.noticed = false;
    this.currentItem = null;
}

Enemy.prototype.attackPlayer = function(player) {
    var distanceX = Math.abs(this.x - player.x);
    var distanceY = Math.abs(this.y - player.y);
    if (distanceX <= 1 && distanceY <= 1) {
        player.health -= this.attack;
        return true;
    }

    return false;
};

Enemy.prototype.startAttackIfNearPlayer = function(player, game) {
    var distanceX = Math.abs(this.x - player.x);
    var distanceY = Math.abs(this.y - player.y);
    if ( this.health <= 0 ) { 
        this.stopAttack();
        return;
    }
    if (distanceX <= 1 && distanceY <= 1 && !this.attackTimer) {
        var self = this;
        this.attackTimer = setInterval(function() {
            if (self.attackPlayer(player)) {
                game.updateInventory();
                game.renderMap();
                
                if (player.health <= 0) {
                    self.stopAttack();
                    alert("Game Over! Вы проиграли!");
                }
            } else {
                self.stopAttack();
            }
        }, this.attackCooldown);
    }
};

Enemy.prototype.stopAttack = function() {
    if (this.attackTimer) {
        clearInterval(this.attackTimer);
        this.attackTimer = null;
    }
};

Enemy.prototype.moveTowardsPlayer = function(player, gameMap) {
    var directions = [
         {dx: 0, dy: -1}, {dx: 1, dy: 0}, 
        {dx: 0, dy: 1}, {dx: -1, dy: 0}
    ];
    
    directions.sort(function(a, b) {
        var distA = Math.abs((this.x + a.dx) - player.x) + Math.abs((this.y + a.dy) - player.y);
        var distB = Math.abs((this.x + b.dx) - player.x) + Math.abs((this.y + b.dy) - player.y);
        return distA - distB;
    }.bind(this));
    
    for (var i = 0; i < directions.length; i++) {
        var newX = this.x + directions[i].dx;
        var newY = this.y + directions[i].dy;
        
        if (newX >= 0 && newX < gameMap.width && 
            newY >= 0 && newY < gameMap.height) {
            
            var targetTile = gameMap.tiles[newY][newX];
            
            if (targetTile === "" || targetTile === "tileSW" || targetTile === "tileHP") {
                
                var previousItem = null;
                if (targetTile === "tileSW" || targetTile === "tileHP") {
                    previousItem = {
                        type: targetTile,
                        x: newX,
                        y: newY
                    };
                }
                
                if (this.currentItem) {
                    gameMap.tiles[this.y][this.x] = this.currentItem.type;
                    this.currentItem = null;
                } else {
                    gameMap.tiles[this.y][this.x] = "";
                }
                
                this.x = newX;
                this.y = newY;
                
                if (previousItem) {
                    this.currentItem = previousItem;
                    gameMap.tiles[this.y][this.x] = "tileE";
                } else {
                    gameMap.tiles[this.y][this.x] = "tileE";
                }
                
                return true;
            }
        }
    }
    return false;
};

Enemy.prototype.moveRandomly = function(gameMap) {
    var directions = [
        {dx: 0, dy: -1}, {dx: 1, dy: 0}, 
        {dx: 0, dy: 1}, {dx: -1, dy: 0}
    ];
    
    directions.sort(function() { return 0.5 - Math.random(); });
    
    for (var i = 0; i < directions.length; i++) {
        var newX = this.x + directions[i].dx;
        var newY = this.y + directions[i].dy;
        
        if (newX >= 0 && newX < gameMap.width && 
            newY >= 0 && newY < gameMap.height) {
            
            var targetTile = gameMap.tiles[newY][newX];
            
            if (targetTile === "" || targetTile === "tileSW" || targetTile === "tileHP") {
                
                var previousItem = null;
                if (targetTile === "tileSW" || targetTile === "tileHP") {
                    previousItem = {
                        type: targetTile,
                        x: newX,
                        y: newY
                    };
                }
                if (this.currentItem) {
                    gameMap.tiles[this.y][this.x] = this.currentItem.type;
                    this.currentItem = null;
                } else {
                    gameMap.tiles[this.y][this.x] = "";
                }
                
                this.x = newX;
                this.y = newY;
                
                if (previousItem) {
                    this.currentItem = previousItem;
                    gameMap.tiles[this.y][this.x] = "tileE";
                } else {
                    gameMap.tiles[this.y][this.x] = "tileE";
                }
                
                return true;
            }
        }
    }
    return false;
};

Enemy.prototype.placeEnemy = function(gameMap, minDistanceFromPlayer = 5, player) {
    var position = this.findEmptyPosition(gameMap, minDistanceFromPlayer, player);
    if (position) {
        this.x = position.x;
        this.y = position.y;
        gameMap.tiles[this.y][this.x] = "tileE";
        
        return true;
    }
    return false;
};

Enemy.prototype.findEmptyPosition = function(gameMap, minDistanceFromPlayer = 5, playerObj) {
    var emptyPositions = [];
   
    for (var y = 0; y < gameMap.height; y++) {
        for (var x = 0; x < gameMap.width; x++) {
            if (gameMap.tiles[y][x] === "") {
                if (playerObj) {
                    if (Math.abs(x - playerObj.x) < minDistanceFromPlayer && Math.abs(y - playerObj.y) < minDistanceFromPlayer) {
                        continue; 
                    }
                }
                emptyPositions.push({x: x, y: y});
            }
        }
    }

    if (emptyPositions.length > 0) {
        return emptyPositions[Math.floor(Math.random() * emptyPositions.length)];
    } else {
        return null;
    }
};

function Enemies() {
    this.enemies = [];
    this.moveTimer = null;
    this.moveInterval = 1000;
}

Enemies.prototype.placeEnemies = function(gameMap, count = 10, minDistanceFromPlayer = 5, player) {
    this.enemies = [];
    
    for (var i = 0; i < count; i++) {
        var enemy = new Enemy();
        if (enemy.placeEnemy(gameMap, minDistanceFromPlayer, player)) {
            this.enemies.push(enemy);
        }
    }
};

Enemies.prototype.startMoving = function(player, gameMap, game) {
    var self = this;
    this.moveTimer = setInterval(function() {
        self.moveAllEnemies(player, gameMap, game);
    }, this.moveInterval);
};

Enemies.prototype.stopMoving = function() {
    if (this.moveTimer) {
        clearInterval(this.moveTimer);
        this.moveTimer = null;
    }
};

Enemies.prototype.moveAllEnemies = function(player, gameMap, game) {
    for (var i = 0; i < this.enemies.length; i++) {
        var enemy = this.enemies[i];
        
        enemy.startAttackIfNearPlayer(player, game);
        
        if (enemy.attackTimer) continue;
        var distanceToPlayer = Math.abs(enemy.x - player.x) + Math.abs(enemy.y - player.y);
        
        if (distanceToPlayer <= 8 || enemy.noticed) {
            enemy.noticed = true;
             enemy.moveTowardsPlayer(player, gameMap, this);
        } else {
            enemy.moveRandomly(gameMap);
        }
        
        enemy.startAttackIfNearPlayer(player, game);
    }
    game.renderMap();
};

Enemies.prototype.checkAction = function(player, game) {
    var attack = false;
    for (var i = 0; i < this.enemies.length; i++) {
        var enemy = this.enemies[i];
        enemy.startAttackIfNearPlayer(player, game);
    }
    return attack;
};