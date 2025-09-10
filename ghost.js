class Ghost {
    constructor(x, y, width, height, speed, imageX, imageY, imageWidth, imageHeight, range) {
        this.x = x;
        this.y = y;
        this.width = width; this.height = height; // Vị trí ảnh trên sprite sheet ma
        this.speed = speed;
        this.direction = DIRECTION_RIGHT;
        this.imageX = imageX;
        this.imageY = imageY;
        this.imageWidth = imageWidth;
        this.imageHeight = imageHeight;
        this.range = range;     // range to detect pacman
        this.randomTargetIndex = parseInt(Math.random() * 4);

        // Thay đổi hướng ngẫu nhiên sau mỗi 10 giây
        setInterval(() => {
            this.changeRandomDirection();
        }, 10000);
    }

    changeRandomDirection() {
        this.randomTargetIndex += parseInt(Math.random() * 4) + 1;
        this.randomTargetIndex = this.randomTargetIndex % 4; // randomTargetsForGhosts.length
    }

    moveProcess() {
        if (this.isInRangeOfPacman()) {
            this.target = pacman;
        } else {
            this.target = randomTargetsForGhosts[this.randomTargetIndex];   // đi tới điểm ngẫu nhiên
        }
        this.changeDirectionIfPossible();
        this.moveForwards();
        if (this.checkCollision()) {
            this.moveBackwards();
            return;
        }
    }

    moveBackwards() {
        switch (this.direction) {
            case DIRECTION_RIGHT:
                this.x -= this.speed;
                break;
            case DIRECTION_LEFT:
                this.x += this.speed;
                break;
            case DIRECTION_UP:
                this.y += this.speed;
                break;
            case DIRECTION_BOTTOM:
                this.y -= this.speed;
                break;
        }
    }
    moveForwards() {
        switch (this.direction) {
            case DIRECTION_RIGHT:
                this.x += this.speed;
                break;
            case DIRECTION_LEFT:
                this.x -= this.speed;
                break;
            case DIRECTION_UP:
                this.y -= this.speed;
                break;
            case DIRECTION_BOTTOM:
                this.y += this.speed;
                break;
        }
    }

    checkCollision() {
        if (map[this.getMapY()][this.getMapX()] == 1 ||
            map[this.getMapYRightSide()][this.getMapX()] == 1 ||
            map[this.getMapY()][this.getMapXRightSide()] == 1 ||
            map[this.getMapYRightSide()][this.getMapXRightSide()] == 1) {
            return true;
        }
        return false;
    }

    // Kiểm tra khoảng cách với Pacman theo công thức Euclid
    isInRangeOfPacman() {
        let xDistance = Math.abs(pacman.getMapX() - this.getMapX());
        let yDistance = Math.abs(pacman.getMapY() - this.getMapY());
        if (Math.sqrt(xDistance * xDistance + yDistance * yDistance) <= this.range) {
            return true;
        }
        return false;
    }

    // Chọn hướng mới bằng thuật toán tìm đường BFS
    changeDirectionIfPossible() {
        let tempDirection = this.direction;   // Lưu hướng cũ
        this.direction = this.calculateNewDirection(map, parseInt(this.target.x / oneBlockSize),
            parseInt(this.target.y / oneBlockSize));

        if (typeof this.direction == "undefined") {     // Nếu không tìm được đường đi
            this.direction = tempDirection;     // Giữ nguyên hướng cũ
            return;
        }

        this.moveForwards();
        if (this.checkCollision()) {
            this.moveBackwards();
            this.direction = tempDirection;
        } else {
            this.moveBackwards();
            // this.nextDirection = this.direction;
        }
    }

    calculateNewDirection(map, destX, destY) {
        let mp = [];  // Sao chép map -> đánh dấu các ô đã thăm mà không ảnh hướng đến map gốc
        for (let i = 0; i < map.length; i++) {
            mp[i] = map[i].slice();
        }
        let queue = [{
            x: this.getMapX(),
            y: this.getMapY(),
            moves: [],
        }];
        while(queue.length > 0) {
            let poped = queue.shift();
            if (poped.x == destX && poped.y == destY) {
                return poped.moves[0]; // DIRECTION_RIGHT; // If no moves, default to right
            } else {
                mp[poped.y][poped.x] = 1; // Mark as visited
                let neighborList = this.addNeighbors(poped, mp);
                for (let i = 0; i < neighborList.length; i++) {
                    queue.push(neighborList[i]);
                }
            }
        }
        return undefined; // Default direction if no path found
    }

    addNeighbors(poped, mp) {
        let queue = [];
        let numberOfRows = mp.length;
        let numberOfColumns = mp[0].length;
        if (poped.x - 1 >= 0 && poped.x - 1 < numberOfRows &&   // check left
            mp[poped.y][poped.x - 1] != 1) {
                let tempMoves = poped.moves.slice();
                tempMoves.push(DIRECTION_LEFT);
                queue.push({x: poped.x - 1, y: poped.y, moves: tempMoves});
        }
        if (poped.x + 1 >= 0 && poped.x + 1 < numberOfColumns &&   // check right
            mp[poped.y][poped.x + 1] != 1) {
                let tempMoves = poped.moves.slice();
                tempMoves.push(DIRECTION_RIGHT);
                queue.push({x: poped.x + 1, y: poped.y, moves: tempMoves});
        }
        if (poped.y - 1 >= 0 && poped.y - 1 < numberOfRows &&   // check up
            mp[poped.y - 1][poped.x] != 1) {
                let tempMoves = poped.moves.slice();
                tempMoves.push(DIRECTION_UP);
                queue.push({x: poped.x, y: poped.y - 1, moves: tempMoves});
        }
        if (poped.y + 1 >= 0 && poped.y + 1 < numberOfRows &&   // check down
            mp[poped.y + 1][poped.x] != 1) {
                let tempMoves = poped.moves.slice();
                tempMoves.push(DIRECTION_BOTTOM);
                queue.push({x: poped.x, y: poped.y + 1, moves: tempMoves});
        }
        
        return queue;
    }

    // changeAnimation() {
    //     this.currentFrame = this.currentFrame == this.frameCount ? 1 : this.currentFrame + 1;
    // }

    draw() {
        canvasContext.save();
        canvasContext.drawImage(ghostFrames, this.imageX, this.imageY, this.imageWidth,
            this.imageHeight, this.x, this.y, this.width, this.height);
        canvasContext.restore();
        canvasContext.beginPath();
        canvasContext.strokeStyle = "red";
        canvasContext.arc(this.x + oneBlockSize / 2, this.y + oneBlockSize / 2, this.range * oneBlockSize,
        0, 2 * Math.PI);
        canvasContext.stroke();
    }

    getMapX() {
        return parseInt(this.x / oneBlockSize);
    }

    getMapY() {
        return parseInt(this.y / oneBlockSize);
    }

    getMapXRightSide() {
        return parseInt((this.x * 0.99 + oneBlockSize) / oneBlockSize);
    }

    getMapYRightSide() {
        return parseInt((this.y * 0.99 + oneBlockSize) / oneBlockSize);
    }
}