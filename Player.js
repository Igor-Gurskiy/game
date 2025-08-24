function Player() {
  this.health = 100;
  this.atack = 10;
  this.x = 0;
  this.y = 0;
  this.swords = 0;
}

Player.prototype.move = function (dx, dy, gameMap, enemies) {
  var newX = this.x + dx;
  var newY = this.y + dy;
  if (this.isPossibleMove(newX, newY, gameMap)) {
    gameMap.tiles[this.y][this.x] = "";
    this.x = newX;
    this.y = newY;

    if (gameMap.tiles[newY][newX] === "tileSW") {
      this.swords += 1;
      this.atack += 5;
      gameMap.tiles[newY][newX] = "";
    }

    if (gameMap.tiles[newY][newX] === "tileHP") {
      this.health = this.health + 20 > 100 ? 100 : this.health + 20;
      gameMap.tiles[newY][newX] = "";
    }
    gameMap.tiles[newY][newX] = "tileP";

    if (enemies) {
      enemies.checkAction(this);
    }
    return true;
  }
  return false;
};

Player.prototype.isPossibleMove = function (x, y, gameMap) {
  if (x < 0 || x >= gameMap.width || y < 0 || y >= gameMap.height) {
    return false;
  }
  var tile = gameMap.tiles[y][x];
  return tile === "" || tile === "tileSW" || tile === "tileHP";
};

Player.prototype.placePlayer = function (gameMap) {
  var position = this.findEmptyPosition(gameMap);
  if (position) {
    this.x = position.x;
    this.y = position.y;
    gameMap.tiles[position.y][position.x] = "tileP";
  }
};

Player.prototype.findEmptyPosition = function (gameMap) {
  var emptyPositions = [];

  for (var y = 0; y < gameMap.height; y++) {
    for (var x = 0; x < gameMap.width; x++) {
      if (gameMap.tiles[y][x] === "") {
        emptyPositions.push({ x: x, y: y });
      }
    }
  }

  if (emptyPositions.length > 0) {
    return emptyPositions[Math.floor(Math.random() * emptyPositions.length)];
  } else {
    return null;
  }
};

Player.prototype.attack = function (gameMap, enemies) {
  var directions = [
    { dx: -1, dy: -1 },
    { dx: 0, dy: -1 },
    { dx: 1, dy: -1 },
    { dx: -1, dy: 0 },
    { dx: 1, dy: 0 },
    { dx: -1, dy: 1 },
    { dx: 0, dy: 1 },
    { dx: 1, dy: 1 },
  ];

  var attackEnemies = [];

  for (var i = 0; i < directions.length; i++) {
    var attackX = this.x + directions[i].dx;
    var attackY = this.y + directions[i].dy;

    if (gameMap.tiles[attackY][attackX] === "tileE") {
      for (var j = 0; j < enemies.enemies.length; j++) {
        var enemy = enemies.enemies[j];
        if (enemy.x === attackX && enemy.y === attackY) {
          enemy.health -= this.atack;

          if (enemy.health <= 0) {
            enemy.stopAttack();
            gameMap.tiles[enemy.y][enemy.x] = "";
            enemies.enemies.splice(j, 1);
            j--;
          }

          attackEnemies.push(enemy);
          break;
        }
      }
    }
  }
  return attackEnemies.length > 0;
};
