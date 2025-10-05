import { Body, Bodies, Engine, Render, Runner, World, Events } from "matter-js";
import { FRUITS } from "../fruits";

const engine = Engine.create();
const render = Render.create({
  engine,
  element: document.body,
  options: {
    wireframes: false,
    background: "#F7F4C8",
    width: 620,
    height: 850,
  },
});

const world = engine.world;

const leftWall = Bodies.rectangle(25, 395, 30, 790, {
  isStatic: true,
  render: { fillStyle: "#E6B143" },
});
const rightWall = Bodies.rectangle(605, 395, 30, 790, {
  isStatic: true,
  render: { fillStyle: "#E6B143" },
});
const ground = Bodies.rectangle(310, 820, 620, 60, {
  isStatic: true,
  render: { fillStyle: "#E6B143" },
});
const topline = Bodies.rectangle(310, 150, 620, 2, {
  isStatic: true,
  isSensor: true,
  render: { fillStyle: "#E6B143" },
});

World.add(world, [leftWall, rightWall, ground, topline]);

Render.run(render);
const runner = Runner.create();
Runner.run(runner, engine);

let currentBody = null;
let currentFruit = null;
let disableSpace = false;

function addFruit() {
  const index = Math.floor(Math.random() * 6);
  const fruit = FRUITS[index];

  const body = Bodies.circle(300, 50, fruit.radius, {
    index: index,
    isSleeping: true,
    render: {
      sprite: { texture: `${fruit.name}.png` },
    },
    restitution: 0.3,
  });

  currentBody = body;
  currentFruit = fruit;

  World.add(world, body);
}

window.onkeydown = (event) => {
  if (disableSpace) return;

  switch (event.code) {
    case "ArrowLeft":
      Body.setPosition(currentBody, {
        x: currentBody.position.x - 10,
        y: currentBody.position.y,
      });
      break;
    case "ArrowRight":
      Body.setPosition(currentBody, {
        x: currentBody.position.x + 10,
        y: currentBody.position.y,
      });
      break;
    case "Space":
      currentBody.isSleeping = false;
      disableSpace = true;

      setTimeout(() => {
        addFruit();
        disableSpace = false;
      }, 1000);

      break;
  }
};

Events.on(engine, "collisionStart", (event) => {
  event.pairs.forEach((collision) => {
    const indexA = collision.bodyA.index;
    const indexB = collision.bodyB.index;

    // Only merge if both fruits are the same and not the largest
    if (
      typeof indexA === "number" &&
      typeof indexB === "number" &&
      indexA === indexB &&
      indexA < FRUITS.length - 1
    ) {
      World.remove(world, [collision.bodyA, collision.bodyB]);

      const newFruit = FRUITS[indexA + 1];
      const newBody = Bodies.circle(
        collision.collision.supports[0].x,
        collision.collision.supports[0].y,
        newFruit.radius,
        {
          render: {
            sprite: { texture: `${newFruit.name}.png` },
          },
          index: indexA + 1,
        }
      );
      World.add(world, newBody);
    }
  });
});

addFruit();