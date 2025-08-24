function GameMap(width, height) {
  this.width = width;
  this.height = height;
  this.tiles = [];
  this.rooms = [];
  this.hPassages = [];
  this.vPassages = [];

  this.initWalls();
}

GameMap.prototype.initWalls = function () {
  for (var y = 0; y < this.height; y++) {
    this.tiles[y] = [];
    for (var x = 0; x < this.width; x++) {
      this.tiles[y][x] = "tileW";
    }
  }
};

GameMap.prototype.creatRooms = function () {
  var roomsNumber = Math.floor(Math.random() * 6) + 5;

  for (var i = 0; i < roomsNumber; i++) {
    this.creatRoom();
  }
  this.creatPassages();
};

GameMap.prototype.creatRoom = function () {
  var width = Math.floor(Math.random() * 6) + 3;
  var height = Math.floor(Math.random() * 6) + 3;

  var x = Math.floor(Math.random() * (this.width - width - 1) + 1);
  var y = Math.floor(Math.random() * (this.height - height - 1) + 1);

  for (var i = 0; i < this.rooms.length; i++) {
    var room = this.rooms[i];
    if (
      x < room.x + room.width + 1 &&
      x + width + 1 > room.x &&
      y < room.y + room.height + 1 &&
      y + height + 1 > room.y
    ) {
      return;
    }
  }

  this.rooms.push({ x: x, y: y, width: width, height: height });

  for (var dy = 0; dy < height; dy++) {
    for (var dx = 0; dx < width; dx++) {
      this.tiles[y + dy][x + dx] = "";
    }
  }
};

GameMap.prototype.creatPassages = function () {
  var hPassagesNumber = Math.floor(Math.random() * 3) + 3;
  var vPassagesNumber = Math.floor(Math.random() * 3) + 3;

  this.createConnectingPassages();
  this.addAdditionalPassages(hPassagesNumber, vPassagesNumber);
  this.drawAllPassages();
};

GameMap.prototype.createConnectingPassages = function () {
  var centers = [];
  for (var i = 0; i < this.rooms.length; i++) {
    var room = this.rooms[i];
    centers.push({
      x: room.x + Math.floor(room.width / 2),
      y: room.y + Math.floor(room.height / 2),
      roomIndex: i,
    });
  }

  for (var i = 1; i < centers.length; i++) {
    var prev = centers[i - 1];
    var curr = centers[i];

    if (
      !this.hPassages.includes(prev.y) &&
      !this.hasNearbyPassage(prev.y, "horizontal", this.hPassages)
    ) {
      this.hPassages.push(prev.y);
    }
    if (
      !this.vPassages.includes(curr.x) &&
      !this.hasNearbyPassage(curr.x, "vertical", this.vPassages)
    ) {
      this.vPassages.push(curr.x);
    }
  }
};

GameMap.prototype.addAdditionalPassages = function (
  hPassagesNumber,
  vPassagesNumber
) {
  var availableHY = [];
  var availableVX = [];

  for (var y = 2; y < this.height - 2; y++) {
    if (
      !this.hPassages.includes(y) &&
      !this.hasNearbyPassage(y, "horizontal", this.hPassages)
    ) {
      availableHY.push(y);
    }
  }

  for (var x = 2; x < this.width - 2; x++) {
    if (
      !this.vPassages.includes(x) &&
      !this.hasNearbyPassage(x, "vertical", this.vPassages)
    ) {
      availableVX.push(x);
    }
  }

  var newHPassages = [];
  var newVPassages = [];

  var hToAdd = Math.max(0, hPassagesNumber - this.hPassages.length);
  for (var i = 0; i < hToAdd && availableHY.length > 0; i++) {
    var randomIndex = Math.floor(Math.random() * availableHY.length);
    var y = availableHY[randomIndex];

    var allH = this.hPassages.concat(newHPassages);
    if (!this.hasNearbyPassage(y, "horizontal", allH)) {
      newHPassages.push(y);
      availableHY.splice(randomIndex, 1);
    } else {
      availableHY.splice(randomIndex, 1);
      i--;
    }
  }

  var vToAdd = Math.max(0, vPassagesNumber - this.vPassages.length);
  for (var i = 0; i < vToAdd && availableVX.length > 0; i++) {
    var randomIndex = Math.floor(Math.random() * availableVX.length);
    var x = availableVX[randomIndex];

    var allV = this.vPassages.concat(newVPassages);
    if (!this.hasNearbyPassage(x, "vertical", allV)) {
      newVPassages.push(x);
      availableVX.splice(randomIndex, 1);
    } else {
      availableVX.splice(randomIndex, 1);
      i--;
    }
  }

  this.hPassages = this.hPassages.concat(newHPassages);
  this.vPassages = this.vPassages.concat(newVPassages);

};

GameMap.prototype.drawAllPassages = function () {
  for (var y of this.hPassages) {
    for (var x = 1; x < this.width - 1; x++) {
      this.tiles[y][x] = "";
    }
  }

  for (var x of this.vPassages) {
    for (var y = 1; y < this.height - 1; y++) {
      this.tiles[y][x] = "";
    }
  }
};

GameMap.prototype.hasNearbyPassage = function (
  position,
  direction,
  usedPositions
) {
  var minDistance = 2;

  if (direction === "horizontal") {
    for (var usedY of usedPositions) {
      if (Math.abs(usedY - position) < minDistance) {
        return true;
      }
    }
  } else {
    for (var usedX of usedPositions) {
      if (Math.abs(usedX - position) < minDistance) {
        return true;
      }
    }
  }

  return false;
};
