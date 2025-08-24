function GameElements() {
    this.swords = [];
    this.potions = [];
}

GameElements.prototype.placeItems = function(gameMap, swordsCount, potionsCount) {
    this.placeSwords(gameMap, swordsCount);
    this.placePotions(gameMap, potionsCount);
}

GameElements.prototype.placeSwords = function(gameMap, count) {
    this.swords = [];
    
    for (var i = 0; i < count; i++) {
        var position = this.findEmptyPosition(gameMap);
        if (position) {
            this.swords.push(position);
            gameMap.tiles[position.y][position.x] = "tileSW";
        }
    }
}

GameElements.prototype.placePotions = function(gameMap, count) {
    this.potions = [];

    for (var i = 0; i < count; i++) {
        var position = this.findEmptyPosition(gameMap);
        if (position) {
            this.potions.push(position);
            gameMap.tiles[position.y][position.x] = "tileHP";
        }
    }
};

GameElements.prototype.findEmptyPosition = function(gameMap) {
    var emptyPositions = [];
    
    for (var y = 0; y < gameMap.height; y++) {
        for (var x = 0; x < gameMap.width; x++) {
            if (gameMap.tiles[y][x] === "" ) {
                emptyPositions.push({x: x, y: y});
            }
        }
    }

    if (emptyPositions.length > 0) {
        return emptyPositions[Math.floor(Math.random() * emptyPositions.length)];
    } else {
        return null;
    }
}
