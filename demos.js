// Paths are relative to index.html. An input image creates a side-by-side comparison.
window.sceneDemos = [
  {
    title: "Retrieving a dropped cup",
    caption: "The robot picks up the cup from the rug and puts it away in a drawer.",
    input: "assets/scenes/living-room-input.png",
    alt: "Living room with a cup on the coffee table and drawers beneath the TV",
    src: "demos/cup.mp4",
    poster: "demos/cup-poster.jpg",
    ratio: "1664/832"
  },
  {
    title: "Storing a pitcher",
    caption: "The robot opens both doors and lifts the pitcher by its handle onto a shelf.",
    input: "demos/cabinet-input.png",
    alt: "Billiard room with a glass-fronted cabinet against the back wall",
    src: "demos/cabinet.mp4",
    poster: "demos/cabinet-poster.jpg",
    ratio: "1864/954"
  },
  {
    title: "Playing billiards",
    caption: "The robot uses both hands to strike the black ball and send the red into a side pocket.",
    input: "assets/scenes/billiards-input.jpg",
    alt: "A pool table with a cue leaning against the near side",
    src: "demos/billiards.mp4",
    poster: "demos/billiards-poster.jpg",
    ratio: "1696/954"
  }
];

window.snookerShots = [
  {
    file: "welsh-open",
    title: "A multi-cushion escape",
    caption: "The cue ball travels around the table and pots the red in the right middle pocket."
  },
  {
    file: "three-cushion",
    title: "Three-cushion return",
    caption: "The cue ball rebounds off three cushions before reaching the red by the left middle pocket."
  },
  {
    file: "green-pot",
    title: "Swerving around the blue",
    caption: "The cue ball curves past the blue and sends the green into the corner pocket."
  },
  {
    file: "pocket-jaw",
    title: "Rebound off the pocket jaw",
    caption: "The cue ball glances off the edge of the corner pocket and rolls into the green."
  },
  {
    file: "masse",
    title: "Curving past an obstacle",
    caption: "The cue ball bends around the blue and reaches the green without touching a cushion."
  },
  {
    file: "bank",
    title: "Cross-table bank shot",
    caption: "The red crosses the table, rebounds off the cushion, and drops into the far corner pocket."
  }
];

window.longHorizonDemo = {
  title: "Long-horizon household tasks",
  input: "demos/long-horizon-input.png",
  alt: "Open-plan living and dining area with a marble table, a glass cabinet and a sofa",
  src: "demos/long-horizon.mp4",
  poster: "demos/long-horizon-poster.jpg",
  ratio: "960/544",
  // Chapter start times in seconds, taken from the source recording.
  chapters: [
    [0, "Turn on the lights"],
    [5.558, "Open the curtains"],
    [6.492, "Open two windows"],
    [14.792, "Find the remote and turn on the TV"],
    [29.792, "Play a record"],
    [41.458, "Trim branches and use the pedal bin"],
    [73.892, "Fill a cup at the sink"],
    [99.908, "Open a bottle and pour water"],
    [129.425, "Open the door and carry a basket"],
    [167.117, "Rearrange the sofa cushions"],
    [191.183, "Move an armchair together"],
    [201.4, "Open a wine bottle"],
    [265.142, "Put a drink in the fridge"],
    [283.617, "Put a meal in the oven"],
    [299.633, "Place a chicken on the cutting board"],
    [308.367, "Fill a pot and light the stove"],
    [368.267, "Pick up items from the floor"],
    [410.45, "Move the dining chairs and table"],
    [488.733, "Close the curtains"],
    [510.658, "Carry the basket out and close the door"]
  ]
};
