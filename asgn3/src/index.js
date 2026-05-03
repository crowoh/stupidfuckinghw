import "./styles.css";
import { initShaders } from "../lib/cuon-utils";
import getContext from "./Context";
import Stats from "stats.js";
import Cube from "./Cube";
import Camera from "./Camera";
import RotateControls from "./Controls";
import uvImg from "./img/uvCoords.png";
import diceImg from "./img/dice.png";

const stats = new Stats();
document.body.append(stats.dom);

const VSHADER_SOURCE = `
  uniform mat4 modelMatrix;
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;

  attribute vec3 aPosition;
  attribute vec2 uv;

  varying vec2 vUv;

  void main() {
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(aPosition, 1.0);
    vUv = uv;
  }
`;

const FSHADER_SOURCE = `
  #ifdef GL_ES
  precision mediump float;
  #endif

  uniform sampler2D uTexture0;
  uniform sampler2D uTexture1;

  varying vec2 vUv;

  void main() {
    vec4 image0 = texture2D(uTexture0, vUv);
    vec4 image1 = texture2D(uTexture1, vUv);

    vec3 color = mix(image0.rgb, image1.rgb, image1.a);

    gl_FragColor = vec4(color, 1.0);
  }
`;

const gl = getContext();

if (!gl) {
  console.log("Failed to get WebGL context.");
}

if (!initShaders(gl, VSHADER_SOURCE, FSHADER_SOURCE)) {
  console.log("Failed to initialize shaders.");
}

gl.clearColor(0.1, 0.1, 0.125, 1.0);
gl.enable(gl.DEPTH_TEST);

const camera = new Camera();
const cube = new Cube();
const controls = new RotateControls(gl, cube);

cube.setImage(gl, uvImg, 0);
cube.setImage(gl, diceImg, 1);

let curTime = Date.now();

tick();

function tick() {
  stats.begin();

  let time = Date.now();
  let delta = time - curTime;
  curTime = time;

  delta *= 0.01;

  if (!controls.dragging) {
    controls.lerpRotation.elements[1] += delta;
  }

  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  controls.update();
  cube.render(gl, camera);

  stats.end();

  requestAnimationFrame(tick);
}
