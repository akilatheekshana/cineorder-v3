import {worldCompositionCSS} from "./world-compositions.js";
// Phase 05-A: centrally authored, no external fonts, images or scripts.
export const cinematicFamilies={
  "orbital": {
    "composition": "radial-gradient(ellipse at 85% 20%,var(--scene-tint),transparent 58%),linear-gradient(125deg,var(--panel),var(--hero))",
    "texture": "repeating-linear-gradient(120deg,transparent 0 39px,var(--scene-line) 40px 41px)",
    "radius": "24px",
    "art": "1.25",
    "heading": "-.055em",
    "timeline": "dashed"
  },
  "mythic": {
    "composition": "radial-gradient(ellipse at 20% 0%,var(--scene-tint),transparent 55%),linear-gradient(150deg,var(--hero),var(--panel))",
    "texture": "repeating-linear-gradient(90deg,transparent 0 59px,var(--scene-line) 60px 61px)",
    "radius": "10px 32px",
    "art": "1.05",
    "heading": "-.035em",
    "timeline": "double"
  },
  "elemental": {
    "composition": "linear-gradient(165deg,var(--scene-tint),transparent 52%),linear-gradient(115deg,var(--panel),var(--hero))",
    "texture": "repeating-linear-gradient(168deg,transparent 0 31px,var(--scene-line) 32px 33px)",
    "radius": "26px 8px",
    "art": "1.45",
    "heading": "-.045em",
    "timeline": "solid"
  },
  "nocturne": {
    "composition": "linear-gradient(115deg,var(--panel) 35%,var(--scene-tint),var(--hero))",
    "texture": "repeating-linear-gradient(90deg,transparent 0 21px,var(--scene-line) 22px 23px)",
    "radius": "8px",
    "art": "0.95",
    "heading": "-.055em",
    "timeline": "dotted"
  },
  "kinetic": {
    "composition": "linear-gradient(118deg,var(--panel) 15%,var(--scene-tint) 65%,var(--hero))",
    "texture": "repeating-linear-gradient(135deg,transparent 0 34px,var(--scene-line) 35px 37px)",
    "radius": "6px 22px",
    "art": "1.6",
    "heading": "-.065em",
    "timeline": "dashed"
  },
  "adventure": {
    "composition": "radial-gradient(ellipse at 100% 100%,var(--scene-tint),transparent 64%),linear-gradient(145deg,var(--hero),var(--panel))",
    "texture": "repeating-linear-gradient(0deg,transparent 0 44px,var(--scene-line) 45px 46px)",
    "radius": "20px",
    "art": "1.3",
    "heading": "-.04em",
    "timeline": "solid"
  },
  "graphic": {
    "composition": "linear-gradient(135deg,var(--scene-tint) 0%,transparent 45%),linear-gradient(120deg,var(--panel),var(--hero))",
    "texture": "repeating-linear-gradient(45deg,transparent 0 48px,var(--scene-line) 49px 50px)",
    "radius": "4px 18px",
    "art": "1.15",
    "heading": "-.06em",
    "timeline": "double"
  }
};
export const universeThemes={
  "default": {
    "family": "orbital",
    "ink": "#e3c17d",
    "base": "#142740"
  },
  "star-wars": {
    "family": "orbital",
    "ink": "#76b7ff",
    "base": "#122347"
  },
  "alien": {
    "family": "orbital",
    "ink": "#aed0ad",
    "base": "#20352e"
  },
  "predator": {
    "family": "orbital",
    "ink": "#d6df95",
    "base": "#343c23"
  },
  "pacific-rim": {
    "family": "orbital",
    "ink": "#86dcd2",
    "base": "#1a3c41"
  },
  "transformers": {
    "family": "orbital",
    "ink": "#a3c9ee",
    "base": "#26374d"
  },
  "wizarding-world": {
    "family": "mythic",
    "ink": "#d2b1ff",
    "base": "#2d2048"
  },
  "middle-earth": {
    "family": "mythic",
    "ink": "#bad49c",
    "base": "#253c2c"
  },
  "narnia": {
    "family": "mythic",
    "ink": "#c2dfac",
    "base": "#253b39"
  },
  "percy-jackson": {
    "family": "mythic",
    "ink": "#e9cb82",
    "base": "#153f55"
  },
  "how-to-train-your-dragon": {
    "family": "mythic",
    "ink": "#92d5ec",
    "base": "#243c4c"
  },
  "monsterverse": {
    "family": "elemental",
    "ink": "#65d6c5",
    "base": "#12383e"
  },
  "jurassic": {
    "family": "elemental",
    "ink": "#8ed6a2",
    "base": "#1c3a2e"
  },
  "avatar": {
    "family": "elemental",
    "ink": "#7ae3ee",
    "base": "#123c50"
  },
  "dune": {
    "family": "elemental",
    "ink": "#e9c37e",
    "base": "#4c3325"
  },
  "planet-of-the-apes": {
    "family": "elemental",
    "ink": "#e3bf82",
    "base": "#473122"
  },
  "planet-classic": {
    "family": "elemental",
    "ink": "#e0cba2",
    "base": "#433929"
  },
  "pirates": {
    "family": "elemental",
    "ink": "#a3e0e4",
    "base": "#173848"
  },
  "john-wick": {
    "family": "nocturne",
    "ink": "#f2a5c0",
    "base": "#421c35"
  },
  "mission-impossible": {
    "family": "nocturne",
    "ink": "#b7c9e1",
    "base": "#253342"
  },
  "james-bond": {
    "family": "nocturne",
    "ink": "#c9c9d6",
    "base": "#242d3a"
  },
  "dark-knight": {
    "family": "nocturne",
    "ink": "#c3ccd9",
    "base": "#262b39"
  },
  "the-batman": {
    "family": "nocturne",
    "ink": "#ff929d",
    "base": "#4b202b"
  },
  "defenders": {
    "family": "nocturne",
    "ink": "#f0a0a8",
    "base": "#48252e"
  },
  "conjuring": {
    "family": "nocturne",
    "ink": "#e7bbce",
    "base": "#422e3c"
  },
  "fast-and-furious": {
    "family": "kinetic",
    "ink": "#ffae7e",
    "base": "#482b24"
  },
  "back-to-the-future": {
    "family": "kinetic",
    "ink": "#f2b66c",
    "base": "#25374e"
  },
  "terminator": {
    "family": "kinetic",
    "ink": "#e6a29a",
    "base": "#382b34"
  },
  "matrix": {
    "family": "kinetic",
    "ink": "#a5f0bc",
    "base": "#173b2b"
  },
  "sonic": {
    "family": "kinetic",
    "ink": "#78c7ff",
    "base": "#172f57"
  },
  "hunger-games": {
    "family": "adventure",
    "ink": "#ffba73",
    "base": "#49291e"
  },
  "indiana-jones": {
    "family": "adventure",
    "ink": "#e7bd81",
    "base": "#463527"
  },
  "the-mummy": {
    "family": "adventure",
    "ink": "#e9c383",
    "base": "#493524"
  },
  "ghostbusters": {
    "family": "adventure",
    "ink": "#b5e4c9",
    "base": "#263a40"
  },
  "shrek": {
    "family": "adventure",
    "ink": "#b9db91",
    "base": "#30402c"
  },
  "kung-fu-panda": {
    "family": "adventure",
    "ink": "#ecc078",
    "base": "#492e2b"
  },
  "despicable-me": {
    "family": "adventure",
    "ink": "#f8d96c",
    "base": "#323d4a"
  },
  "dc-extended-universe": {
    "family": "graphic",
    "ink": "#a7b9ff",
    "base": "#202d52"
  },
  "dcu": {
    "family": "graphic",
    "ink": "#94cbff",
    "base": "#20394e"
  },
  "x-men": {
    "family": "graphic",
    "ink": "#d2b1fa",
    "base": "#34254c"
  },
  "marvel": {
    "family": "graphic",
    "ink": "#ffa5ab",
    "base": "#4b232b"
  }
};
export const designTokens=Object.freeze({contentWidth:1280,minimumControl:44,spacing:[4,8,12,16,24,32,48,64],mobile:550,tablet:800});
export function themeFor(id){return Object.hasOwn(universeThemes,id)?universeThemes[id]:universeThemes.default;}
export function catalogueView(mode){return mode==="list"?"list":"grid";}
export function cinematicThemeCSS(){
 return Object.entries(universeThemes).map(([id,t])=>{
 const f=cinematicFamilies[t.family];
 return '[data-universe="'+id+'"]{--scene-ink:'+t.ink+';--scene-base:'+t.base+';--scene-composition:'+f.composition+';--scene-texture:'+f.texture+';--scene-radius:'+f.radius+';--scene-art-ratio:'+f.art+';--scene-heading:'+f.heading+';--scene-timeline:'+f.timeline+'}';
 }).join("\n")+"\n"+worldCompositionCSS();
}
