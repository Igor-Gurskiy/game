function Game() {
    this.map = null;
    this.elements = null;
    this.player = null;
    this.enemies = null;
}

Game.prototype.init = function () {
    this.creatMap(40, 24);
    this.map.creatRooms();
    this.creatGameElements();
    this.addPlayer();
    this.addEnemies();
    this.renderMap();
    this.updateInventory();
    this.playerMove();

    this.enemies.startMoving(this.player, this.map, this);
};

Game.prototype.creatMap = function (width, height) {
    this.map = new GameMap(width, height);
};

Game.prototype.creatGameElements = function () {
    this.elements = new GameElements();
    this.elements.placeItems(this.map, 2, 10);
}

Game.prototype.addPlayer = function () {
    this.player = new Player();
    this.player.placePlayer(this.map);
}

Game.prototype.addEnemies = function () {
    this.enemies = new Enemies();
    this.enemies.game = this;
    this.enemies.placeEnemies(this.map, 10, 5, this.player);
}
Game.prototype.renderMap = function () {
    var field = document.querySelector(".field");
    field.innerHTML = "";

    var fieldWidth = field.offsetWidth;
    var fieldHeight = field.offsetHeight;

    var tileWidth = fieldWidth / this.map.width;
    var tileHeight = fieldHeight / this.map.height;

    for (var y = 0; y < this.map.height; y++) {
        for (var x = 0; x < this.map.width; x++) {
            var tileType = this.map.tiles[y][x];
            var tile = document.createElement("div");
            tile.className = `tile ${tileType}`;
            tile.style.width = tileWidth + "px";
            tile.style.height = tileHeight + "px";
            tile.style.left = x * tileWidth + "px";
            tile.style.top = y * tileHeight + "px";
            field.appendChild(tile);
        }
    }
};

Game.prototype.playerMove = function () {
    var self = this;
    document.addEventListener("keydown", function (event) {
        var moved = false;
        var attack = false;
        switch (event.key.toLowerCase()) {
            case "w":
                moved = self.player.move(0, -1, self.map, self.enemies);
                break;
            case "s":
                moved = self.player.move(0, 1, self.map, self.enemies);
                break;
            case "a":
                moved = self.player.move(-1, 0, self.map, self.enemies);
                break;
            case "d":
                moved = self.player.move(1, 0, self.map, self.enemies);
                break;
            case " ":
                attack = self.player.attack(self.map, self.enemies);
                self.renderMap();
                break;
        }
        if (moved || attack) {
            self.enemies.checkAction(self.player, self);
            self.renderMap();
            self.updateInventory();

        if (self.player.health <= 0) {
                self.enemies.stopMoving();
            } else if (self.enemies.enemies.length === 0) {
                self.enemies.stopMoving();
                alert("Победа! Все враги побеждены!");
            }
        }
    });
};

Game.prototype.updateInventory = function () {
    var swordsCount = this.player.swords;
    var health = this.player.health;
    var attack = this.player.atack;

    document.getElementById("swords-count").textContent = swordsCount;
    document.getElementById("attack-value").textContent = attack;
    document.getElementById("health-value").textContent = health;
};