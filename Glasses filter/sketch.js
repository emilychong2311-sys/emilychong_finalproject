let video;
let poseNet;
let poses = [];
let glasses;
let hearts = [];

// heart color — default pink, changed via keyboard
let heartColor = { r: 255, g: 50, b: 120 };

function preload() {
  glasses = loadImage('glasses.png');
}

function setup() {
  createCanvas(640, 480);
  video = createCapture(VIDEO);
  video.size(width, height);
  poseNet = ml5.poseNet(video, () => console.log("PoseNet ready!"));
  poseNet.on('pose', results => poses = results);
  video.hide();
}

// press a key to change heart colour
function keyPressed() {
  if (key === 'p' || key === 'P') {
    heartColor = { r: 255, g: 50, b: 120 };   // Press P on keyboard to turn hearts Pink
  } else if (key === 'w' || key === 'W') {
    heartColor = { r: 255, g: 255, b: 255 };  // Press W on keyboard to turn hearts White
  } else if (key === 'b' || key === 'B') {
    heartColor = { r: 51, g: 153, b: 255 };   // Press B on keyboard to turn hearts Blue
  } else if (key === 'r' || key === 'R') {
    heartColor = { r: 255, g: 34, b: 34 };    // Press R on keyboard to turn hearts Red
  } else if (key === 'g' || key === 'G') {
    heartColor = { r: 51, g: 204, b: 102 };   // Press G on keyboard to turn hearts Green
  }
}

function draw() {
  push();
  translate(width, 0);
  scale(-1, 1);
  image(video, 0, 0, width, height);
  drawGlasses(); // Draw glasses + generate hearts

  for (let i = hearts.length - 1; i >= 0; i--) { // // Loop through all hearts
    let h = hearts[i];
    h.y -= h.speedY;  // Move hearts upward + sideways
    h.x += h.speedX;
    h.alpha -= 3;  // Fade out
    // pass the heart's stored colour into drawHeart
    drawHeart(h.x, h.y, h.size, h.alpha, h.col); // Draw heart with its own stored colour
    if (h.alpha <= 0) { // Remove heart when fully invisible
      hearts.splice(i, 1);
    }
  }
  pop();
}

function drawGlasses() {
  for (let i = 0; i < poses.length; i++) {
    let pose = poses[i].pose;
    let leftEye = pose.keypoints[1];// Get key facial points
    let rightEye = pose.keypoints[2];
    let nose = pose.keypoints[0];

    if (leftEye.score > 0.2 && rightEye.score > 0.2 && nose.score > 0.2) {
      let eyeDist = dist(  // Calculate distance between eyes (used to scale glasses)
        leftEye.position.x, leftEye.position.y,
        rightEye.position.x, rightEye.position.y
      );
      let glassesWidth = eyeDist * 3.4;   // Scale glasses based on face size
      let glassesHeight = (glasses.height / glasses.width) * glassesWidth;
      let x = (leftEye.position.x + rightEye.position.x) / 2 - glassesWidth / 2; // Position glasses centered between eyes
      let y = nose.position.y - glassesHeight / 1.4;
      let wiggle = sin(frameCount * 0.1) * 2;       // Add small wiggle animation
      image(glasses, x, y + wiggle, glassesWidth, glassesHeight);

      if (frameCount % 10 === 0) { // Generate hearts every 10 frames
        // snapshot the current colour so hearts keep their spawn colour as they fade
        let col = { ...heartColor }; // Save current colour so each heart keeps its original colour

        hearts.push({ // Left eye heart
          x: leftEye.position.x,
          y: leftEye.position.y,
          size: random(12, 28),
          speedY: random(1, 2),
          speedX: random(-0.5, -0.1),
          alpha: 255,
          col: col   // store colour on each heart
        });
        hearts.push({ // Right eye heart
          x: rightEye.position.x,
          y: rightEye.position.y,
          size: random(12, 28),
          speedY: random(1, 2),
          speedX: random(0.1, 0.5),
          alpha: 255,
          col: col   // store colour on each heart
        });
      }
    }
  }
}

// now accepts a col object {r, g, b}
function drawHeart(x, y, size, alpha, col) { // Draw a heart shape
  push();
  translate(x, y);
  scale(size / 100); // Scale heart size
  fill(col.r, col.g, col.b, alpha);  // Apply colour + transparency
  noStroke();
  beginShape();  // Draw heart using bezier curves
  vertex(0, -30);
  bezierVertex(-50, -80, -100, 20, 0, 80);
  bezierVertex(100, 20, 50, -80, 0, -30);
  endShape(CLOSE);
  pop();
}