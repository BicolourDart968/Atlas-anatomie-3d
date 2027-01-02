// ---- Switches of the rendering (atlas.fx) and the uniforms shared by the shaders.
import { isLite, isTouch } from "../coeur/scene.js";

var FX = {
    ao: true,
    // The finest scale of the muscle fibres in a frame in motion. Without it the muscles are smoother while they turn, and a close-up turns
    // faster on a phone: a touch screen goes without in Fluide (Maxime's choice). In Détaillée the body must look the same turning as at rest
    // (his choice too). A still frame always has it.
    fine: !isTouch || !isLite,
    lisse: false, // touch: the edges of a frame in motion are multisampled, as in a still frame, instead of smoothed by the quad (FXAA)
    wet: true,
    fas: true,
    aa: true,
    colle: true, // touch: the body follows the finger without damping, and glides on at the speed of the finger (see Fingers)
    elan: 90, // colle: how long the glide lasts, in ms (at a given speed it goes elan times that speed; the damping of the mouse is worth 131)
    net: true, // touch: every image of a movement is a light one, from the first, none is a still image under a finger, and one still image ends it
    vol: true, // touch: the clock of a camera flight waits for a late frame, so that the view does not jump (see flightHold)
    appr: true, // touch: the adaptive resolution learns across short gestures and keeps what it learned for each scene (see rsScene)
    // In motion, no back faces of vessels, nerves, viscera and ligaments (see Back faces).
    envers: isTouch,
    // In motion, cheaper reads of the muscle fibres (fibRead).
    lect: isTouch && isLite,
    // In motion, the transparent veils (fascias, faded layers) in one pass instead of two (see Veils).
    voile: isTouch,
    // In motion, bones, muscles and vessels are coloured in half precision (see Half precision).
    demi: isTouch,
    // A pinch does not wait for raycast trees: the zoom focus tests the triangles itself, after the next frame (see "Zoom focus without trees").
    pince: isTouch,
    // The structures hidden behind others are left out of the whole body too, not only from near (see visibles.js).
    vusLoin: isTouch && !isLite,
    // Opening and hiding send less at once: fibre textures one by one (fibDraw), the copies for farMake in pieces and never under a finger,
    // and a hidden structure only re-sends the triangle list from where it changes (showView).
    etale: isTouch,
  },
  FXU = {
    l: {
      value: 0,
    },
    w: {
      value: 1,
    },
    b: {
      value: 1,
    },
    // 1 while the frame is one in motion: the shaders leave out what does not show then; 2 when the fine fibres go too (FX.fine).
    m: {
      value: 0,
    },
  };

export { FX, FXU };
